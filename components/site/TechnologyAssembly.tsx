"use client";

import { useEffect, useRef, useState } from "react";

const FRAME_COUNT = 61;
const frameSrc = (i: number) => `/images/site/assembly/f-${String(i + 1).padStart(3, "0")}.webp`;

const layers = [
  {
    title: "Геотекстиль и песчаная подготовка",
    text: "Разделяем слои и подготавливаем стабильную основу. Состав и толщину подготовки определяем с учётом грунта.",
  },
  {
    title: "Щебёночное основание",
    text: "Уплотнённый слой распределяет нагрузку. Заранее продумываем уклоны и отвод воды.",
  },
  {
    title: "Армирование",
    text: "Подбираем схему армирования под конструкцию покрытия. Она работает вместе с основанием, бетоном и правильно выполненными швами.",
  },
  {
    title: "Бетонная плита",
    text: "Несущий слой подбираем под нагрузку и условия объекта. Марку бетона, толщину и схему швов определяем после осмотра.",
  },
  {
    title: "Цветной закрепитель",
    text: "Формируем базовый оттенок поверхности. Декоративные материалы подбираем под выбранную фактуру и палитру объекта.",
  },
  {
    title: "Фактура и финишная защита",
    text: "Создаём рельеф штампами и наносим защитный состав. Он помогает защитить поверхность от влаги и загрязнений.",
  },
];

// Scroll progress at which each step becomes current (matched to the video timeline).
const stops = [0, 0.15, 0.33, 0.55, 0.72, 0.86];

function stepFor(progress: number) {
  let current = 0;
  stops.forEach((s, i) => {
    if (progress >= s) current = i;
  });
  return current;
}

export function TechnologyAssembly() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const [scrub, setScrub] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Scrub frames on all screen sizes unless the user requests reduced motion.
    // The sequence still loads lazily as the section approaches the viewport.
    const mq = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let stop: (() => void) | undefined;

    const start = () => {
    const images: HTMLImageElement[] = [];
    let loaded = 0;
    let lastFrame = -1;
    let raf = 0;
    let alive = true;

    const draw = (index: number) => {
      const img = images[index];
      if (!img || !img.complete || !img.naturalWidth) return false;
      if (canvas.width !== img.naturalWidth) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
      }
      ctx.drawImage(img, 0, 0);
      lastFrame = index;
      setReady(true);
      return true;
    };

    const compute = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const run = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / run));
      setProgress(p);
      setCurrent(stepFor(p));
      const index = Math.round(p * (FRAME_COUNT - 1));
      if (index !== lastFrame && !draw(index)) {
        // nearest already-loaded frame while the sequence is still downloading
        for (let d = 1; d < FRAME_COUNT; d++) {
          if (draw(index - d) || draw(index + d)) break;
        }
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };

    // The 5 MB frame sequence is fetched only when the section is about to scroll into view.
    let started = false;
    const startLoading = () => {
      if (started) return;
      started = true;
      for (let i = 0; i < FRAME_COUNT; i++) {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          loaded++;
          if (!alive) return;
          if (loaded === 1 || loaded === FRAME_COUNT) schedule();
        };
        img.src = frameSrc(i);
        images.push(img);
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startLoading();
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );
    observer.observe(section);

    setScrub(true);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      alive = false;
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
    };

    const apply = () => {
      stop?.();
      stop = undefined;
      if (mq.matches) {
        stop = start();
      } else {
        setScrub(false);
        setReady(false);
        setProgress(1);
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      stop?.();
    };
  }, []);

  const goTo = (step: number) => {
    const section = sectionRef.current;
    if (!section || !scrub) return;
    const run = section.offsetHeight - window.innerHeight;
    const target = (stops[step] ?? 0) + 0.02;
    window.scrollTo({ top: section.offsetTop + run * Math.min(1, target), behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      className={`pb-section pb-scrub${scrub ? " pb-scrub--active" : ""}${ready ? " pb-scrub--ready" : ""}`}
      id="pb-technology"
      aria-labelledby="pb-scrub-title"
    >
      <div className="pb-scrub__sticky">
        <div className="pb-shell">
          <div className="pb-scrub__head">
            <p className="pb-kicker">Наша технология</p>
            <h2 className="pb-h2" id="pb-scrub-title">
              От основания —<br />
              <span className="pb-muted">к готовому покрытию.</span>
            </h2>
          </div>
          <div className="pb-scrub__grid">
            <figure className="pb-scrub__visual">
              {/* Static final frame: SEO/no-JS/reduced-motion fallback, hidden once the canvas takes over. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="pb-scrub__poster"
                src={frameSrc(FRAME_COUNT - 1)}
                alt="Послойная укладка печатного бетона: песчаная подготовка, щебень, армирование, бетонная плита, цветной закрепитель и фактурная поверхность"
                width={960}
                height={960}
                loading="lazy"
                decoding="async"
              />
              <canvas ref={canvasRef} className="pb-scrub__canvas" aria-hidden="true" />
              <figcaption className="pb-scrub__caption">
                <span>
                  {String(current + 1).padStart(2, "0")} / 06 · {layers[current]?.title}
                </span>
                <span className="pb-scrub__bar" aria-hidden="true">
                  <i style={{ transform: `scaleX(${scrub ? progress : 1})` }} />
                </span>
              </figcaption>
            </figure>
            <ol className="pb-scrub__steps" aria-label="Последовательность устройства покрытия" style={{ ["--p" as string]: scrub ? progress : 1 }}>
              {layers.map((layer, i) => {
                const isCurrent = scrub && i === current;
                const reached = !scrub || i <= current;
                return (
                  <li
                    key={layer.title}
                    className={`pb-scrub__step${isCurrent ? " pb-scrub__step--current" : ""}${reached ? " pb-scrub__step--reached" : ""}`}
                    aria-current={scrub && isCurrent ? "step" : undefined}
                  >
                    <button type="button" onClick={() => goTo(i)} disabled={!scrub} tabIndex={scrub ? 0 : -1}>
                      <span className="pb-scrub__num" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="pb-scrub__body">
                        <h3>{layer.title}</h3>
                        <span className="pb-scrub__more">
                          <p>{layer.text}</p>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
