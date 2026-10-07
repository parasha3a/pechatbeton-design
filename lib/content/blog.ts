// Blog model. Article bodies live one-per-file in lib/content/articles/.
// Two posts (metod-ukladki…, preobrazite-dvor…) were migrated from the WordPress site
// (pechatbeton.ru, 2025-07-20) and expanded on 2026-10-07; their slugs are kept so old links work.
// Prices, warranty and process figures come from lib/content (pricing, services, company);
// general construction guidance is written as typical practice, not as promises for every site.
//
// Inline syntax inside text: [anchor](/internal/path) renders a link, **text** renders bold.

import { articles } from "@/lib/content/articles";

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; caption?: string; head: string[]; rows: string[][] }
  | { type: "note"; text: string };

export type BlogCategory = "basics" | "prices" | "technology" | "objects" | "compare" | "care" | "design";

export const blogCategories: { key: BlogCategory; label: string }[] = [
  { key: "basics", label: "Основы" },
  { key: "prices", label: "Цены и сметы" },
  { key: "technology", label: "Технология" },
  { key: "objects", label: "Объекты" },
  { key: "compare", label: "Сравнения" },
  { key: "care", label: "Уход и ремонт" },
  { key: "design", label: "Дизайн" },
];

export type BlogFaq = { q: string; a: string };

export type BlogPost = {
  slug: string;
  title: string;
  metaTitle?: string;
  /** Meta description and card text, ~120–170 characters. */
  excerpt: string;
  /** Direct answer at the top of the article (40–80 words) — the passage search and AI answers quote. */
  answer: string;
  category: BlogCategory;
  date: string;
  modifiedDate?: string;
  image?: string;
  imageAlt?: string;
  /** Search queries the article is written for (meta keywords + JSON-LD keywords). */
  keywords: string[];
  blocks: BlogBlock[];
  faq?: BlogFaq[];
  related?: string[];
};

export const blogPosts: BlogPost[] = [...articles].sort(
  (a, b) => (b.modifiedDate ?? b.date).localeCompare(a.modifiedDate ?? a.date) || b.date.localeCompare(a.date),
);

export const blogPostBySlug = (slug: string) => blogPosts.find((p) => p.slug === slug);

export const categoryLabel = (key: BlogCategory) => blogCategories.find((c) => c.key === key)?.label ?? key;

export const stripInline = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");

export function postPlainText(post: BlogPost): string {
  const body = post.blocks.map((b) => {
    if (b.type === "ul" || b.type === "ol") return b.items.join(" ");
    if (b.type === "table") return [b.head.join(" "), ...b.rows.map((r) => r.join(" "))].join(" ");
    return b.text;
  });
  const faq = (post.faq ?? []).map((f) => `${f.q} ${f.a}`);
  return stripInline([post.answer, ...body, ...faq].join(" "));
}

export const wordCount = (post: BlogPost) => postPlainText(post).split(/\s+/).filter(Boolean).length;

/** Russian reading speed ≈ 180 words per minute. */
export const readingMinutes = (post: BlogPost) => Math.max(1, Math.round(wordCount(post) / 180));

const translit: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch",
  ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

/** Stable anchor id for a heading (table of contents links). */
export function headingId(text: string): string {
  return stripInline(text)
    .toLowerCase()
    .split("")
    .map((ch) => translit[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function relatedPosts(post: BlogPost, limit = 3): BlogPost[] {
  const explicit = (post.related ?? []).map(blogPostBySlug).filter((p): p is BlogPost => !!p);
  const sameCategory = blogPosts.filter((p) => p.category === post.category);
  const seen = new Set<string>([post.slug]);
  return [...explicit, ...sameCategory, ...blogPosts]
    .filter((p) => (seen.has(p.slug) ? false : (seen.add(p.slug), true)))
    .slice(0, limit);
}
