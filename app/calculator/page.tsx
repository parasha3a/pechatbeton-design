import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Calculator } from "@/components/calculator/Calculator";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";

export const metadata: Metadata = pageMetadata({
  title: "Калькулятор стоимости печатного бетона",
  description: "Рассчитайте предварительную стоимость покрытия печатным бетоном онлайн: площадь, фактура, подготовка основания и цвет. Базовый тариф от 2 500 ₽/м²; полная смета после замера.",
  path: "/calculator",
});

export default function CalculatorPage() {
  return (
    <>
      <div className="pb-shell" style={{ paddingTop: 30 }}>
        <Breadcrumbs items={[{ name: "Калькулятор", path: "/calculator" }]} />
      </div>
      <Calculator />
    </>
  );
}
