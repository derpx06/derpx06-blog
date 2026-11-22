import { baseURL } from "@/resources";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: ["/admin", "/api/", "/preview/", "/saved", "/signin", "/signup"],
      },
    ],
    sitemap: `${baseURL}/sitemap.xml`,
  };
}
