import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { company } from "@/lib/content/company";
import { blogPostBySlug, type BlogPost } from "@/lib/content/blog";
import { servicePageBySlug, servicePages } from "@/lib/content/services";
import { absoluteUrl, jsonLdScript, pageMetadata, serviceAreaJsonLd, siteUrl } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return servicePages.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = servicePageBySlug(slug);
  if (!page) notFound();
  return pageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/services/${page.slug}`,
    image: page.image ? { url: page.image, alt: page.imageAlt } : undefined,
  });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = servicePageBySlug(slug);
  if (!page) notFound();

  const articles = (page.related ?? []).map(blogPostBySlug).filter((p): p is BlogPost => !!p);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": absoluteUrl(`/services/${page.slug}#service`),
    name: page.name,
    serviceType: page.name,
    description: page.metaDescription,
    url: absoluteUrl(`/services/${page.slug}`),
    provider: { "@id": `${siteUrl}/#organization` },
    areaServed: serviceAreaJsonLd,
    offers: {
      "@type": "Offer",
      priceCurrency: "RUB",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: page.priceFrom,
        priceCurrency: "RUB",
        referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MTK" },
      },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs
            items={[
              { name: "Услуги", path: "/services" },
              { name: page.name, path: `/services/${page.slug}` },
            ]}
          />
          <p className="pb-kicker">Услуга</p>
          <h1 className="pb-h1" style={{ fontSize: "clamp(34px,5vw,68px)" }}>
            {page.h1}
          </h1>
          <p className="pb-lead" style={{ maxWidth: 720 }}>
            {page.summary}
          </p>
          <div className="pb-actions">
            <Link className="pb-btn" href="/calculator">
              Рассчитать стоимость <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
            <a className="pb-btn pb-btn--outline" href={`tel:${company.phoneHref}`}>
              {company.phone}
            </a>
          </div>
        </div>
      </section>

      {page.image ? (
        <div className="pb-shell">
          <figure className="pb-wide-photo">
            <Image src={page.image} alt={page.imageAlt ?? page.name} fill sizes="100vw" style={{ objectFit: "cover" }} />
          </figure>
        </div>
      ) : null}

      <section className="pb-section">
        <div className="pb-shell">
          <div className="pb-head">
            <div>
              <p className="pb-kicker">Этапы работ</p>
              <h2 className="pb-h2">Как мы это делаем.</h2>
            </div>
            <p className="pb-lead">Стоимость: {page.priceNote}. Точную цену фиксируем в смете в день замера.</p>
          </div>
          <div className="pb-stage-list">
            {page.stages.map((stage) => (
              <article className="pb-stage" key={stage.title}>
                <h3>{stage.title}</h3>
                <ul style={{ margin: "12px 0 0", paddingLeft: 18, color: "var(--pb-muted)", fontSize: 14, lineHeight: 1.7 }}>
                  {stage.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="pb-small" style={{ marginTop: 30 }}>
            Гарантия 1 год распространяется на покраску и на печать. Другие услуги и цены — на странице <Link href="/prices">«Цены»</Link>.
          </p>
        </div>
      </section>

      <section className="pb-section pb-section--line">
        <div className="pb-shell pb-legal-copy" style={{ maxWidth: 900 }}>
          {page.details.map((detail) => (
            <div className="pb-legal-section" key={detail.title}>
              <h2>{detail.title}</h2>
              <p>{detail.text}</p>
            </div>
          ))}
          {articles.length ? (
            <div className="pb-legal-section">
              <h2>Полезно знать перед заказом</h2>
              <ul className="pb-service-reads">
                {articles.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/blog/${a.slug}`}>{a.title}</Link>
                    <span>{a.answer.split(". ")[0]}.</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className="pb-small" style={{ marginTop: 30 }}>
            <Link href="/faq">Вопросы и ответы</Link> · <Link href="/catalog">Выбрать фактуру и цвет</Link> ·{" "}
            <Link href="/works">Посмотреть фотографии выполненных работ</Link> ·{" "}
            <Link href="/blog/metod-ukladki-pechatnogo-betona">Технология укладки покрытия</Link> ·{" "}
            <Link href="/contacts">Обсудить участок с мастером</Link>
          </p>
        </div>
      </section>
    </>
  );
}
