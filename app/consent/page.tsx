import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { LegalSection, LegalNotice } from "@/components/site/LegalSection";
import { company } from "@/lib/content/company";

export const metadata: Metadata = pageMetadata({
  title: "Согласие на обработку данных",
  description: "Согласие на обработку персональных данных для ответа на заявку с сайта pechatbeton.ru.",
  path: "/consent",
  noindex: true,
});

const operator = `${company.brandFull} (${company.domain}). Адрес для обращений: ${company.address}.`;

export default function ConsentPage() {
  return (
    <>
      <section className="pb-page-intro">
        <div className="pb-shell">
          <Breadcrumbs items={[{ name: "Согласие", path: "/consent" }]} />
          <p className="pb-kicker">Согласие</p>
          <h1 className="pb-h1">
            Обработка данных
            <br />
            <span className="pb-accent">для ответа на заявку.</span>
          </h1>
          <p className="pb-lead">Отдельный проект согласия для формы консультации. Редакция от 22 сентября 2026 года.</p>
        </div>
      </section>
      <article className="pb-shell pb-legal-copy">
        <LegalNotice>
          В форме на сайте согласие подтверждается отдельным непредустановленным флажком со ссылкой на этот документ; факт согласия, дата и версия текста сохраняются вместе с заявкой. Итоговый текст должен подтвердить оператор до полноценного запуска формы.
        </LegalNotice>

        <LegalSection title="Оператор">
          <p>{operator}</p>
          <p>Контакт для отзыва согласия: {company.email}.</p>
        </LegalSection>

        <LegalSection title="Цель и данные">
          <p>
            Я даю согласие на обработку моих данных для ответа на обращение, обсуждения объекта и подготовки предварительного
            предложения по устройству декоративного бетона.
          </p>
          <p>
            Данные: имя, указанный мной телефон или контакт Telegram, текст обращения и параметры проекта — площадь, тип
            объекта, фактура, цвет и основание. Согласие не распространяется на рекламные рассылки и публикацию моих данных.
          </p>
        </LegalSection>

        <LegalSection title="Действия и получатели">
          <p>
            Действия: сбор, запись, систематизация, накопление, хранение, уточнение, использование для указанной цели,
            блокирование, удаление и уничтожение — с использованием средств автоматизации и без них.
          </p>
          <p>
            Данные заявки передаются в Telegram для оперативного ответа. Передача иным третьим лицам этим согласием не
            предусмотрена.
          </p>
        </LegalSection>

        <LegalSection title="Срок и отзыв">
          <p>
            Предлагаемый срок действия — до достижения указанной цели, но не более 90 дней с отправки обращения, либо до отзыва
            согласия, если он поступит раньше. После заключения договора необходимая обработка может продолжаться на
            самостоятельном законном основании.
          </p>
          <p>
            Согласие можно отозвать письмом на {company.email} с темой «Отзыв согласия». Отзыв не влияет на законность
            обработки, выполненной ранее.
          </p>
        </LegalSection>
      </article>
    </>
  );
}
