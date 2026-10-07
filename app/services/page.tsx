import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Reveal } from "@/components/site/Reveal";
import { PhoneIcon } from "@/components/site/Icons";
import { company } from "@/lib/content/company";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Укладка печатного бетона и облицовка фасадов",
  description:
    "Укладка печатного бетона в Москве и МО. Дорожки со всеми материалами от 6 570 ₽/м², облицовка фасадов от 5 000 ₽/м². Бесплатный замер и смета по объекту.",
  path: "/services",
});

type Service = {
  id: string;
  title: string;
  text: string;
  tag: string;
  image: string;
  imageAlt: string;
  position?: string;
  points: string[];
  price?: string;
  href: string;
  cta: string;
};

// Facts and prices come from pechatbeton.ru; photos are real objects (the facade photo is cropped to hide a legacy watermark).
const services: Service[] = [
  {
    id: "printed-concrete",
    title: "Печатный бетон",
    text: "Декоративное покрытие под камень, плитку, дерево или кирпич. Уникальное покрытие под ключ за 2–3 дня.",
    tag: "Основная услуга",
    image: "/images/portfolio/2025-07-4.webp",
    imageAlt: "Терраса из печатного бетона с фактурой дерева",
    points: ["Заливка, укладка и выравнивание", "Цветной закрепитель", "Печать пресс-формами", "Смывка и защитный лак"],
    price: "от 2 500 ₽/м²",
    href: "/prices",
    cta: "Цены и что входит",
  },
  {
    id: "paths",
    title: "Садовые дорожки и площадки",
    text: "Дорожки, патио, зоны барбекю и площадки для отдыха под ключ, с учётом всех материалов.",
    tag: "Под ключ",
    image: "/images/portfolio/2025-07-5.webp",
    imageAlt: "Садовая дорожка из печатного бетона",
    points: ["Подушка из песка и щебня, опалубка, гидроизоляция", "Бетон М-350 (B25) с фиброй, слой 100 мм", "Цветное покрытие и печать рисунка", "Отмывка, защита и усадочные швы"],
    price: "от 6 570 ₽/м² под ключ",
    href: "/services/sadovye-dorozhki",
    cta: "Подробнее об услуге",
  },
  {
    id: "parking",
    title: "Парковки и заезды",
    text: "Площадки под легковой автомобиль на усиленном основании, с рисунком брусчатки или камня.",
    tag: "Под нагрузку",
    image: "/images/portfolio/2025-07-1.webp",
    imageAlt: "Пол гаража из печатного бетона с дренажным лотком",
    points: ["Усиленная подушка и армирование", "Уклоны и лотки у ворот", "Брусчатка или крупный камень", "Швы по расчётной сетке"],
    price: "от 2 500 ₽/м² + конструкция по смете",
    href: "/services/parkovki-i-zaezdy",
    cta: "Подробнее об услуге",
  },
  {
    id: "otmostka",
    title: "Отмостка",
    text: "Декоративная отмостка вокруг дома: отводит воду от фундамента и связывает фасад с дорожками.",
    tag: "Вокруг дома",
    image: "/images/portfolio/2025-07-7.webp",
    imageAlt: "Отмостка из печатного бетона вдоль дома",
    points: ["Уклон от стены", "Демпферный шов у цоколя", "Утепление — по проекту", "Рисунок в гамме дорожек"],
    price: "от 2 500 ₽/м²",
    href: "/services/otmostka",
    cta: "Подробнее об услуге",
  },
  {
    id: "pool",
    title: "Бассейн, терраса, патио",
    text: "Нескользкое покрытие у воды и ровные площадки под мебель: сланец, камень, доска.",
    tag: "Под ключ",
    image: "/images/portfolio/2025-07-2.webp",
    imageAlt: "Терраса из печатного бетона вокруг бассейна",
    points: ["Противоскользящий лак", "Уклон от чаши", "Шов по краю бассейна", "Светлые тона против нагрева"],
    price: "от 6 570 ₽/м² под ключ",
    href: "/services/zona-u-bassejna-i-terrasy",
    cta: "Подробнее об услуге",
  },
  {
    id: "facade",
    title: "Облицовка фасадов",
    text: "Декоративная штукатурка слоем 8–30 мм с печатным рисунком и защитным финишным покрытием.",
    tag: "Под ключ",
    image: "/images/services/facade-crop.webp",
    imageAlt: "Фасад, облицованный печатным бетоном",
    points: ["Очистка, выравнивание, грунтовка и сетка", "Штукатурка 8–30 мм", "Цвет и печать рисунка", "Лак или акриловая пропитка"],
    price: "от 5 000 ₽/м² под ключ",
    href: "/services/oblitsovka-fasadov",
    cta: "Подробнее об услуге",
  },
  {
    id: "landscape",
    title: "Ландшафтный дизайн",
    text: "Комплексное благоустройство участка вокруг покрытия из печатного бетона.",
    tag: "Дополнительно",
    image: "/images/site/hero-4.webp",
    imageAlt: "Садовая дорожка и патио в ландшафтном дизайне участка",
    points: ["Проектирование и визуализация", "Подбор и посадка растений", "Системы автополива", "Декоративное освещение"],
    href: "/contacts",
    cta: "Обсудить проект",
  },
  {
    id: "heated-tile",
    title: "Тёплые уличные плиты",
    text: "Система обогрева для открытых пространств — без наледи и скольжения зимой.",
    tag: "Дополнительно",
    image: "/images/services/heated-tile.jpg",
    imageAlt: "Площадка перед гаражом с покрытием из печатного бетона",
    points: ["Обогрев открытых площадок", "Без наледи зимой", "Подбор под объект"],
    href: "/contacts",
    cta: "Узнать стоимость",
  },
];

export default function ServicesPage() {
  return (
    <>
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Услуги", path: "/services" }]} />
          <p className="pb-kicker">Услуги</p>
          <h1 className="pb-h1" style={{ fontSize: "clamp(36px,5vw,72px)" }}>
            Что мы делаем
            <br />
            <span className="pb-accent">под ключ.</span>
          </h1>
          <p className="pb-lead" style={{ maxWidth: 680 }}>
            Специализируемся на декоративном бетоне по Москве и МО, России и СНГ: от замера и дизайн-проекта до защитного покрытия. Цена печатного бетона — от
            2 500 ₽/м², точную стоимость фиксируем в смете в день замера.
          </p>
          <nav className="pb-svc__jump" aria-label="Быстрый переход к услуге">
            {services.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="pb-sec" style={{ paddingTop: 64 }}>
        <div className="pb-shell pb-svc">
          {services.map((s, i) => (
            <Reveal as="article" className={`pb-svc__card${i === 0 ? " pb-svc__card--feature" : ""}`} key={s.id}>
              <div id={s.id} className="pb-svc__anchor" />
              <Link href={s.href} className="pb-svc__media" tabIndex={-1} aria-hidden="true">
                <Image src={s.image} alt={s.imageAlt} fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: "cover", objectPosition: s.position }} />
                <span className="pb-svc__tag">{s.tag}</span>
              </Link>
              <div className="pb-svc__body">
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                <ul>
                  {s.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div className="pb-svc__foot">
                  {s.price ? <span className="pb-svc__price">{s.price}</span> : <span />}
                  <Link className="pb-link" href={s.href}>
                    {s.cta} <span className="pb-arrow" aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="pb-sec">
        <div className="pb-shell">
          <div className="pb-svc__cta">
            <div>
              <h2 className="pb-h2" style={{ fontSize: "clamp(26px,3vw,40px)" }}>
                Не знаете, что выбрать?
              </h2>
              <p className="pb-lead" style={{ marginTop: 14 }}>
                Выезд мастера и замер бесплатные. Составим план и смету в день замера, цена фиксируется в договоре.
              </p>
            </div>
            <div className="pb-actions" style={{ margin: 0 }}>
              <Link className="pb-btn" href="/calculator">
                Рассчитать проект <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link className="pb-btn pb-btn--outline" href="/prices">
                Цены и что входит <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <a className="pb-hero__phone" href={`tel:${company.phoneHref}`} style={{ marginLeft: 6 }}>
                <PhoneIcon /> {company.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
