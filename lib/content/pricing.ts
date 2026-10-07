// Published pricing tiers from the live calculator widget on pechatbeton.ru
// (fetched 2026-09-22). Texture upcharges live in textures.ts.
export const basePrepTiers = [
  { key: "ready", label: "Стандартная подготовка", pricePerM2: 2500 },
  { key: "prep", label: "Усиленная подготовка", pricePerM2: 3000 },
  { key: "hard", label: "Премиум подготовка", pricePerM2: 3500 },
] as const;

export type BasePrepKey = (typeof basePrepTiers)[number]["key"];

export const objectTypes = [
  { key: "yard", label: "Двор / дорожки" },
  { key: "parking", label: "Парковка / заезд" },
  { key: "terrace", label: "Терраса / входная группа" },
  { key: "commercial", label: "Коммерческий объект" },
] as const;

export type ObjectTypeKey = (typeof objectTypes)[number]["key"];
