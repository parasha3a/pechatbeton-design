import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { blogCategories, blogPosts, categoryLabel, readingMinutes } from "@/lib/content/blog";
import { absoluteUrl, jsonLdScript, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Блог о печатном бетоне: технология, цены, уход, сравнения",
  description:
    "Статьи о печатном (штампованном) бетоне: что это, сколько стоит, как укладывают, плюсы и минусы, уход и ремонт, парковки, отмостки, бассейны. Пишут укладчики ПечатБетон.",
  path: "/blog",
});

export default function BlogPage() {
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": absoluteUrl("/blog#blog"),
    name: "Блог ПечатБетон о печатном бетоне",
    inLanguage: "ru-RU",
    blogPost: blogPosts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: absoluteUrl(`/blog/${p.slug}`),
      datePublished: p.date,
      dateModified: p.modifiedDate ?? p.date,
    })),
  };
  const groups = blogCategories
    .map((c) => ({ ...c, posts: blogPosts.filter((p) => p.category === c.key) }))
    .filter((g) => g.posts.length > 0);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(blogJsonLd)} />
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Блог", path: "/blog" }]} />
          <p className="pb-kicker">Блог · {blogPosts.length} статей</p>
          <h1 className="pb-h1">
            Всё о печатном
            <br />
            <span className="pb-accent">бетоне.</span>
          </h1>
          <p className="pb-lead" style={{ maxWidth: 760 }}>
            Технология, цены, уход и честные сравнения с плиткой и асфальтом — от команды, которая укладывает печатный бетон в Москве и
            Московской области. Быстрые ответы — в разделе <Link href="/faq">«Вопросы и ответы»</Link>.
          </p>
          <nav className="pb-blog-cats" aria-label="Рубрики блога">
            {groups.map((g) => (
              <a key={g.key} href={`#${g.key}`} className="pb-filter">
                {g.label} <span className="pb-filter-count">{g.posts.length}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {groups.map((g) => (
        <section key={g.key} id={g.key} className="pb-blog-group">
          <div className="pb-shell">
            <h2 className="pb-blog-group__title">{g.label}</h2>
            <div className="pb-blog-grid">
              {g.posts.map((post) => (
                <article className="pb-blog-card" key={post.slug}>
                  {post.image ? (
                    <Link href={`/blog/${post.slug}`} className="pb-blog-card__image" tabIndex={-1} aria-hidden="true">
                      <Image src={post.image} alt="" fill sizes="(max-width: 800px) 100vw, 33vw" />
                    </Link>
                  ) : null}
                  <p className="pb-blog-card__meta">
                    {categoryLabel(post.category)} · {readingMinutes(post)} мин ·{" "}
                    <time dateTime={post.modifiedDate ?? post.date}>
                      {new Date(post.modifiedDate ?? post.date).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
                    </time>
                  </p>
                  <h3 className="pb-blog-card-title">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p>{post.excerpt}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}
      <div style={{ paddingBottom: 90 }} />
    </>
  );
}
