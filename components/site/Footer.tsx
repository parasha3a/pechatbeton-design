import Image from "next/image";
import Link from "next/link";
import { AvitoIcon, MailIcon, PhoneIcon, TelegramIcon, WhatsAppIcon } from "@/components/site/Icons";
import { company } from "@/lib/content/company";
import { CookieSettingsButton } from "@/components/site/CookieConsent";
import { nav } from "@/lib/content/nav";

const serviceLinks = [
  { href: "/services/sadovye-dorozhki", label: "Садовые дорожки" },
  { href: "/services/parkovki-i-zaezdy", label: "Парковки и заезды" },
  { href: "/services/otmostka", label: "Отмостка" },
  { href: "/services/zona-u-bassejna-i-terrasy", label: "Бассейн и террасы" },
  { href: "/services/oblitsovka-fasadov", label: "Облицовка фасадов" },
  { href: "/catalog", label: "Фактуры и цвета" },
  { href: "/calculator", label: "Калькулятор стоимости" },
  { href: "/prices", label: "Цены" },
  { href: "/faq", label: "Вопросы и ответы" },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="pb-footer pb-foot">
      <div className="pb-shell">
        <div className="pb-foot__grid">
          <div className="pb-foot__brand">
            <Link className="pb-logo" href="/" aria-label="ПечатБетон — главная">
              <span className="pb-brand-art">
                <Image src="/images/site/logo.webp" alt="ПечатБетон design" width={2172} height={724} />
              </span>
            </Link>
            <p>Декоративный бетон. Продуманное пространство. Печатный бетон под ключ: Москва и МО, Россия, СНГ.</p>
            <Link className="pb-btn" href="/calculator">
              Рассчитать проект <span className="pb-arrow" aria-hidden="true">↗</span>
            </Link>
          </div>

          <nav aria-label="Разделы сайта">
            <h2 className="pb-foot__title">Разделы</h2>
            <ul>
              {nav.map((item) => (
                <li key={item.key}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Услуги">
            <h2 className="pb-foot__title">Услуги и цены</h2>
            <ul>
              {serviceLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <address className="pb-foot__contacts">
            <h2 className="pb-foot__title">Контакты</h2>
            <ul>
              <li>
                <a href={`tel:${company.phoneHref}`} className="pb-foot__phone">
                  <PhoneIcon /> {company.phone}
                </a>
                <span className="pb-foot__hours">На связи {company.hours}</span>
              </li>
              <li>
                <a href={company.telegramUrl} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon /> Telegram
                </a>
              </li>
              <li>
                <a href={company.telegramChannelUrl} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon /> Блог в Telegram
                </a>
              </li>
              <li>
                <a href={company.avitoUrl} target="_blank" rel="noopener noreferrer">
                  <AvitoIcon /> Мы на Авито
                </a>
              </li>
              <li>
                <a href={company.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon /> WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${company.email}`}>
                  <MailIcon /> {company.email}
                </a>
              </li>
            </ul>
            <p className="pb-foot__addr">{company.address}</p>
          </address>
        </div>

        <div className="pb-foot__bottom">
          <p>
            © {year} {company.brandFull}
          </p>
          <nav aria-label="Правовая информация">
            <Link href="/privacy">Персональные данные</Link>
            <Link href="/consent">Согласие на обработку</Link>
            <Link href="/cookies">Политика cookie</Link>
            <CookieSettingsButton className="pb-foot__cookie" />
          </nav>
        </div>
      </div>
    </footer>
  );
}
