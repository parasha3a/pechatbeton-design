"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { portfolio } from "@/lib/content/portfolio";

const filters = [
  { key: "all", label: "Все объекты" },
  { key: "yard", label: "Двор" },
  { key: "terrace", label: "Терраса" },
  { key: "parking", label: "Парковка" },
  { key: "path", label: "Дорожки" },
  { key: "commercial", label: "Коммерческие" },
] as const;

type FilterKey = (typeof filters)[number]["key"];

export function WorksGrid() {
  const [active, setActive] = useState<FilterKey>("all");
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);

  const visible = useMemo(() => (active === "all" ? portfolio : portfolio.filter((p) => p.category === active)), [active]);
  const counts = useMemo(
    () => Object.fromEntries(filters.map((f) => [f.key, f.key === "all" ? portfolio.length : portfolio.filter((p) => p.category === f.key).length])),
    []
  );
  const shown = filters.filter((f) => f.key === "all" || (counts[f.key] ?? 0) > 0);

  const current = open !== null ? visible[open] : undefined;
  const step = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + visible.length) % visible.length)),
    [visible.length]
  );

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  return (
    <div data-pb-filter-scope>
      <div className="pb-works__bar">
        <div className="pb-works__chips" role="group" aria-label="Фильтр по типу объекта">
          {shown.map((f) => (
            <button key={f.key} type="button" aria-pressed={active === f.key} onClick={() => setActive(f.key)}>
              {f.label}
              <span>{counts[f.key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pb-works__grid" key={active}>
        {visible.map((item, i) => (
          <button
            type="button"
            className="pb-works__item"
            key={item.slug}
            style={{ ["--i" as string]: i }}
            onClick={() => setOpen(i)}
            aria-label={`Открыть фото: ${item.title}`}
          >
            <Image src={item.image} alt={item.title} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" />
            <span className="pb-works__tag">{item.categoryLabel}</span>
            <span className="pb-works__cap">
              <strong>{item.title}</strong>
              <em>{item.description}</em>
            </span>
            <span className="pb-works__zoom" aria-hidden="true" />
          </button>
        ))}
      </div>

      <dialog
        className="pb-viewer"
        ref={dialog}
        aria-label={current?.title ?? "Просмотр фото"}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null);
        }}
        onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          const s = touch.current;
          touch.current = null;
          const x = e.changedTouches[0]?.clientX;
          if (s == null || x == null || Math.abs(x - s) < 50) return;
          step(x < s ? 1 : -1);
        }}
      >
        {current ? (
          <div className="pb-viewer__box">
            <div className="pb-viewer__img">
              <Image key={current.slug} src={current.image} alt={current.title} fill sizes="100vw" style={{ objectFit: "contain" }} priority />
            </div>
            <div className="pb-viewer__bar">
              <div>
                <span className="pb-viewer__count">
                  {String((open ?? 0) + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")} · {current.categoryLabel}
                </span>
                <strong>{current.title}</strong>
                <p>{current.description}</p>
              </div>
              <Link className="pb-btn" href={`/calculator?object=${current.category}`}>
                Рассчитать похожее решение <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
            <button type="button" className="pb-viewer__nav pb-viewer__nav--prev" onClick={() => step(-1)} aria-label="Предыдущее фото">←</button>
            <button type="button" className="pb-viewer__nav pb-viewer__nav--next" onClick={() => step(1)} aria-label="Следующее фото">→</button>
            <button type="button" className="pb-viewer__close" onClick={() => setOpen(null)} aria-label="Закрыть">×</button>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
