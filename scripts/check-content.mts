// Content integrity check (run in CI): internal links resolve, related slugs exist,
// titles/descriptions fit SERP limits, articles are long enough, no duplicate titles.
//   npm run test:content
import { blogPosts, postPlainText, wordCount } from "../lib/content/blog.ts";
import { allFaq } from "../lib/content/faq.ts";
import { servicePages } from "../lib/content/services.ts";
import { textures } from "../lib/content/textures.ts";

const routes = new Set<string>([
  "/", "/prices", "/services", "/catalog", "/works", "/calculator", "/blog", "/faq", "/about", "/contacts",
  "/privacy", "/consent", "/cookies",
  ...servicePages.map((s) => `/services/${s.slug}`),
  ...textures.map((t) => `/catalog/${t.slug}`),
  ...blogPosts.map((p) => `/blog/${p.slug}`),
]);

const errors: string[] = [];
const warn: string[] = [];
const linkRe = /\]\((\/[^)#\s]*)(#[^)\s]*)?\)/g;

const checkLinks = (where: string, text: string) => {
  for (const m of text.matchAll(linkRe)) if (!routes.has(m[1]!)) errors.push(`${where}: broken link ${m[1]}`);
};

const titles = new Map<string, string>();
for (const p of blogPosts) {
  const where = `blog/${p.slug}`;
  const raw = JSON.stringify(p);
  checkLinks(where, raw);
  for (const r of p.related ?? []) if (!routes.has(`/blog/${r}`)) errors.push(`${where}: related slug missing ${r}`);
  const t = p.metaTitle ?? p.title;
  if (t.length > 65) warn.push(`${where}: meta title ${t.length} chars (>65)`);
  if (p.excerpt.length < 110 || p.excerpt.length > 200) warn.push(`${where}: description ${p.excerpt.length} chars`);
  const words = wordCount(p);
  if (words < 450) errors.push(`${where}: only ${words} words`);
  else if (words < 600) warn.push(`${where}: ${words} words (<600)`);
  const aw = p.answer.split(/\s+/).length;
  if (aw < 35 || aw > 95) warn.push(`${where}: answer ${aw} words (target 40–80)`);
  if (!p.keywords.length) errors.push(`${where}: no keywords`);
  if (titles.has(t)) errors.push(`${where}: duplicate title with ${titles.get(t)}`);
  titles.set(t, where);
  if (/\bTODO\b|lorem/i.test(postPlainText(p))) errors.push(`${where}: placeholder text`);
}
for (const f of allFaq) if (f.more && !routes.has(f.more.href)) errors.push(`faq "${f.q}": broken link ${f.more.href}`);
for (const s of servicePages) {
  checkLinks(`services/${s.slug}`, JSON.stringify(s));
  for (const r of s.related ?? []) if (!routes.has(`/blog/${r}`)) errors.push(`services/${s.slug}: related slug missing ${r}`);
  if (s.metaTitle.length > 65) warn.push(`services/${s.slug}: meta title ${s.metaTitle.length} chars`);
}

const total = blogPosts.reduce((n, p) => n + wordCount(p), 0);
console.log(`articles: ${blogPosts.length}, words: ${total}, faq: ${allFaq.length}, services: ${servicePages.length}`);
for (const p of blogPosts) console.log(String(wordCount(p)).padStart(5), p.slug);
warn.forEach((w) => console.warn("warn:", w));
if (errors.length) {
  errors.forEach((e) => console.error("error:", e));
  process.exit(1);
}
console.log("content OK");
