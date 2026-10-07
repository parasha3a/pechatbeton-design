// Real project photography, downloaded from the live site's media library
// (pechatbeton.ru, uploads/2025/07, fetched 2026-09-22). Captions describe only what is
// visible in each photo — the WordPress media library carries no per-photo metadata to
// migrate, so nothing about location or client is invented.
export type PortfolioItem = {
  slug: string;
  image: string;
  title: string;
  category: "yard" | "parking" | "terrace" | "path" | "commercial";
  categoryLabel: string;
  description: string;
};

export const portfolio: PortfolioItem[] = [
  {
    slug: "garage-floor",
    image: "/images/portfolio/2025-07-1.webp",
    title: "Пол гаража с дренажным лотком",
    category: "parking",
    categoryLabel: "Парковка",
    description: "Тайловая раскладка со сложным примыканием к водоотводному лотку.",
  },
  {
    slug: "poolside-deck",
    image: "/images/portfolio/2025-07-2.webp",
    title: "Терраса у бассейна",
    category: "terrace",
    categoryLabel: "Терраса",
    description: "Сланцевая фактура вокруг каркасного бассейна, устойчивая к влаге.",
  },
  {
    slug: "wood-plank-terrace",
    image: "/images/portfolio/2025-07-4.webp",
    title: "Терраса под палубную доску",
    category: "terrace",
    categoryLabel: "Терраса",
    description: "Печатный бетон с фактурой дерева у частного дома.",
  },
  {
    slug: "garden-path-pool",
    image: "/images/portfolio/2025-07-5.webp",
    title: "Садовая дорожка к зоне отдыха",
    category: "path",
    categoryLabel: "Дорожки",
    description: "Извилистая дорожка через участок с зелёными насаждениями.",
  },
  {
    slug: "house-perimeter-path",
    image: "/images/portfolio/2025-07-7.webp",
    title: "Отмостка вдоль дома",
    category: "path",
    categoryLabel: "Дорожки",
    description: "Каменная фактура вдоль фасада, подчёркивающая архитектуру дома.",
  },
  {
    slug: "flagstone-patio",
    image: "/images/portfolio/2025-07-8.webp",
    title: "Патио у входной группы",
    category: "yard",
    categoryLabel: "Двор",
    description: "Фактура дикого камня и клумба-каскад у кирпичного дома.",
  },
  {
    slug: "medallion-patio-brick-border",
    image: "/images/portfolio/2025-07-17.webp",
    title: "Патио с кирпичным кантом",
    category: "yard",
    categoryLabel: "Двор",
    description: "Комбинация фактур: геометрический рисунок покрытия и кирпичная окантовка.",
  },
  {
    slug: "courtyard-walkway",
    image: "/images/portfolio/2025-07-12.webp",
    title: "Дорожка вдоль здания",
    category: "commercial",
    categoryLabel: "Коммерческий объект",
    description: "Каменная фактура вдоль фасада многоквартирного дома.",
  },
  {
    slug: "colonnade-terrace",
    image: "/images/portfolio/2025-07-16.webp",
    title: "Терраса под колоннадой",
    category: "commercial",
    categoryLabel: "Коммерческий объект",
    description: "Крупноформатная фактура для затенённой входной зоны.",
  },
  {
    slug: "flower-bed-path",
    image: "/images/portfolio/2025-07-20.webp",
    title: "Дорожка среди клумб",
    category: "path",
    categoryLabel: "Дорожки",
    description: "Мощение мелким форматом, повторяющее изгиб цветника.",
  },
];
