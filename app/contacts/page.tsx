import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ContactChannels } from "@/components/site/ContactChannels";
import { LeadForm } from "@/components/forms/LeadForm";
import { PinIcon } from "@/components/site/Icons";
import { company } from "@/lib/content/company";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Контакты и адрес в Москве",
  description: `Свяжитесь с нами: ${company.phone}, ${company.email}. Работаем по Москве и МО, России и СНГ, ${company.hours}.`,
  path: "/contacts",
});

const prep = [
  { n: "01", t: "Где и для чего", d: "Город, тип объекта, пешеходная или автомобильная нагрузка." },
  { n: "02", t: "Площадь и фотографии", d: "Примерный размер покрытия и текущее состояние участка." },
  { n: "03", t: "Ваши ориентиры", d: "Понравившиеся фактуры, цвета и желаемые сроки работ." },
];

export default function ContactsPage() {
  return (
    <>
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Контакты", path: "/contacts" }]} />
          <p className="pb-kicker">Контакты</p>
          <h1 className="pb-h1" style={{ fontSize: "clamp(36px,5vw,72px)" }}>
            Давайте создадим
            <br />
            <span className="pb-accent">ваше пространство.</span>
          </h1>
          <p className="pb-lead" style={{ maxWidth: 620 }}>
            Начнём с задачи, примерной площади и нескольких фотографий участка. Выберите удобный способ связи или оставьте заявку.
          </p>
        </div>
      </section>

      <section className="pb-sec" style={{ paddingTop: 56 }}>
        <div className="pb-shell pb-cta">
          <div className="pb-cta__info">
            <ContactChannels />
            <div className="pb-channel pb-channel--static pb-channel--address">
              <span className="pb-channel__icon">
                <PinIcon />
              </span>
              <span className="pb-channel__text">
                <small>Адрес</small>
                <strong>{company.address}</strong>
                <em>Работаем по Москве и МО, России и СНГ</em>
                <a className="pb-link" href={`https://yandex.ru/maps/?text=${encodeURIComponent(company.address)}`} target="_blank" rel="noopener noreferrer">
                  Построить маршрут <span className="pb-arrow" aria-hidden="true">↗</span>
                </a>
              </span>
            </div>
          </div>
          <div className="pb-formcard">
            <h2>Оставить заявку</h2>
            <p>Опишите задачу — свяжемся в ближайшее время.</p>
            <LeadForm embedded />
          </div>
        </div>
      </section>

      <section className="pb-sec" aria-labelledby="pb-prep">
        <div className="pb-shell">
          <div className="pb-sec__head">
            <div>
              <p className="pb-kicker">Как начать проект</p>
              <h2 className="pb-h2" id="pb-prep" style={{ fontSize: "clamp(28px,3.4vw,48px)" }}>
                Три вещи для первого разговора.
              </h2>
            </div>
            <p className="pb-lead">Если чего-то нет под рукой — не страшно, уточним при замере.</p>
          </div>
          <div className="pb-why">
            {prep.map((x) => (
              <article className="pb-why__item" key={x.n}>
                <span className="pb-why__n">{x.n}</span>
                <h3>{x.t}</h3>
                <p>{x.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
