"use client";

import { useEffect, useRef, useState, type ReactNode, type ElementType } from "react";

export function Reveal({
  children,
  as: Tag = "div",
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    if (el.getBoundingClientRect().top > window.innerHeight) {
      setPending(true);
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setPending(false);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -20px 0px" }
      );
      observer.observe(el);
      const timeout = window.setTimeout(() => setPending(false), 15000);
      return () => {
        observer.disconnect();
        window.clearTimeout(timeout);
      };
    }
  }, []);

  return (
    <Tag ref={ref} className={`pb-reveal${pending ? " pb-reveal--pending" : ""} ${className}`.trim()}>
      {children}
    </Tag>
  );
}
