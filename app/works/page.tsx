import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { WorksGrid } from "@/components/catalog/WorksGrid";

export const metadata: Metadata = pageMetadata({
  title: "Печатный бетон: фото выполненных работ",
  description: "Реализованные объекты: дворы, террасы, парковки, дорожки и коммерческие пространства с покрытием из печатного бетона.",
  path: "/works",
});

export default function WorksPage() {
  return (
    <>
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Наши работы", path: "/works" }]} />
          <p className="pb-kicker">Наши работы</p>
          <h1 className="pb-h1">
            Пространства, в которые
            <br /><span className="pb-accent">«хочется возвращаться».</span>
          </h1>
          <p className="pb-lead" style={{ maxWidth: 640 }}>
            Реальные фотографии выполненных объектов: дворы, террасы, парковки, дорожки и коммерческие зоны. Наши работы — во многих коттеджных посёлках Подмосковья.
          </p>
        </div>
      </section>
      <section className="pb-sec" style={{ paddingTop: 0, borderTop: 0 }}>
        <div className="pb-shell">
          <WorksGrid />
        </div>
      </section>
      <section className="pb-sec">
        <div className="pb-shell">
          <div className="pb-svc__cta">
            <div>
              <h2 className="pb-h2" style={{ fontSize: "clamp(26px,3vw,40px)" }}>
                Хотите такой же результат?
              </h2>
              <p className="pb-lead" style={{ marginTop: 14 }}>
                Прикиньте бюджет в калькуляторе или посмотрите цены. Выезд мастера и замер бесплатные.
              </p>
            </div>
            <div className="pb-actions" style={{ margin: 0 }}>
              <Link className="pb-btn" href="/calculator">
                Рассчитать проект <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link className="pb-btn pb-btn--outline" href="/prices">
                Цены <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
