"use client";

import { useEffect, useId, useState } from "react";

/**
 * A ```mermaid fence, drawn as an SVG in the site's own colours.
 *
 * mermaid is ~600 kB, so it is imported only when a diagram is on screen, and
 * it re-draws when the theme flips because its colours are baked into the SVG.
 * `securityLevel: "strict"` keeps HTML labels and click handlers out.
 */
export function Mermaid({ chart }: { chart: string }) {
  const id = `mmd-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [theme, setTheme] = useState<string | null>(null);

  useEffect(() => {
    const read = () => setTheme(document.documentElement.getAttribute("data-theme") ?? "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!theme) return;
    let cancelled = false;
    (async () => {
      const { default: mermaid } = await import("mermaid");
      // mermaid only understands hex/rgb/hsl, and the tokens are color-mix()/oklch(),
      // so paint each one onto a 1px canvas and read the pixel back as rgb.
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const probe = document.createElement("span");
      document.body.appendChild(probe);
      const token = (name: string, fallback: string) => {
        probe.style.color = `var(${name}, ${fallback})`;
        if (!ctx) return fallback;
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = getComputedStyle(document.body).backgroundColor || "#fff"; // under translucent tokens
        ctx.fillRect(0, 0, 1, 1);
        ctx.fillStyle = getComputedStyle(probe).color;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        return `rgb(${r}, ${g}, ${b})`;
      };
      const font = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: font,
        themeVariables: {
          darkMode: theme === "dark",
          background: token("--bg", "#fff"),
          primaryColor: token("--acc-soft", "#ede9fe"),
          primaryTextColor: token("--ink", "#111"),
          primaryBorderColor: token("--acc", "#7c3aed"),
          secondaryColor: token("--soft", "#f4f4f5"),
          tertiaryColor: token("--card", "#fff"),
          lineColor: token("--mute", "#666"),
          edgeLabelBackground: token("--card", "#fff"),
          textColor: token("--ink", "#111"),
          noteBkgColor: token("--card", "#fff"),
          noteTextColor: token("--ink", "#111"),
          noteBorderColor: token("--line-strong", "#ccc"),
        },
      });
      probe.remove();
      try {
        const out = await mermaid.render(id, chart.trim());
        if (!cancelled) { setSvg(out.svg); setError(""); }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { cancelled = true; };
  }, [chart, id, theme]);

  if (error) {
    return (
      <pre className="ds-mermaid-error">
        Diagram error: {error.split("\n")[0]}
        {"\n\n"}
        {chart}
      </pre>
    );
  }
  return (
    <figure
      className="ds-mermaid"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: mermaid's own output, rendered with securityLevel "strict"
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
      aria-label="Diagram"
      role="img"
    />
  );
}
