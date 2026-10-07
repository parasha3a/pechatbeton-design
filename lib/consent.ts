// Cookie / analytics consent (152-ФЗ): nothing optional is loaded before an explicit choice,
// the choice is stored with date and policy version, and can be changed at any time.
export const CONSENT_KEY = "pb_cookie_consent_v1";
export const CONSENT_EVENT = "pb-consent-change";
export const OPEN_SETTINGS_EVENT = "pb-open-cookie-settings";
export const POLICY_VERSION = "2026-10-07";

export type ConsentState = { v: string; analytics: boolean; ts: string };

export function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as ConsentState;
    return typeof data.analytics === "boolean" ? data : null;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean): ConsentState {
  const state: ConsentState = { v: POLICY_VERSION, analytics, ts: new Date().toISOString() };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
  } catch {
    // storage blocked: choice applies for this page view only
  }
  window.dispatchEvent(new CustomEvent<ConsentState>(CONSENT_EVENT, { detail: state }));
  return state;
}

export function clearAnalyticsCookies() {
  const host = location.hostname;
  const parts = host.split(".");
  const domains = ["", host, "." + host, parts.length > 2 ? "." + parts.slice(-2).join(".") : ""];
  document.cookie.split(";").forEach((c) => {
    const name = c.split("=")[0]?.trim();
    if (!name || !/^(_ym|_ga|yandexuid|ymex|yabs)/i.test(name)) return;
    domains.forEach((d) => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
    });
  });
}
