/**
 * Explainers keep their references under "## Sources" at the end. On the page
 * they are shown once, at the top, and the older inline "Paper" box is dropped.
 * A body without a Sources section is returned unchanged.
 */
export function papersOnTop(body: string): string {
  const section = /^## Sources[ \t]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(body);
  const list = section?.[1].trim();
  if (!section || !list) return body;

  const rest = body
    .replace(section[0], "")
    .replace(/^<Definition term="Papers?">[\s\S]*?^<\/Definition>[ \t]*\n/m, "")
    .trim();

  return `<Sources title="Read the research">\n\n${list}\n\n</Sources>\n\n${rest}\n`;
}
