import { basePrepTiers, type BasePrepKey } from "@/lib/content/pricing";
import { textures } from "@/lib/content/textures";

export type CalculatorValues = {
  area: number;
  prep: BasePrepKey;
  textureSlug: string;
};

export type CalculatorResult = {
  area: number;
  unit: number;
  total: number;
  textureName: string;
  prepLabel: string;
};

export function estimate(values: CalculatorValues): CalculatorResult {
  const { area, prep, textureSlug } = values;
  if (!Number.isFinite(area) || area < 1 || area > 10000) {
    throw new Error("Укажите площадь от 1 до 10 000 м².");
  }
  const tier = basePrepTiers.find((t) => t.key === prep);
  if (!tier) throw new Error("Выберите тип подготовки основания.");
  const texture = textures.find((t) => t.slug === textureSlug);
  if (!texture) throw new Error("Выберите фактуру покрытия.");
  const unit = tier.pricePerM2 + texture.upcharge;
  return {
    area,
    unit,
    total: Math.round(area * unit),
    textureName: texture.name,
    prepLabel: tier.label,
  };
}

export const money = (n: number) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(Math.round(n)) + " ₽";

export const number = (n: number) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 }).format(n);
