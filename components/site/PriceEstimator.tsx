"use client";

import Link from "next/link";
import { useId, useState } from "react";

type Tier = { key: string; label: string; pricePerM2: number };
type Kind = { key: string; label: string; upcharge: number; slug: string };

const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(Math.round(n));

// Quick "what will it cost" widget; hands the choice over to the full calculator via URL params.
export function PriceEstimator({ tiers, kinds }: { tiers: readonly Tier[]; kinds: readonly Kind[] }) {
  const id = useId();
  const [area, setArea] = useState(50);
  const [tier, setTier] = useState(tiers[0]!.key);
  const [kind, setKind] = useState(kinds[0]!.key);

  const t = tiers.find((x) => x.key === tier) ?? tiers[0]!;
  const k = kinds.find((x) => x.key === kind) ?? kinds[0]!;
  const unit = t.pricePerM2 + k.upcharge;
  const total = unit * area;
  const calcHref = `/calculator?area=${area}&prep=${t.key}&pattern=${k.slug}`;

  return (
    <div className="pb-est">
      <div className="pb-est__controls">
        <div className="pb-field">
          <div className="pb-area-line">
            <label htmlFor={`${id}-area`}>Площадь, м²</label>
            <input
              id={`${id}-area`}
              type="number"
              min={1}
              max={10000}
              inputMode="decimal"
              value={area}
              onChange={(e) => setArea(Math.min(10000, Math.max(1, Number(e.target.value) || 1)))}
            />
          </div>
          <input type="range" min={5} max={500} step={5} value={Math.min(500, Math.max(5, area))} onChange={(e) => setArea(Number(e.target.value))} aria-label="Площадь, м²" />
          <div className="pb-range-labels">
            <span>5 м²</span>
            <span>250 м²</span>
            <span>500 м²</span>
          </div>
        </div>

        <fieldset className="pb-chips">
          <legend>Подготовка основания</legend>
          {tiers.map((x) => (
            <label key={x.key} className={tier === x.key ? "is-active" : undefined}>
              <input type="radio" name={`${id}-tier`} checked={tier === x.key} onChange={() => setTier(x.key)} />
              {x.label.replace(" подготовка", "")}
            </label>
          ))}
        </fieldset>

        <fieldset className="pb-chips">
          <legend>Тип формы</legend>
          {kinds.map((x) => (
            <label key={x.key} className={kind === x.key ? "is-active" : undefined}>
              <input type="radio" name={`${id}-kind`} checked={kind === x.key} onChange={() => setKind(x.key)} />
              {x.label}
            </label>
          ))}
        </fieldset>
      </div>

      <aside className="pb-est__result" aria-live="polite">
        <small>Ориентировочный бюджет</small>
        <strong>от {fmt(total)} ₽</strong>
        <p>
          {fmt(unit)} ₽/м² × {fmt(area)} м²
        </p>
        <dl>
          <div>
            <dt>Подготовка</dt>
            <dd>{fmt(t.pricePerM2)} ₽/м²</dd>
          </div>
          <div>
            <dt>Наценка за форму</dt>
            <dd>{k.upcharge ? `+${fmt(k.upcharge)} ₽/м²` : "без доплаты"}</dd>
          </div>
        </dl>
        <Link className="pb-btn pb-btn--block" href={calcHref}>
          Уточнить в калькуляторе <span className="pb-arrow" aria-hidden="true">↗</span>
        </Link>
        <span className="pb-small">Итог фиксируем в смете в день замера.</span>
      </aside>
    </div>
  );
}
