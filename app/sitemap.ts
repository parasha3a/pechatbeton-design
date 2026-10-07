import type { MetadataRoute } from "next";
import { blogPosts } from "@/lib/content/blog";
import { servicePages } from "@/lib/content/services";
import { textures } from "@/lib/content/textures";
import { allowIndexing, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing) return [];
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/prices`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/services`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/catalog`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/works`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/calculator`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/blog`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/faq`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/contacts`, changeFrequency: "yearly", priority: 0.7 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = servicePages.map((s) => ({
    url: `${siteUrl}/services/${s.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const textureRoutes: MetadataRoute.Sitemap = textures.map((t) => ({
    url: `${siteUrl}/catalog/${t.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: post.modifiedDate ?? post.date,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...serviceRoutes, ...textureRoutes, ...blogRoutes];
}
