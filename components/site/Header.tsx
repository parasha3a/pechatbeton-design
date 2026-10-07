"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/lib/content/nav";
import { company } from "@/lib/content/company";
import { AvitoIcon, FileTextIcon, GridIcon, RadioIcon, ImageIcon, MailIcon, PhoneIcon, TagIcon, TelegramIcon, ToolIcon, UsersIcon, WhatsAppIcon } from "@/components/site/Icons";

const navIcons = {
  services: ToolIcon,
  prices: TagIcon,
  catalog: GridIcon,
  works: ImageIcon,
  blog: FileTextIcon,
  about: UsersIcon,
  contacts: PhoneIcon,
} as const;

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1101px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <a className="pb-skip" href="#pb-main">
        К содержанию
      </a>
      <header className={`pb-header${scrolled ? " pb-header--scrolled" : ""}`}>
        <div className="pb-header__inner">
          <Link className="pb-logo" href="/" aria-label="ПечатБетон — главная">
            <span className="pb-brand-art">
              <Image src="/images/site/logo.webp" alt="ПечатБетон design — фирменный знак" width={2172} height={724} priority />
            </span>
          </Link>
          <nav className={`pb-nav${open ? " pb-nav--open" : ""}`} id="pb-nav" aria-label="Основная навигация">
            {nav.map((item, i) => {
              const isCurrent = pathname.startsWith(item.href);
              const Icon = navIcons[item.key];
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  style={{ ["--i" as string]: i }}
                >
                  <span className="pb-nav__icon">
                    <Icon />
                  </span>
                  {item.label}
                </Link>
              );
            })}
            <div className="pb-nav__extra" style={{ ["--i" as string]: nav.length }}>
              <Link className="pb-btn pb-btn--block" href="/calculator" onClick={() => setOpen(false)}>
                Рассчитать проект <span className="pb-arrow" aria-hidden="true">↗</span>
              </Link>
              <a className="pb-nav__phone" href={`tel:${company.phoneHref}`}>
                <PhoneIcon /> {company.phone}
              </a>
              <div className="pb-nav__socials">
                <a href={company.telegramUrl} target="_blank" rel="noopener noreferrer" aria-label="Telegram">
                  <TelegramIcon />
                </a>
                <a href={company.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <WhatsAppIcon />
                </a>
                <a href={company.telegramChannelUrl} target="_blank" rel="noopener noreferrer" aria-label="Блог в Telegram">
                  <RadioIcon />
                </a>
                <a href={company.avitoUrl} target="_blank" rel="noopener noreferrer" aria-label="Мы на Авито">
                  <AvitoIcon />
                </a>
                <a href={`mailto:${company.email}`} aria-label="Почта">
                  <MailIcon />
                </a>
              </div>
              <p>На связи {company.hours}</p>
            </div>
          </nav>
          <Link className="pb-btn pb-header__cta" href="/calculator">
            Рассчитать проект <span className="pb-arrow" aria-hidden="true">↗</span>
          </Link>
          <button
            type="button"
            className="pb-burger"
            aria-controls="pb-nav"
            aria-expanded={open}
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>
    </>
  );
}
