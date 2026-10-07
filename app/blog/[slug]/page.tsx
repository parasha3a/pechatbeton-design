import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import {
  blogPostBySlug,
  blogPosts,
  categoryLabel,
  headingId,
  readingMinutes,
  relatedPosts,
  stripInline,
  wordCount,
} from "@/lib/content/blog";
import { absoluteUrl, defaultOgImage, jsonLdScript, pageMetadata, siteUrl } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPostBySlug(slug);
  if (!post) notFound();
  return {
    ...pageMetadata({
      title: post.metaTitle ?? post.title,
      description: post.excerpt,
      path: `/blog/${post.slug}`,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.modifiedDate ?? post.date,
      image: post.image ? { url: post.image, alt: post.imageAlt ?? post.title } : undefined,
    }),
    keywords: post.keywords,
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPostBySlug(slug);
  if (!post) notFound();

  const toc = post.blocks.filter((b) => b.type === "h2").map((b) => ({ id: headingId(b.text), text: stripInline(b.text) }));
  const related = relatedPosts(post, 3);
  const minutes = readingMinutes(post);
  const url = absoluteUrl(`/blog/${post.slug}`);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    abstract: post.answer,
    datePublished: post.date,
    dateModified: post.modifiedDate ?? post.date,
    image: absoluteUrl(post.image ?? defaultOgImage.url),
    inLanguage: "ru-RU",
    articleSection: categoryLabel(post.category),
    keywords: post.keywords.join(", "),
    wordCount: wordCount(post),
    timeRequired: `PT${minutes}M`,
    about: { "@type": "Thing", name: "Печатный бетон", alternateName: ["Штампованный бетон", "Пресс-бетон", "Декоративный бетон"] },
    author: { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "ПечатБетон", url: absoluteUrl("/about") },
    publisher: { "@id": `${siteUrl}/#organization` },
    mainEntityOfPage: url,
  };

  const faqJsonLd = post.faq?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: post.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }
    : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(articleJsonLd)} />
      {faqJsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd)} /> : null}

      <section className="pb-page-intro pb-article-intro">
        <div className="pb-shell">
          <Breadcrumbs
            items={[
              { name: "Блог", path: "/blog" },
              { name: post.title, path: `/blog/${post.slug}` },
            ]}
          />
          <p className="pb-article-meta">
            <Link href={`/blog#${post.category}`} className="pb-article-meta__cat">
              {categoryLabel(post.category)}
            </Link>
            <span>
              <time dateTime={post.modifiedDate ?? post.date}>{fmtDate(post.modifiedDate ?? post.date)}</time>
            </span>
            <span>{minutes} мин чтения</span>
          </p>
          <h1 className="pb-h1 pb-article-title">{post.title}</h1>
          <div className="pb-article__answer">
            <p className="pb-article__answer-label">Коротко</p>
            <p>{post.answer}</p>
          </div>
        </div>
      </section>

      {post.image ? (
        <div className="pb-shell">
          <figure className="pb-article-cover">
            <Image src={post.image} alt={post.imageAlt ?? post.title} fill priority sizes="(max-width: 1100px) 100vw, 1100px" />
          </figure>
        </div>
      ) : null}

      <div className="pb-shell pb-article-layout">
        <aside className="pb-article-aside" aria-label="Содержание статьи">
          <nav className="pb-toc">
            <p className="pb-toc__title">Содержание</p>
            <ol>
              {toc.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
              {post.faq?.length ? (
                <li>
                  <a href="#voprosy">Частые вопросы</a>
                </li>
              ) : null}
            </ol>
          </nav>
          <div className="pb-article-cta">
            <p>Посчитаем ваш объект бесплатно</p>
            <Link className="pb-btn" href="/calculator">
              Калькулятор <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="pb-link" href="/contacts">
              Вызвать замерщика
            </Link>
          </div>
        </aside>

        <article className="pb-article">
          <ArticleBody blocks={post.blocks} />

          {post.faq?.length ? (
            <section className="pb-article__faq" aria-labelledby="voprosy">
              <h2 id="voprosy">Частые вопросы</h2>
              <FaqAccordion items={post.faq} />
            </section>
          ) : null}

          <p className="pb-article__byline">
            Автор: <Link href="/about">редакция ПечатБетон</Link> — команда укладчиков печатного бетона, Москва и МО. Опубликовано{" "}
            <time dateTime={post.date}>{fmtDate(post.date)}</time>
            {post.modifiedDate && post.modifiedDate !== post.date ? (
              <>
                , обновлено <time dateTime={post.modifiedDate}>{fmtDate(post.modifiedDate)}</time>
              </>
            ) : null}
            .
          </p>

          <div className="pb-article__final">
            <h2>Нужен расчёт для вашего участка?</h2>
            <p>
              Дорожки и площадки под ключ — от 6 570 ₽/м², базовое покрытие — от 2 500 ₽/м². Замер бесплатный, цену фиксируем в смете.
            </p>
            <div className="pb-actions">
              <Link className="pb-btn" href="/calculator">
                Рассчитать стоимость <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link className="pb-btn pb-btn--outline" href="/contacts">
                Оставить заявку
              </Link>
            </div>
          </div>
        </article>
      </div>

      <section className="pb-section pb-section--line">
        <div className="pb-shell">
          <h2 className="pb-h2" style={{ marginBottom: 34 }}>
            Читайте также
          </h2>
          <div className="pb-blog-grid">
            {related.map((p) => (
              <article className="pb-blog-card" key={p.slug}>
                <p className="pb-blog-card__meta">
                  {categoryLabel(p.category)} · {readingMinutes(p)} мин
                </p>
                <h3 className="pb-blog-card-title">
                  <Link href={`/blog/${p.slug}`}>{p.title}</Link>
                </h3>
                <p>{p.excerpt}</p>
              </article>
            ))}
          </div>
          <p className="pb-small" style={{ marginTop: 34 }}>
            <Link href="/faq">Вопросы и ответы о печатном бетоне</Link> · <Link href="/prices">Цены</Link> ·{" "}
            <Link href="/catalog">Каталог фактур</Link> · <Link href="/works">Наши работы</Link>
          </p>
        </div>
      </section>
    </>
  );
}
