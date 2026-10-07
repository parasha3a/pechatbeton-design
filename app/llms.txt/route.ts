import { company, warrantyNote } from "@/lib/content/company";
import { textures } from "@/lib/content/textures";
import { colors } from "@/lib/content/colors";
import { basePrepTiers } from "@/lib/content/pricing";
import { servicePages } from "@/lib/content/services";
import { blogPosts } from "@/lib/content/blog";
import { allFaq } from "@/lib/content/faq";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

// Optional directory for systems that support llms.txt; not a Google ranking signal.
export function GET() {
  const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(n);
  const rows = [
    `# ${company.brandFull}`,
    "",
    "> Укладка печатного (штампованного) бетона под ключ: дорожки, площадки, парковки, отмостки, зоны у бассейна, облицовка фасадов. Москва, Московская область, регионы России и СНГ; условия выезда согласуются при расчёте проекта.",
    "",
    `Базовый тариф покрытия — от ${fmt(basePrepTiers[0].pricePerM2)} ₽/м²; это не полная смета дорожки со всеми материалами.`,
    ...servicePages.map((s) => `${s.name}: ${s.priceNote}.`),
    "Окончательная цена фиксируется в смете после замера.",
    warrantyNote.replace(/^\* /, ""),
    `Каталог: ${textures.length} фактур и ${colors.length} оттенка. Изображения фактур являются визуализациями, а не фотографиями выполненных объектов.`,
    "",
    `Контакты: ${company.phone}, ${company.email}. Адрес: ${company.address}.`,
    "",
    "## Основные страницы",
    ...[["/", "Главная"], ["/prices", "Цены и состав работ"], ["/services", "Услуги"], ["/catalog", "Фактуры и цвета"], ["/works", "Фотографии выполненных работ"], ["/calculator", "Предварительный расчёт"], ["/faq", "Вопросы и ответы"], ["/blog", "Блог"], ["/about", "О компании"], ["/contacts", "Контакты"]].map(([path, name]) => `- [${name}](${absoluteUrl(path!)}).`),
    "",
    "## Услуги",
    ...servicePages.map((s) => `- [${s.name}](${absoluteUrl(`/services/${s.slug}`)}).`),
    "",
    "## Статьи",
    ...blogPosts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.answer}`),
    "",
    "## Частые вопросы",
    ...allFaq.flatMap((f) => [`### ${f.q}`, f.a, ""]),
  ];
  return new Response(rows.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
