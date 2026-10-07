import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { TeamRibbon } from "@/components/site/TeamRibbon";
import { ReviewsMarquee } from "@/components/site/ReviewsMarquee";
import { PhoneIcon } from "@/components/site/Icons";
import { ContactChannels } from "@/components/site/ContactChannels";
import { HeroSlider } from "@/components/site/HeroSlider";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { ProcessSteps } from "@/components/site/ProcessSteps";
import { TechnologyAssembly } from "@/components/site/TechnologyAssembly";
import { LeadForm } from "@/components/forms/LeadForm";
import { company } from "@/lib/content/company";
import { advantages, workflowSteps, services } from "@/lib/content/advantages";
import { basePrepTiers } from "@/lib/content/pricing";
import { portfolio } from "@/lib/content/portfolio";
import { servicePages } from "@/lib/content/services";
import { textures } from "@/lib/content/textures";
import { team, testimonials } from "@/lib/content/team";
import { homeFaq as faq } from "@/lib/content/faq";
import { blogPosts, categoryLabel, readingMinutes } from "@/lib/content/blog";

const guideSlugs = [
  "skolko-stoit-pechatnyj-beton-v-moskve",
  "plyusy-i-minusy-pechatnogo-betona",
  "pechatnyj-beton-ili-trotuarnaya-plitka",
  "pechatnyj-beton-dlya-parkovki-i-zaezda",
  "uhod-za-pechatnym-betonom",
  "kak-vybrat-podryadchika-po-pechatnomu-betonu",
];
import { jsonLdScript, pageMetadata, siteUrl } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Печатный бетон в Москве, МО и России — от 2 500 ₽/м²",
  description:
    "Печатный бетон в Москве и МО: базовое покрытие от 2 500 ₽/м², дорожки под ключ от 6 570 ₽/м². Бесплатный замер, каталог фактур, фотографии работ и расчёт сметы.",
  path: "/",
});

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

const teamJsonLd = team.map((m) => ({
  "@context": "https://schema.org",
  "@type": "Person",
  name: m.name,
  jobTitle: m.role,
  worksFor: { "@id": `${siteUrl}/#organization` },
}));

const heroSlides = [
  { src: "/images/site/hero.webp", alt: "Двор современного дома с печатным бетоном в графитовой гамме на закате", caption: "Концепция двора · сланец" },
  { src: "/images/site/hero-2.webp", alt: "Терраса у бассейна из печатного бетона с фактурой дерева в синий час", caption: "Концепция террасы · дерево" },
  { src: "/images/site/hero-3.webp", alt: "Въезд и входная группа дома с покрытием из печатного бетона под сланец", caption: "Концепция въезда · сланец" },
  { src: "/images/site/hero-4.webp", alt: "Садовая дорожка и патио из печатного бетона под природный камень", caption: "Концепция дорожки · камень" },
];
const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(n);
const serviceLinks: Record<string, { href: string; price: string }> = {
  "printed-concrete": { href: "/prices", price: "от 2 500 ₽/м²" },
  paths: { href: "/services/sadovye-dorozhki", price: `от ${fmt(servicePages[0]!.priceFrom)} ₽/м² под ключ` },
  facade: { href: "/services/oblitsovka-fasadov", price: `от ${fmt(servicePages[1]!.priceFrom)} ₽/м² под ключ` },
};
const serviceOrder = ["printed-concrete", "paths", "facade", "landscape", "heated-tile"];
const featuredSlugs = ["rvanyy-kamen", "uralskiy-slanets", "london-kabl", "palubnaya-doska", "staryy-kirpich", "rechnoy-bulyzhnik", "kirpich-elochkoy", "lev"];
const featuredTextures = featuredSlugs.map((s) => textures.find((t) => t.slug === s)!).filter(Boolean);
const processTags = ["Калькулятор или звонок", "В тот же день", "Укладка 2–3 дня", "Гарантия 1 год*"];
const tierNotes = ["Базовый тариф", "Когда основанию нужно больше подготовки", "Для сложных оснований"];

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(teamJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqJsonLd)} />

      <section className="pb-hero" aria-label="Печатный бетон под ключ">
        <HeroSlider slides={heroSlides} />
        <div className="pb-hero__shade" aria-hidden="true" />
        <div className="pb-shell pb-hero__inner">
          <div className="pb-hero__content">
            <p className="pb-kicker pb-rise" style={{ ["--d" as string]: "0ms" }}>Декоративный печатный бетон</p>
            <h1 className="pb-hero__title pb-rise" style={{ ["--d" as string]: "80ms" }}>
              Печатный бетон под камень, плитку и <span className="pb-accent">дерево.</span>
            </h1>
            <p className="pb-hero__lead pb-rise" style={{ ["--d" as string]: "180ms" }}>
              Укладка декоративного бетона для двора, дорожек, террас и парковок в Москве, Московской области и регионах России. Условия выезда согласуем при расчёте проекта.
            </p>
            <div className="pb-hero__actions pb-rise" style={{ ["--d" as string]: "280ms" }}>
              <Link className="pb-btn" href="/calculator">
                Рассчитать проект <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link className="pb-btn pb-btn--glass" href="/catalog">
                Выбрать фактуру <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <a className="pb-hero__phone" href={`tel:${company.phoneHref}`}>
                <PhoneIcon /> {company.phone}
              </a>
            </div>
          </div>
          <ul className="pb-hero__facts pb-rise" style={{ ["--d" as string]: "420ms" }}>
            <li>
              <strong>от 2 500 ₽/м²</strong>
              <span>базовый тариф покрытия</span>
            </li>
            <li>
              <strong>2–3 дня</strong>
              <span>укладка под ключ</span>
            </li>
            <li>
              <strong>Бесплатно</strong>
              <span>выезд мастера и замер</span>
            </li>
            <li>
              <strong>Москва и МО, Россия, СНГ</strong>
              <span>район работ</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 1. Definition: answer-first block for search and AI snippets */}
      <section className="pb-sec" aria-labelledby="pb-what-is">
        <div className="pb-shell pb-define">
          <div>
            <p className="pb-kicker">Коротко о главном</p>
            <h2 className="pb-h2" id="pb-what-is" style={{ fontSize: "clamp(30px,3.6vw,50px)" }}>
              Что такое печатный бетон?
            </h2>
            <ul className="pb-define__chips" aria-label="Под что делается рисунок">
              <li>Камень</li>
              <li>Кирпич</li>
              <li>Дерево</li>
              <li>Плитка</li>
            </ul>
          </div>
          <div>
            <p className="pb-lead pb-define__text">
              Печатный бетон (его также называют штампованным бетоном или пресс-бетоном) — это монолитное декоративное покрытие, которое имитирует камень, кирпич, дерево или плитку.
              Рисунок формируется специальными штампами, отпечатанными на свежем бетоне, а цвет и защиту обеспечивают красители и герметики. Такое покрытие
              дешевле натурального камня, быстро укладывается (стандартно 2–3 дня), устойчиво к морозу, влаге и ультрафиолету и подходит для дворов,
              дорожек, террас, парковок и отмосток.
            </p>
            <div className="pb-sec__more pb-define__links">
              <Link className="pb-link" href="/blog/chto-takoe-pechatnyj-beton">
                Подробно: состав и виды <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link className="pb-link" href="/blog/metod-ukladki-pechatnogo-betona">
                Как укладывают печатный бетон <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link className="pb-link" href="/blog/plyusy-i-minusy-pechatnogo-betona">
                Плюсы и минусы <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Services: cards with prices */}
      <section className="pb-sec pb-sec--surface" aria-labelledby="pb-services">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Услуги</p>
              <h2 className="pb-h2" id="pb-services">
                Услуги по печатному бетону
                <br />
                <span className="pb-muted">в Москве, МО, России и СНГ.</span>
              </h2>
            </div>
            <p className="pb-lead">Работаем под ключ: от замера и дизайн-проекта до защитного покрытия.</p>
          </div>
          <div className="pb-cards">
            {serviceOrder.map((key) => services.find((x) => x.key === key)!).map((svc, i) => {
              const link = serviceLinks[svc.key];
              const inner = (
                <>
                  <span className="pb-card__tag">{link ? "Основная услуга" : "Дополнительно"}</span>
                  <h3>{svc.title}</h3>
                  <p>{svc.text}</p>
                  {link ? (
                    <span className="pb-card__price">
                      <b>{link.price}</b> · подробнее <span className="pb-arrow" aria-hidden="true" style={{ width: 14, height: 14, verticalAlign: "-1px" }}>↗</span>
                    </span>
                  ) : null}
                </>
              );
              const cls = `pb-card${i === 0 ? " pb-card--feature" : ""}`;
              return link ? (
                <Link key={svc.key} href={link.href} className={cls}>
                  {inner}
                </Link>
              ) : (
                <div key={svc.key} className={cls}>
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Technology (scroll sequence) */}
      <TechnologyAssembly />

      {/* 5. Why us */}
      <section className="pb-sec pb-sec--deep" aria-labelledby="pb-why">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Преимущества</p>
              <h2 className="pb-h2" id="pb-why">
                Почему выбирают
                <br />
                <span className="pb-muted">ПечатБетон.</span>
              </h2>
            </div>
            <p className="pb-lead">Собственные формы, цена по смете в день замера и гарантия на покраску и печать.</p>
          </div>
          <div className="pb-why">
            {advantages.map((a) => (
              <article className="pb-why__item" key={a.n}>
                <span className="pb-why__n">{a.n}</span>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Textures */}
      <section className="pb-sec" aria-labelledby="pb-textures">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Каталог</p>
              <h2 className="pb-h2" id="pb-textures">
                Фактуры печатного бетона.
              </h2>
            </div>
            <p className="pb-lead">{textures.length} форм штампов: камень, сланец, брусчатка, дерево, кладка и декор. Рельеф и оттенок согласовываем по образцу до начала работ.</p>
          </div>
          <div className="pb-tex-grid">
            {featuredTextures.map((t) => (
              <Link key={t.slug} href={`/catalog/${t.slug}`} className="pb-tex">
                <span className="pb-tex__img" style={{ display: "block" }}>
                  <Image src={t.image} alt={`Печатный бетон — фактура «${t.name}»`} fill sizes="(max-width: 800px) 50vw, 25vw" />
                </span>
                <span className="pb-tex__meta">
                  <h3>{t.name}</h3>
                  <span>{t.upchargeConfirmed ? (t.upcharge ? `+${t.upcharge} ₽/м²` : "без доплаты") : "по замеру"}</span>
                </span>
              </Link>
            ))}
          </div>
          <div className="pb-sec__more">
            <Link className="pb-btn pb-btn--outline" href="/catalog">
              Все {textures.length} форм и 24 цвета <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Works */}
      <section className="pb-sec pb-sec--surface" aria-labelledby="pb-works">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Наши работы</p>
              <h2 className="pb-h2" id="pb-works">
                Объекты, которые мы
                <br />
                <span className="pb-muted">уже сделали.</span>
              </h2>
            </div>
            <p className="pb-lead">Дворы, террасы, дорожки и коммерческие зоны в Москве и Подмосковье — реальные фотографии.</p>
          </div>
          <div className="pb-work-grid">
            {portfolio.slice(0, 6).map((w, i) => (
              <figure className="pb-work" key={w.slug}>
                <Image src={w.image} alt={w.title} fill sizes={i === 0 ? "(max-width: 900px) 100vw, 66vw" : "(max-width: 900px) 50vw, 33vw"} />
                <figcaption>{w.title}</figcaption>
              </figure>
            ))}
          </div>
          <div className="pb-sec__more">
            <Link className="pb-btn pb-btn--outline" href="/works">
              Все работы <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Prices */}
      <section className="pb-sec pb-sec--glow" aria-labelledby="pb-prices">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Цены</p>
              <h2 className="pb-h2" id="pb-prices">
                Сколько стоит
                <br />
                <span className="pb-accent">печатный бетон за м².</span>
              </h2>
            </div>
            <p className="pb-lead">Базовые тарифы за покрытие. К ним добавляется наценка за фактуру, итог фиксируем в смете в день замера.</p>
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
          <div className="pb-price-extra">
            <span>
              Садовые дорожки под ключ: <b>от 6 570 ₽/м²</b>
            </span>
            <span>
              Облицовка фасадов: <b>от 5 000 ₽/м²</b>
            </span>
            <span>Выезд мастера и замер: <b>бесплатно</b></span>
          </div>
          <div className="pb-actions">
            <Link className="pb-btn" href="/calculator">
              Рассчитать мою цену <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="pb-btn pb-btn--outline" href="/prices">
              Все цены и что входит <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Process */}
      <section className="pb-sec" aria-labelledby="pb-process">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Как мы работаем</p>
              <h2 className="pb-h2" id="pb-process">
                Четыре шага
                <br />
                <span className="pb-muted">от заявки до результата.</span>
              </h2>
            </div>
          </div>
          <ProcessSteps
            steps={workflowSteps.map((st, i) => ({ ...st, tag: processTags[i] }))}
          />
          <div className="pb-sec__more">
            <a className="pb-btn" href="#pb-main-request">
              Оставить заявку <span className="pb-arrow" aria-hidden="true">↗</span>
            </a>
            <Link className="pb-btn pb-btn--outline" href="/calculator">
              Рассчитать стоимость <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Team */}
      <section className="pb-sec pb-sec--surface" aria-labelledby="pb-team">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Команда</p>
              <h2 className="pb-h2" id="pb-team">
                Кто делает
                <br />
                <span className="pb-muted">ваше покрытие.</span>
              </h2>
            </div>
          </div>
          <TeamRibbon members={team} />
        </div>
      </section>

      <section className="pb-sec" aria-labelledby="pb-reviews">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Отзывы</p>
              <h2 className="pb-h2" id="pb-reviews">
                Что говорят
                <br />
                <span className="pb-muted">наши клиенты.</span>
              </h2>
            </div>
          </div>
          <ReviewsMarquee reviews={testimonials} />
        </div>
      </section>

      {/* 11b. Guide: links to the key long reads (internal linking for the head term) */}
      <section className="pb-sec" aria-labelledby="pb-guide">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Гид по печатному бетону</p>
              <h2 className="pb-h2" id="pb-guide">
                Прежде чем заказать —
                <br />
                <span className="pb-muted">ответы укладчиков.</span>
              </h2>
            </div>
            <p className="pb-lead">
              Цены, технология, уход и честные сравнения. <Link href="/blog">Все статьи</Link> · <Link href="/faq">вопросы и ответы</Link>.
            </p>
          </div>
          <div className="pb-blog-grid">
            {guideSlugs
              .map((slug) => blogPosts.find((p) => p.slug === slug))
              .filter((p) => p !== undefined)
              .map((p) => (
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
        </div>
      </section>

      {/* 12. FAQ */}
      <section className="pb-sec pb-sec--surface" aria-labelledby="pb-faq">
        <div className="pb-shell pb-faq-split">
          <div className="pb-faq-split__aside">
            <p className="pb-kicker">Вопросы и ответы</p>
            <h2 className="pb-h2" id="pb-faq" style={{ fontSize: "clamp(30px,3.6vw,50px)" }}>
              Частые вопросы
              <br />
              <span className="pb-muted">до начала работ.</span>
            </h2>
            <p style={{ marginTop: 22 }}>
              <Link className="pb-link" href="/faq">
                Все вопросы и ответы <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
            </p>
          </div>
          <FaqAccordion items={faq} />
        </div>
      </section>

      {/* 13. Conversion: contacts + form */}
      <section className="pb-sec" id="pb-main-request" style={{ scrollMarginTop: 92 }} aria-labelledby="pb-cta">
        <div className="pb-shell pb-cta">
          <div className="pb-cta__info">
            <p className="pb-kicker">Следующий шаг</p>
            <h2 className="pb-h2" id="pb-cta" style={{ fontSize: "clamp(30px,3.6vw,50px)" }}>
              Получить консультацию
              <br />
              <span className="pb-accent">и расчёт проекта.</span>
            </h2>
            <p className="pb-lead">Расскажите об участке, пришлите фотографии и примерную площадь. Поможем выбрать фактуру и определить состав работ.</p>

            <ContactChannels />
          </div>
          <div className="pb-formcard">
            <h3>Оставить заявку</h3>
            <p>Укажите, как с вами связаться, — перезвоним или напишем и обсудим решение.</p>
            <LeadForm embedded />
          </div>
        </div>
      </section>
    </>
  );
}
