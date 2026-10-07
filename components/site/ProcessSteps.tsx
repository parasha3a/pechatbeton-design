"use client";

import { useEffect, useRef, useState } from "react";

type Step = { n: string; title: string; text: string; tag?: string };

// Steps light up one after another when the block scrolls into view; connectors fill in between them.
export function ProcessSteps({ steps }: { steps: readonly Step[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReached(steps.length);
      return;
    }
    let timer: number | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        let i = 0;
        const tick = () => {
          setReached(i);
          i += 1;
          if (i < steps.length) timer = window.setTimeout(tick, 650);
        };
        tick();
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [steps.length]);

  return (
    <ol className="pb-proc" ref={ref}>
      {steps.map((st, i) => {
        const on = reached >= i;
        const done = reached > i;
        return (
          <li key={st.n} className={`pb-proc__step${on ? " is-on" : ""}${done ? " is-done" : ""}`} style={{ ["--i" as string]: i }}>
            <span className="pb-proc__n">
              <b>{st.n}</b>
            </span>
            <div className="pb-proc__card">
              <h3>{st.title}</h3>
              <p>{st.text}</p>
              {st.tag ? <span className="pb-proc__tag">{st.tag}</span> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
