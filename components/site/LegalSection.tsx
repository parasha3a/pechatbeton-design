import type { ReactNode } from "react";

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pb-legal-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function LegalNotice({ children }: { children: ReactNode }) {
  return (
    <aside className="pb-legal-notice">
      <strong>Проект документа</strong>
      <p>{children}</p>
    </aside>
  );
}
