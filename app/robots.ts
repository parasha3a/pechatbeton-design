import type { MetadataRoute } from "next";
import { allowIndexing, siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    // A specific bot group replaces '*'; every group needs the API exclusion.
    // noindex previews stay crawlable so bots can actually read the directive.
    rules: ["*", "Googlebot", "YandexBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "GPTBot", "ClaudeBot", "Google-Extended"].map((userAgent) => ({
      userAgent, allow: "/", disallow: ["/api/"],
    })),
    sitemap: allowIndexing ? `${siteUrl}/sitemap.xml` : undefined,
  };
}
