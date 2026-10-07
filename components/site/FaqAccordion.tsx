"use client";

import { useEffect, useId, useRef, useState } from "react";

type Item = { q: string; a: string };

// Accessible accordion: answers stay in the DOM (crawlable) and animate open via grid rows.
export function FaqAccordion({ items }: { items: readonly Item[] }) {
  const uid = useId();
  const [open, setOpen] = useState<Set<number>>(new Set([0]));
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className={`pb-faqx${seen ? " pb-faqx--seen" : ""}`} ref={root}>
      <ul className="pb-faqx__list">
        {items.map((item, i) => {
          const isOpen = open.has(i);
          const panel = `${uid}-p${i}`;
          const btn = `${uid}-b${i}`;
          return (
            <li key={item.q} className={`pb-faqx__item${isOpen ? " is-open" : ""}`} style={{ ["--i" as string]: i }}>
              <h3>
                <button id={btn} type="button" aria-expanded={isOpen} aria-controls={panel} onClick={() => toggle(i)}>
                  <span className="pb-faqx__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pb-faqx__q">{item.q}</span>
                  <span className="pb-faqx__icon" aria-hidden="true" />
                </button>
              </h3>
              <div id={panel} role="region" aria-labelledby={btn} className="pb-faqx__panel">
                <div className="pb-faqx__inner">
                  <p>{item.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
