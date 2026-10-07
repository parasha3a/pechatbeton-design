"use client";

import { useEffect, useRef, useState } from "react";

export function StatsCounter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setDisplay(value);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const start = performance.now();
          const frame = (now: number) => {
            const t = Math.min(1, (now - start) / 850);
            setDisplay(Math.round(value * (1 - Math.pow(1 - t, 3))));
            if (t < 1) requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{display}</span>;
}
