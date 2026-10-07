import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { CookieSettingsButton } from "@/components/site/CookieConsent";
import { LegalNotice, LegalSection } from "@/components/site/LegalSection";
import { company } from "@/lib/content/company";
import { POLICY_VERSION } from "@/lib/consent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Политика использования файлов cookie",
  description: "Какие файлы cookie использует сайт pechatbeton.ru, зачем они нужны и как отказаться от аналитики.",
  path: "/cookies",
  noindex: true,
});

const rows = [
  ["pb_cookie_consent_v1", "Необходимый (localStorage)", "Хранит ваш выбор по cookie, дату и версию политики.", "Пока вы не очистите данные браузера"],
  ["pb_calc_transfer_v1", "Необходимый (sessionStorage)", "Временно переносит параметры расчёта из калькулятора в форму.", "До закрытия вкладки, не более 30 минут"],
  ["_ym_uid, _ym_d, _ym_isad, _ym_visorc", "Аналитический (Яндекс.Метрика)", "Статистика посещений, карта кликов, учёт целей (звонок, заявка).", "От сессии до 1 года — по правилам Яндекс.Метрики"],
];

export default function CookiesPage() {
  return (
    <>
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Политика cookie", path: "/cookies" }]} />
          <p className="pb-kicker">Cookie</p>
          <h1 className="pb-h1" style={{ fontSize: "clamp(34px,4.6vw,64px)" }}>
            Политика использования
            <br />
            <span className="pb-accent">файлов cookie.</span>
          </h1>
          <p className="pb-lead">Редакция {POLICY_VERSION}. Сайт {company.domain}.</p>
        </div>
      </section>
      <article className="pb-shell pb-legal-copy">
        <LegalNotice>
          Оператор до начала полноценной работы формы должен проверить и подтвердить эту редакцию (в том числе сроки хранения и перечень получателей).
        </LegalNotice>

        <LegalSection title="1. Что такое cookie">
          <p>
            Cookie — небольшие файлы, которые сайт сохраняет в браузере. Часть из них нужна для работы сайта, часть помогает понять, как посетители пользуются страницами.
            Некоторые идентификаторы аналитики могут относиться к персональным данным, поэтому мы включаем их только с вашего согласия.
          </p>
        </LegalSection>

        <LegalSection title="2. Какие cookie мы используем">
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 14, fontSize: 14 }}>
              <thead>
                <tr>
                  {["Название", "Тип", "Зачем", "Срок"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 12px 10px 0", fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--pb-accent)", borderBottom: "1px solid var(--pb-line)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r[0]}>
                    {r.map((c, i) => (
                      <td key={i} style={{ padding: "12px 12px 12px 0", borderBottom: "1px solid var(--pb-line)", color: i === 0 ? "var(--pb-text)" : "#bec2b7", verticalAlign: "top" }}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </LegalSection>

        <LegalSection title="3. Основание и получатели">
          <p>
            Необходимые данные хранятся только в вашем браузере. Аналитические cookie устанавливаются на основании вашего согласия (статья 9 Федерального закона № 152-ФЗ).
            Данные статистики получает Яндекс.Метрика (ООО «Яндекс»). Рекламные и маркетинговые cookie сайт не использует.
          </p>
        </LegalSection>

        <LegalSection title="4. Как изменить выбор или отозвать согласие">
          <p>
            При первом посещении мы показываем окно с выбором: «Принять все», «Только необходимые» или «Настроить». Выбор можно изменить в любой момент — кнопкой ниже или в футере сайта.
            При отказе от аналитики Яндекс.Метрика не загружается, а ранее установленные её cookie удаляются.
          </p>
          <p style={{ marginTop: 18 }}>
            <CookieSettingsButton className="pb-btn pb-btn--outline" />
          </p>
          <p>
            Вы также можете удалить или заблокировать cookie в настройках браузера — часть функций сайта, например перенос расчёта в форму, может работать менее удобно.
          </p>
        </LegalSection>

        <LegalSection title="5. Связанные документы">
          <p>
            <Link href="/privacy">Политика обработки персональных данных</Link> · <Link href="/consent">Согласие на обработку персональных данных</Link>. Вопросы — на{" "}
            <a href={`mailto:${company.email}`}>{company.email}</a>.
          </p>
        </LegalSection>
      </article>
    </>
  );
}
