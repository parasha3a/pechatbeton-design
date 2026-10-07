import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { PriceEstimator } from "@/components/site/PriceEstimator";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { basePrepTiers } from "@/lib/content/pricing";
import { servicePages } from "@/lib/content/services";
import { faqGroups } from "@/lib/content/faq";
import { textureCategories, textures } from "@/lib/content/textures";
import { absoluteUrl, jsonLdScript, pageMetadata, serviceAreaJsonLd, siteUrl } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Цена печатного бетона за м² в Москве",
  description:
    "Цены в Москве и МО: базовый тариф покрытия от 2 500 ₽/м², дорожки со всеми материалами от 6 570 ₽/м². Состав работ, доплаты за фактуры и предварительный расчёт.",
  path: "/prices",
});

const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(n);
const confirmedCategories = textureCategories
  .map((c) => ({ ...c, items: textures.filter((t) => t.category === c.key && t.upchargeConfirmed) }))
  .filter((c) => c.items.length > 0);
const priceFaq = faqGroups.find((g) => g.key === "ceny")?.items ?? [];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": absoluteUrl("/prices#service"),
  name: "Базовый тариф покрытия печатным бетоном",
  serviceType: "Укладка печатного (штампованного) бетона",
  url: absoluteUrl("/prices"),
  provider: { "@id": `${siteUrl}/#organization` },
  areaServed: serviceAreaJsonLd,
  offers: {
    "@type": "Offer",
    priceCurrency: "RUB",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: 2500,
      priceCurrency: "RUB",
      referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MTK" },
    },
  },
};

const tierNotes = ["Базовый тариф", "Когда основанию нужно больше подготовки", "Для сложных оснований"];
const factors = [
  { t: "Площадь объекта", d: "Чем больше площадь, тем выгоднее логистика и работа бригады." },
  { t: "Основание", d: "Состояние основания и объём подготовительных работ." },
  { t: "Фактура", d: "Сложность рисунка и выбранной формы." },
  { t: "Бетон", d: "Толщина слоя и объём — материалы считаются под конкретный объект." },
];
const kinds = confirmedCategories.map((c) => ({ key: c.key, label: c.label, upcharge: c.items[0]!.upcharge, slug: c.items[0]!.slug }));

export default function PricesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Цены", path: "/prices" }]} />
          <div className="pb-pricehead">
            <div>
              <p className="pb-kicker">Цены</p>
              <h1 className="pb-h1" style={{ fontSize: "clamp(34px,4.6vw,64px)" }}>
                Цена печатного бетона
                <br />
                <span className="pb-accent">за м² в Москве.</span>
              </h1>
              <p className="pb-lead" style={{ maxWidth: 640 }}>
                Печатный бетон в Москве и области стоит от 2 500 ₽ за м². Итоговая цена зависит от состояния основания, сложности фактуры, площади объекта и
                объёма подготовительных работ. Базовые тарифы по подготовке — 2 500, 3 000 и 3 500 ₽/м², к ним добавляется наценка за фактуру. Садовые дорожки
                и площадки «под ключ» со всеми материалами — от 6 570 ₽/м², облицовка фасадов — от 5 000 ₽/м². Точную стоимость фиксируем в смете в день замера,
                выезд мастера бесплатный.
              </p>
            </div>
            <div className="pb-pricehead__card">
              <small>Цена от</small>
              <strong>
                2 500 ₽<span>/м²</span>
              </strong>
              <ul>
                <li>Выезд мастера и замер бесплатно</li>
                <li>Смета в день замера</li>
                <li>Цена фиксируется в договоре</li>
              </ul>
              <Link className="pb-btn" href="/calculator">
                Рассчитать мою цену <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <nav className="pb-svc__jump" aria-label="Разделы страницы">
            <a href="#estimate">Быстрый расчёт</a>
            <a href="#tiers">Тарифы</a>
            <a href="#forms">Наценка за форму</a>
            <a href="#turnkey">Под ключ</a>
            <a href="#factors">От чего зависит</a>
            <a href="#faq">Вопросы</a>
          </nav>
        </div>
      </section>

      <section className="pb-sec" id="estimate" style={{ scrollMarginTop: 100 }}>
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Быстрый расчёт</p>
              <h2 className="pb-h2" style={{ fontSize: "clamp(28px,3.4vw,48px)" }}>Прикиньте бюджет за минуту.</h2>
            </div>
            <p className="pb-lead">Выберите площадь, подготовку и тип формы — цена пересчитается сразу.</p>
          </div>
          <PriceEstimator tiers={basePrepTiers} kinds={kinds} />
        </div>
      </section>

      <section className="pb-sec" id="tiers" style={{ scrollMarginTop: 100 }}>
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Тарифы</p>
              <h2 className="pb-h2" style={{ fontSize: "clamp(28px,3.4vw,48px)" }}>Базовая цена за м² по подготовке основания.</h2>
            </div>
          </div>
          <div className="pb-price-cards">
            {basePrepTiers.map((t, i) => (
              <div className="pb-pricecard" key={t.key}>
                <small>{t.label}</small>
                <strong>
                  {fmt(t.pricePerM2)} ₽<span>за м²</span>
                </strong>
                <p>{tierNotes[i]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-sec" id="forms" style={{ scrollMarginTop: 100 }}>
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Форма и рисунок</p>
              <h2 className="pb-h2" style={{ fontSize: "clamp(28px,3.4vw,48px)" }}>Наценка за форму.</h2>
            </div>
            <p className="pb-lead">К базовой цене добавляется доплата в зависимости от типа формы.</p>
          </div>
          <div className="pb-kinds">
            {confirmedCategories.map((c) => (
              <Link key={c.key} href={`/catalog?type=${c.key}`} className="pb-kind">
                <span className="pb-kind__img">
                  <Image src={c.items[0]!.image} alt={`Печатный бетон — ${c.label.toLowerCase()}`} fill sizes="(max-width: 800px) 50vw, 25vw" />
                </span>
                <span className="pb-kind__body">
                  <strong>{c.label}</strong>
                  <em>{c.items.length} форм в каталоге</em>
                  <b>{c.items[0]!.upcharge ? `+${fmt(c.items[0]!.upcharge)} ₽/м²` : "без доплаты"}</b>
                </span>
              </Link>
            ))}
          </div>
          <p className="pb-small" style={{ marginTop: 18 }}>
            Для форм «Кладка» и «Декор» доплату определяем по замеру. Пример: 50 м² × 2 500 ₽ + форма из раздела «Камень» без доплаты = 125 000 ₽.
          </p>
        </div>
      </section>

      <section className="pb-sec" id="turnkey" style={{ scrollMarginTop: 100 }}>
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Под ключ</p>
              <h2 className="pb-h2" style={{ fontSize: "clamp(28px,3.4vw,48px)" }}>Комплексные работы со всеми материалами.</h2>
            </div>
          </div>
          <div className="pb-turnkey">
            {servicePages.map((sv) => (
              <Link key={sv.slug} href={`/services/${sv.slug}`} className="pb-turnkey__item">
                {sv.image ? <Image src={sv.image} alt={sv.imageAlt ?? sv.name} fill sizes="(max-width: 800px) 100vw, 50vw" style={{ objectFit: "cover" }} /> : null}
                <span className="pb-turnkey__shade" />
                <span className="pb-turnkey__text">
                  <strong>{sv.name}</strong>
                  <em>от {fmt(sv.priceFrom)} ₽/м², со всеми материалами</em>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-sec" id="factors" style={{ scrollMarginTop: 100 }}>
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Что влияет</p>
              <h2 className="pb-h2" style={{ fontSize: "clamp(28px,3.4vw,48px)" }}>Что влияет на итоговую стоимость?</h2>
            </div>
          </div>
          <div className="pb-factors">
            {factors.map((f, i) => (
              <article className="pb-card" key={f.t}>
                <span className="pb-card__tag">{String(i + 1).padStart(2, "0")}</span>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-sec" id="faq" style={{ scrollMarginTop: 100 }}>
        <div className="pb-shell pb-faq-split">
          <div className="pb-faq-split__aside">
            <p className="pb-kicker">Вопросы о цене</p>
            <h2 className="pb-h2" style={{ fontSize: "clamp(28px,3.4vw,48px)" }}>
              Частые вопросы
              <br />
              <span className="pb-muted">о стоимости.</span>
            </h2>
          </div>
          <FaqAccordion items={priceFaq} />
        </div>
        <div className="pb-shell">
          <p className="pb-small" style={{ marginTop: 34 }}>
            Расчёт на сайте — предварительный ориентир, не публичная оферта. Итоговая цена фиксируется в договоре и смете. Гарантия 1 год распространяется на покраску и на печать.
          </p>
        </div>
      </section>
    </>
  );
}
