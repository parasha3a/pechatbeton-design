"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IMAGE_HEIGHT, IMAGE_WIDTH, textureCategories, textures, type Texture, type TextureCategory } from "@/lib/content/textures";
import { colors, type ColorOption } from "@/lib/content/colors";

export function CatalogExplorer() {
  const [selectedTexture, setSelectedTexture] = useState<Texture | null>(null);
  const [selectedColor, setSelectedColor] = useState<ColorOption | null>(null);
  const [lightbox, setLightbox] = useState<Texture | null>(null);
  const [filter, setFilter] = useState<"all" | TextureCategory>("all");
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get("type");
    if (type && textureCategories.some((c) => c.key === type)) setFilter(type as TextureCategory);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  const visible = filter === "all" ? textures : textures.filter((t) => t.category === filter);
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openLightbox(t: Texture) {
    setLightbox(t);
    dialogRef.current?.showModal();
  }
  function closeLightbox() {
    dialogRef.current?.close();
    setLightbox(null);
  }

  const calcHref = (() => {
    const search = new URLSearchParams();
    if (selectedTexture) search.set("pattern", selectedTexture.slug);
    if (selectedColor) search.set("color", String(selectedColor.number));
    const qs = search.toString();
    return qs ? `/calculator?${qs}` : "/calculator";
  })();

  return (
    <div>
      <div className="pb-catalog-summary">
        <div>
          <span className="pb-catalog-summary__label">Ваш выбор</span>
          <p>
            <span data-pb-selection-form>{selectedTexture ? `Фактура — ${selectedTexture.name}` : "Фактура — выберите из каталога"}</span>
            {" · "}
            <span>{selectedColor ? `Цвет — № ${selectedColor.number} ${selectedColor.name}` : "Цвет — подберём вместе"}</span>
          </p>
        </div>
        <Link className="pb-btn" href={calcHref}>
          Перейти к расчёту <span className="pb-arrow" aria-hidden="true">↗</span>
        </Link>
      </div>

      <section className="pb-catalog-section" id="textures" aria-labelledby="textures-title">
        <div className="pb-head">
          <div>
            <p className="pb-kicker">Фактуры</p>
            <h2 className="pb-h2" id="textures-title">
              {textures.length} форм печатного бетона.
            </h2>
          </div>
          <p className="pb-lead">Изображения — визуализации форм штампов. Финальный рельеф и оттенок согласовываем по физическим образцам на объекте.</p>
        </div>
        <div className="pb-filter-bar">
          <div className="pb-filters" role="group" aria-label="Фильтр по типу формы">
            <button type="button" className="pb-filter" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
              Все формы
            </button>
            {textureCategories.map((c) => (
              <button key={c.key} type="button" className="pb-filter" aria-pressed={filter === c.key} onClick={() => setFilter(c.key)}>
                {c.label}
              </button>
            ))}
          </div>
          <span className="pb-filter-count" aria-live="polite">
            Показано: {visible.length}
          </span>
        </div>
        <div className="pb-catalog-grid pb-catalog-real">
          {visible.map((t, i) => (
            <article className="pb-material" data-pb-form-card key={t.slug} data-pb-category={t.slug}>
              <button
                type="button"
                className="pb-material__image pb-catalog-image pb-image-ready"
                onClick={() => openLightbox(t)}
                aria-label={`Посмотреть фактуру: ${t.name}`}
              >
                <span className="pb-catalog-crop pb-catalog-crop--single">
                  <Image src={t.image} alt={`Визуализация печатного бетона «${t.name}»`} fill sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 305px" style={{ objectFit: "cover" }} />
                </span>
                <span className="pb-material__number">{String(i + 1).padStart(2, "0")}</span>
                <span className="pb-material__zoom" aria-hidden="true">↗</span>
              </button>
              <div className="pb-material__meta">
                <h3>
                  <Link href={`/catalog/${t.slug}`}>{t.name}</Link>
                </h3>
                <span className="pb-catalog-number">{t.upchargeConfirmed ? (t.upcharge ? `+${t.upcharge} ₽/м²` : "без наценки") : "по замеру"}</span>
              </div>
              <p>{t.description}</p>
              <div className="pb-material__bottom">
                <button
                  type="button"
                  className="pb-choose-form"
                  aria-pressed={selectedTexture?.slug === t.slug}
                  onClick={() => setSelectedTexture(t)}
                >
                  {selectedTexture?.slug === t.slug ? "Фактура выбрана ✓" : "Выбрать фактуру"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="pb-section pb-color-section" id="colors" aria-labelledby="colors-title">
        <div className="pb-head">
          <div>
            <p className="pb-kicker">Палитра</p>
            <h2 className="pb-h2" id="colors-title">
              24 оттенка закрепителя.
            </h2>
          </div>
        </div>
        <p className="pb-catalog-note">Цвет на экране зависит от устройства и освещения — финальный оттенок согласовываем по образцу.</p>
        <div className="pb-color-grid" data-pb-palette role="group" aria-label="Выбор цвета">
          {colors.map((c) => (
            <button
              key={c.number}
              type="button"
              className="pb-color"
              aria-pressed={selectedColor?.number === c.number}
              onClick={() => setSelectedColor(c)}
            >
              <span className="pb-color-swatch" style={{ ["--pb-swatch" as string]: c.hex }}>
                <span className="pb-color-check" aria-hidden="true">✓</span>
              </span>
              <span className="pb-color-meta">
                {c.name}
                <span className="pb-color-code">№ {c.number}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="pb-color-selection">
          <div>
            <p role="status">{selectedColor ? `Выбран цвет № ${selectedColor.number} — ${selectedColor.name}` : "Цвет пока не выбран"}</p>
            <p className="pb-small">Финальный оттенок закрепителя согласовываем по физическому образцу на объекте.</p>
          </div>
          <Link className="pb-btn pb-btn--outline" href={calcHref}>
            Перейти к расчёту <span className="pb-arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <dialog className="pb-dialog" ref={dialogRef} aria-labelledby="pb-dialog-title" onClose={() => setLightbox(null)}>
        <button type="button" className="pb-dialog__close" aria-label="Закрыть изображение" onClick={closeLightbox}>
          ×
        </button>
        {lightbox ? (
          <>
            <div className="pb-dialog-catalog-media">
              <span className="pb-catalog-crop">
                <Image src={lightbox.image} alt={lightbox.name} width={IMAGE_WIDTH} height={IMAGE_HEIGHT} style={{ width: "100%", height: "auto" }} />
              </span>
            </div>
            <div className="pb-dialog__body">
              <div>
                <h2 id="pb-dialog-title">{lightbox.name}</h2>
                <p>{lightbox.description}</p>
              </div>
              <Link
                className="pb-btn"
                href={`/calculator?pattern=${lightbox.slug}`}
                onClick={() => setSelectedTexture(lightbox)}
              >
                Выбрать эту фактуру <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
