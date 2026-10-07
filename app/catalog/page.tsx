import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";

export const metadata: Metadata = pageMetadata({
  title: "Каталог фактур и цветов",
  description: "28 форм печатного бетона — камень, сланец, брусчатка, дерево, кладка, декор — и 24 оттенка цветного закрепителя. Выбирайте и переходите к расчёту стоимости.",
  path: "/catalog",
});

export default function CatalogPage() {
  return (
    <>
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Каталог", path: "/catalog" }]} />
          <p className="pb-kicker">Каталог</p>
          <h1 className="pb-h1">
            Фактуры и цвета
            <br />
            <span className="pb-accent">вашего покрытия.</span>
          </h1>
          <p className="pb-lead">Выберите фактуру и оттенок — или закажите подбор на объекте. Финальный рельеф согласовываем по образцам.</p>
        </div>
      </section>
      <div className="pb-shell">
        <CatalogExplorer />
      </div>
    </>
  );
}
