import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { Reveal } from "@/components/site/Reveal";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { StatsCounter } from "@/components/site/StatsCounter";
import { company, stats, warrantyNote } from "@/lib/content/company";
import { workflowSteps, advantages } from "@/lib/content/advantages";
import { homeFaq as faq } from "@/lib/content/faq";

export const metadata: Metadata = pageMetadata({
  title: "О компании и команде мастеров печатного бетона",
  description: "ПечатБетон — 10 лет на рынке декоративного бетона, 457+ выполненных проектов и 88 государственных объектов в Москве и области.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "О компании", path: "/about" }]} />
          <p className="pb-kicker">О компании</p>
          <h1 className="pb-h1">
            Создаём основу
            <br />
            красивого <span className="pb-accent">пространства.</span>
          </h1>
          <p className="pb-lead">ПечатБетон — декоративный печатный бетон под ключ для частных и коммерческих объектов. Работаем по Москве и МО, России и СНГ.</p>
        </div>
      </section>

      <div className="pb-shell">
        <figure className="pb-wide-photo">
          <Image
            src="/images/site/hero.webp"
            alt="Архитектурная концепция двора с декоративным бетоном"
            fill
            sizes="100vw"
            style={{ objectFit: "cover" }}
          />
          <figcaption>Материал, который объединяет дом и ландшафт · визуальная концепция</figcaption>
        </figure>
        <div className="pb-stats">
          {stats.map((s) => (
            <div className="pb-stat" key={s.label}>
              <strong>
                <StatsCounter value={s.value} />
                {s.suffix}
              </strong>
              <p>{s.label}</p>
            </div>
          ))}
        </div>
        <p className="pb-small" style={{ marginTop: 18 }}>{warrantyNote}</p>
      </div>

      <section className="pb-section">
        <div className="pb-shell pb-about-intro">
          <div>
            <p className="pb-kicker">ПечатБетон</p>
            <h2 className="pb-h2">
              Внимание к деталям.
              <br />
              <span className="pb-muted">На каждом метре.</span>
            </h2>
          </div>
          <div>
            <p className="pb-lead">Устраиваем покрытия для дворов, парковок, дорожек, террас, входных групп и коммерческих пространств.</p>
            <p className="pb-lead" style={{ marginTop: 20 }}>
              Начинаем с задачи объекта: как по нему будут ходить, где парковаться, куда должна уходить вода. Затем подбираем фактуру и оттенок,
              которые поддержат архитектуру.
            </p>
            <p className="pb-small" style={{ marginTop: 20 }}>
              Офис: {company.address}. Состав работ и стоимость закрепляем в договоре и смете.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-section pb-section--line">
        <div className="pb-shell pb-philosophy">
          <p className="pb-kicker">Почему нас выбирают</p>
          <Reveal>
            <h2 className="pb-h2">Специализируемся только на декоративном бетоне.</h2>
            <div className="pb-benefits">
              {advantages.map((a) => (
                <article className="pb-benefit" key={a.n}>
                  <span>{a.n}</span>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-section pb-section--line">
        <div className="pb-shell">
          <div className="pb-head">
            <div>
              <p className="pb-kicker">Этапы работы</p>
              <h2 className="pb-h2">
                Понятный путь.
                <br />
                <span className="pb-muted">Продуманный результат.</span>
              </h2>
            </div>
          </div>
          <div className="pb-stage-list">
            {workflowSteps.map((p) => (
              <Reveal as="article" className="pb-stage" key={p.n}>
                <b>{p.n}</b>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-section pb-section--line">
        <div className="pb-shell">
          <div className="pb-head">
            <div>
              <p className="pb-kicker">Вопросы и ответы</p>
              <h2 className="pb-h2">До начала работ.</h2>
            </div>
          </div>
          <FaqAccordion items={faq} />
        </div>
      </section>
    </>
  );
}
