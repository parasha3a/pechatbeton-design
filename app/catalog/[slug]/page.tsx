import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { workflowSteps } from "@/lib/content/advantages";
import { IMAGE_HEIGHT, IMAGE_WIDTH, categoryLabel, textures } from "@/lib/content/textures";
import { textureGuidance } from "@/lib/content/texture-guidance";
import { absoluteUrl, jsonLdScript, pageMetadata, serviceAreaJsonLd, siteUrl } from "@/lib/seo";

export const dynamicParams = false;

const BASE_PRICE = 2500;
const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(n);

export function generateStaticParams() {
  return textures.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = textures.find((x) => x.slug === slug);
  if (!t) notFound();
  const priceText = t.upchargeConfirmed ? ` Цена от ${fmt(BASE_PRICE + t.upcharge)} ₽/м².` : "";
  return pageMetadata({
    title: `Печатный бетон «${t.name}» в Москве`,
    description: `Фактура «${t.name}»: ${t.description}${priceText} Выберите рисунок для вашего покрытия. Образец и итоговую смету согласуем до начала работ.`,
    path: `/catalog/${t.slug}`,
    image: { url: t.image, width: IMAGE_WIDTH, height: IMAGE_HEIGHT, alt: `Печатный бетон — фактура «${t.name}»` },
  });
}

export default async function TexturePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = textures.find((x) => x.slug === slug);
  if (!t) notFound();
  const others = [...textures.filter((x) => x.slug !== t.slug && x.category === t.category), ...textures.filter((x) => x.category !== t.category)].slice(0, 4);
  const guidance = textureGuidance[t.category];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": absoluteUrl(`/catalog/${t.slug}#service`),
    name: `Печатный бетон, фактура «${t.name}»`,
    serviceType: "Укладка печатного бетона",
    description: t.description,
    image: absoluteUrl(t.image),
    url: absoluteUrl(`/catalog/${t.slug}`),
    provider: { "@id": `${siteUrl}/#organization` },
    areaServed: serviceAreaJsonLd,
    ...(t.upchargeConfirmed
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "RUB",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: BASE_PRICE + t.upcharge,
              priceCurrency: "RUB",
              referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MTK" },
            },
          },
        }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs
            items={[
              { name: "Каталог", path: "/catalog" },
              { name: t.name, path: `/catalog/${t.slug}` },
            ]}
          />
          <p className="pb-kicker">Фактура</p>
          <h1 className="pb-h1" style={{ fontSize: "clamp(34px,5vw,68px)" }}>
            Печатный бетон
            <br />
            <span className="pb-accent">«{t.name}».</span>
          </h1>
          <p className="pb-lead" style={{ maxWidth: 720 }}>
            «{t.name}» — одна из {textures.length} форм печатного бетона в нашем каталоге (раздел «{categoryLabel(t.category)}»): {t.description.toLowerCase()}{" "}
            {t.upchargeConfirmed
              ? `Стоимость покрытия — от ${fmt(BASE_PRICE + t.upcharge)} ₽/м² (базовая цена ${fmt(BASE_PRICE)} ₽ ${t.upcharge ? `и доплата ${fmt(t.upcharge)} ₽ за фактуру` : "без доплаты за фактуру"}).`
              : "Доплату за эту фактуру определяем по замеру, ориентир по базе — от 2 500 ₽/м²."}{" "}
            Укладываем по Москве и МО, России и СНГ, гарантия 1 год на покраску и печать.
          </p>
          <div className="pb-actions">
            <Link className="pb-btn" href={`/calculator?pattern=${t.slug}`}>
              Рассчитать с этой фактурой <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="pb-btn pb-btn--outline" href="/prices">
              Все цены <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="pb-shell">
        <figure className="pb-wide-photo" style={{ height: "clamp(260px,40vw,520px)" }}>
          <Image src={t.image} alt={`Печатный бетон — фактура «${t.name}»`} fill sizes="100vw" style={{ objectFit: "cover" }} priority />
          <figcaption>Визуализация фактуры «{t.name}». Рельеф и цвет согласуем по физическому образцу.</figcaption>
        </figure>
      </div>

      <section className="pb-section">
        <div className="pb-shell pb-about-intro">
          <h2 className="pb-h2">{guidance.title}</h2>
          <div>
            <p className="pb-lead">{guidance.text}</p>
            <p className="pb-lead" style={{ marginTop: 20 }}>{guidance.compare}</p>
            <p className="pb-small" style={{ marginTop: 20 }}>
              Для предварительной сметы укажите площадь, назначение участка и состояние основания.
              Базовый тариф покрытия не равен полной стоимости конструкции со всеми материалами.
              Подробнее: <Link href="/services/sadovye-dorozhki">дорожки и площадки под ключ</Link>,
              {" "}<Link href={`/blog/${guidance.article}`}>рекомендации по выбору и уходу</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-section">
        <div className="pb-shell">
          <div className="pb-head">
            <div>
              <p className="pb-kicker">Как заказать</p>
              <h2 className="pb-h2">Как мы работаем.</h2>
            </div>
            <p className="pb-lead">Образец рельефа и оттенка согласовываем до начала работ — цвет на экране зависит от устройства и освещения.</p>
          </div>
          <div className="pb-stage-list">
            {workflowSteps.map((s) => (
              <article className="pb-stage" key={s.n}>
                <b>{s.n}</b>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-section pb-section--line">
        <div className="pb-shell">
          <div className="pb-head">
            <div>
              <p className="pb-kicker">Другие фактуры</p>
              <h2 className="pb-h2">Посмотрите также.</h2>
            </div>
          </div>
          <div className="pb-catalog-grid pb-catalog-real">
            {others.map((o) => (
              <article className="pb-material" key={o.slug}>
                <Link href={`/catalog/${o.slug}`} className="pb-material__image pb-catalog-image pb-image-ready" aria-label={`Фактура: ${o.name}`}>
                  <span className="pb-catalog-crop pb-catalog-crop--single">
                    <Image src={o.image} alt={`Печатный бетон — фактура «${o.name}»`} fill sizes="(max-width: 600px) 50vw, 25vw" style={{ objectFit: "cover" }} />
                  </span>
                </Link>
                <div className="pb-material__meta">
                  <h3>
                    <Link href={`/catalog/${o.slug}`}>{o.name}</Link>
                  </h3>
                </div>
                <p>{o.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
