"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OPEN_SETTINGS_EVENT, readConsent, saveConsent } from "@/lib/consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const saved = readConsent();
    if (!saved) setVisible(true);
    else setAnalytics(saved.analytics);
    /* eslint-enable react-hooks/set-state-in-effect */
    const open = () => {
      setAnalytics(readConsent()?.analytics ?? false);
      setDetails(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  const decide = (value: boolean) => {
    saveConsent(value);
    setVisible(false);
    setDetails(false);
  };

  const leave = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.assign("https://yandex.ru");
  };

  if (!visible) return null;
  return (
    <div className="pb-site pb-cookie" role="dialog" aria-live="polite" aria-label="Использование файлов cookie">
      <p className="pb-cookie__text">
        Мы используем cookie: необходимые — для работы сайта, аналитические (Яндекс.Метрика) — только с вашего согласия.{" "}
        <Link href="/cookies">Политика cookie</Link> · <Link href="/privacy">персональные данные</Link>
      </p>

      {details ? (
        <div className="pb-cookie__opts">
          <label className="pb-cookie__opt is-locked">
            <input type="checkbox" checked disabled />
            <span>
              <b>Необходимые</b>
              <em>Запоминают выбор и перенос расчёта в форму</em>
            </span>
          </label>
          <label className="pb-cookie__opt">
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
            <span>
              <b>Аналитические</b>
              <em>Яндекс.Метрика: статистика посещений</em>
            </span>
          </label>
        </div>
      ) : null}

      <div className="pb-cookie__actions">
        <button type="button" className="pb-btn" onClick={() => decide(details ? analytics : true)}>
          {details ? "Сохранить" : "Принять"}
        </button>
        <button type="button" className="pb-btn pb-btn--outline" onClick={() => decide(false)}>
          Отклонить
        </button>
        <span className="pb-cookie__links">
          {!details ? (
            <button type="button" className="pb-cookie__link" onClick={() => setDetails(true)}>
              Настроить
            </button>
          ) : null}
          <button type="button" className="pb-cookie__link" onClick={leave}>
            Покинуть сайт
          </button>
        </span>
      </div>
    </div>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}>
      Настройки cookie
    </button>
  );
}
