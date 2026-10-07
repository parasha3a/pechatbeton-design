import { AvitoIcon, MailIcon, PhoneIcon, TelegramIcon, WhatsAppIcon } from "@/components/site/Icons";
import { company } from "@/lib/content/company";

// Main phone button + messenger tiles; shared by the home page and /contacts.
export function ContactChannels() {
  return (
    <>
      <a className="pb-channel pb-channel--primary" href={`tel:${company.phoneHref}`}>
        <span className="pb-channel__icon">
          <PhoneIcon />
        </span>
        <span className="pb-channel__text">
          <small>Позвонить</small>
          <strong>{company.phone}</strong>
          <em>На связи {company.hours}</em>
        </span>
      </a>
      <div className="pb-channels">
        <a className="pb-channel pb-channel--stack" href={company.telegramUrl} target="_blank" rel="noopener noreferrer">
          <span className="pb-channel__icon">
            <TelegramIcon />
          </span>
          <span className="pb-channel__text">
            <small>Написать</small>
            <strong>Telegram</strong>
          </span>
        </a>
        <a className="pb-channel pb-channel--stack" href={company.whatsappUrl} target="_blank" rel="noopener noreferrer">
          <span className="pb-channel__icon">
            <WhatsAppIcon />
          </span>
          <span className="pb-channel__text">
            <small>Написать</small>
            <strong>WhatsApp</strong>
          </span>
        </a>
        <a className="pb-channel pb-channel--stack" href={`mailto:${company.email}`}>
          <span className="pb-channel__icon">
            <MailIcon />
          </span>
          <span className="pb-channel__text">
            <small>Почта</small>
            <strong>
              pechatbeton@
              <wbr />
              yandex.ru
            </strong>
          </span>
        </a>
      </div>
      <div className="pb-channels pb-channels--duo">
        <a className="pb-channel" href={company.telegramChannelUrl} target="_blank" rel="noopener noreferrer">
          <span className="pb-channel__icon">
            <TelegramIcon />
          </span>
          <span className="pb-channel__text">
            <small>Блог в Telegram</small>
            <strong>@pechatbeton7</strong>
          </span>
        </a>
        <a className="pb-channel" href={company.avitoUrl} target="_blank" rel="noopener noreferrer">
          <span className="pb-channel__icon">
            <AvitoIcon />
          </span>
          <span className="pb-channel__text">
            <small>Мы на Авито</small>
            <strong>Профиль и отзывы</strong>
          </span>
        </a>
      </div>
    </>
  );
}
