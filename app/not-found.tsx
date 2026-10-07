import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Страница не найдена",
  description: "Страница не найдена. Перейдите к услугам, ценам или каталогу ПечатБетон.",
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="pb-page-intro">
      <div className="pb-shell">
        <p className="pb-kicker">404</p>
        <h1 className="pb-h1">
          Страница не найдена.
          <br />
          <span className="pb-accent">Возможно, она переехала.</span>
        </h1>
        <p className="pb-lead">Проверьте адрес или начните с главной страницы.</p>
        <div className="pb-actions">
          <Link className="pb-btn" href="/">
            На главную <span className="pb-arrow" aria-hidden="true">↗</span>
          </Link>
          <Link className="pb-link" href="/catalog">
            Каталог фактур <span className="pb-arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
