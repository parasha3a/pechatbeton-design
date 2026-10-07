"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export type HeroSlide = { src: string; alt: string; caption: string };

const AUTOPLAY_MS = 7000;

// Crossfading background slider. Timing is driven by the CSS progress animation on the active dot
// (animationend → next slide), so hover/focus pause and reduced-motion handling are pure CSS.
export function HeroSlider({ slides }: { slides: readonly HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const go = useCallback(
    (i: number) => {
      const next = (i + slides.length) % slides.length;
      indexRef.current = next;
      setIndex(next);
    },
    [slides.length]
  );

  // Swipe (touch) and drag (mouse) anywhere on the hero, not only on the background layer.
  useEffect(() => {
    const hero = root.current?.closest<HTMLElement>(".pb-hero");
    if (!hero) return;
    let start: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button,input,textarea,select")) return;
      start = { x: e.clientX, y: e.clientY };
    };
    const up = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      go(indexRef.current + (dx < 0 ? 1 : -1));
    };
    const cancel = () => (start = null);
    hero.addEventListener("pointerdown", down);
    hero.addEventListener("pointerup", up);
    hero.addEventListener("pointercancel", cancel);
    return () => {
      hero.removeEventListener("pointerdown", down);
      hero.removeEventListener("pointerup", up);
      hero.removeEventListener("pointercancel", cancel);
    };
  }, [go]);

  return (
    <div className="pb-slider" ref={root}>
      {slides.map((s, i) => (
        <div key={s.src} className={`pb-slider__slide${i === index ? " is-active" : ""}`} aria-hidden={i !== index}>
          {(i === 0 || i === index) && (
            <Image src={s.src} alt={s.alt} fill sizes="100vw" preload={i === 0} loading={i === 0 ? undefined : "eager"} fetchPriority={i === 0 ? "high" : "low"} style={{ objectFit: "cover" }} />
          )}
        </div>
      ))}

      <div className="pb-slider__controls" role="group" aria-label="Визуальные концепции покрытия">
        <span className="pb-small" style={{ marginRight: 16 }}>Визуальная концепция</span>
        <div className="pb-slider__dots">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              className={`pb-slider__dot${i === index ? " is-active" : ""}`}
              aria-label={`Слайд ${i + 1}: ${s.caption}`}
              aria-current={i === index}
              onClick={() => go(i)}
            >
              {i === index ? (
                <i
                  key={`${index}`}
                  style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                  onAnimationEnd={() => go(index + 1)}
                />
              ) : (
                <i />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
