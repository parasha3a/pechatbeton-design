import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { allFaq, faqGroups } from "@/lib/content/faq";
import { absoluteUrl, jsonLdScript, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Вопросы и ответы о печатном бетоне: цены, сроки, уход",
  description:
    "Короткие ответы на частые вопросы о печатном бетоне: что это, сколько стоит м², сколько служит, выдержит ли машину, можно ли зимой, как ухаживать, трескается ли.",
  path: "/faq",
});

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": absoluteUrl("/faq#faq"),
    inLanguage: "ru-RU",
    mainEntity: allFaq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Вопросы и ответы", path: "/faq" }]} />
          <p className="pb-kicker">{allFaq.length} вопросов</p>
          <h1 className="pb-h1">
            Вопросы и ответы
            <br />
            <span className="pb-accent">о печатном бетоне.</span>
          </h1>
          <p className="pb-lead" style={{ maxWidth: 760 }}>
            Короткие ответы на то, что чаще всего спрашивают перед заказом. Подробности — по ссылкам на статьи блога.
          </p>
          <nav className="pb-blog-cats" aria-label="Темы вопросов">
            {faqGroups.map((g) => (
              <a key={g.key} href={`#${g.key}`} className="pb-filter">
                {g.title} <span className="pb-filter-count">{g.items.length}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {faqGroups.map((g) => (
        <section key={g.key} id={g.key} className="pb-blog-group">
          <div className="pb-shell pb-faq-page">
            <h2 className="pb-blog-group__title">{g.title}</h2>
            <div className="pb-faq">
              {g.items.map((item) => (
                <details key={item.q}>
                  <summary>
                    <h3>{item.q}</h3>
                  </summary>
                  <p>
                    {item.a}
                    {item.more ? (
                      <>
                        {" "}
                        <Link href={item.more.href}>{item.more.label} →</Link>
                      </>
                    ) : null}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="pb-section">
        <div className="pb-shell">
          <h2 className="pb-h2">Не нашли ответ?</h2>
          <p className="pb-lead" style={{ maxWidth: 640, marginTop: 16 }}>
            Спросите мастера — ответим по телефону, в WhatsApp или Telegram. Замер в Москве и Московской области бесплатный.
          </p>
          <div className="pb-actions">
            <Link className="pb-btn" href="/contacts">
              Задать вопрос <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="pb-btn pb-btn--outline" href="/blog">
              Читать блог
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
