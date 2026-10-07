"use client";

import { useEffect, useState, type FormEvent } from "react";
import { readLeadTransfer, clearLeadTransfer } from "@/lib/leadTransfer";
import Link from "next/link";
import { reachGoal } from "@/lib/analytics";
import { POLICY_VERSION } from "@/lib/consent";

type Status = "idle" | "sending" | "sent" | "error";

const methods = [
  { key: "call", label: "Позвонить" },
  { key: "telegram", label: "Telegram" },
  { key: "whatsapp", label: "WhatsApp" },
] as const;

export function LeadForm({ embedded = false }: { embedded?: boolean }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [consent, setConsent] = useState(false);
  const [method, setMethod] = useState<"call" | "telegram" | "whatsapp">("call");
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("pb_calc_request") !== "1") return;
    const transfer = readLeadTransfer();
    if (!transfer) {
      setNote("Срок хранения расчёта истёк или данные недоступны. Опишите задачу в форме ниже.");
      return;
    }
    setName((v) => v || transfer.name);
    setContact((v) => v || transfer.contact);
    setComment((v) => v || (transfer.comment ? transfer.comment + "\n\n" + transfer.summary : transfer.summary));
    setNote("Расчёт перенесён в форму. Проверьте контактные данные и отправьте заявку.");
    clearLeadTransfer();
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (website) return; // honeypot triggered, silently drop
    if (!contact.trim()) {
      setStatus("error");
      setNote("Укажите телефон или Telegram для связи.");
      return;
    }
    if (!consent) {
      setStatus("error");
      setNote("Для отправки заявки подтвердите согласие на обработку персональных данных.");
      return;
    }
    setStatus("sending");
    setNote("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          comment: `Удобный способ связи: ${methods.find((m) => m.key === method)?.label}${comment ? `\n${comment}` : ""}`,
          website,
          source: "site-form",
          consent: true,
          consentVersion: POLICY_VERSION,
        }),
      });
      if (!res.ok) throw new Error("request-failed");
      setStatus("sent");
      reachGoal("lead_submit");
      setNote("Свяжемся с вами в ближайшее время.");
      setName("");
      setContact("");
      setComment("");
      setConsent(false);
    } catch {
      setStatus("error");
      setNote("Не удалось отправить заявку. Позвоните нам напрямую: +7 (901) 470-60-62.");
    }
  }

  const sent = status === "sent";
  const invalid = status === "error" && !contact.trim();

  if (sent) {
    return (
      <div className="pb-leadok" role="status">
        <span className="pb-leadok__icon" aria-hidden="true">✓</span>
        <h3>Заявка отправлена</h3>
        <p>{note}</p>
        <button type="button" className="pb-link" onClick={() => { setStatus("idle"); setNote(""); }}>
          Отправить ещё одну
        </button>
      </div>
    );
  }

  return (
    <form className="pb-form pb-demo-form" onSubmit={handleSubmit} noValidate>
      <div className={embedded ? undefined : "pb-shell"}>
        {note ? (
          <div className="pb-request-status" role={status === "error" ? "alert" : "status"}>
            {note}
          </div>
        ) : null}
        <div className="pb-form-grid pb-leadform">
          <div className="pb-field pb-field--wide">
            <label htmlFor="lead-contact">
              {method === "telegram" ? "Ваш Telegram" : "Ваш телефон"} <span aria-hidden="true">*</span>
            </label>
            <input
              id="lead-contact"
              type={method === "telegram" ? "text" : "tel"}
              inputMode={method === "telegram" ? "text" : "tel"}
              autoComplete={method === "telegram" ? "off" : "tel"}
              required
              aria-invalid={invalid || undefined}
              maxLength={100}
              placeholder={method === "telegram" ? "@username" : "+7 (___) ___-__-__"}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              style={invalid ? { borderColor: "#c9705f" } : undefined}
            />
          </div>

          <fieldset className="pb-field pb-field--wide pb-chips">
            <legend>Как с вами связаться</legend>
            {methods.map((m) => (
              <label key={m.key} className={method === m.key ? "is-active" : undefined}>
                <input type="radio" name="lead-method" value={m.key} checked={method === m.key} onChange={() => setMethod(m.key)} />
                {m.label}
              </label>
            ))}
          </fieldset>

          <div className="pb-field pb-field--wide">
            <label htmlFor="lead-name">Имя</label>
            <input id="lead-name" autoComplete="given-name" maxLength={100} placeholder="Как к вам обращаться" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="pb-field pb-field--wide">
            <label htmlFor="lead-comment">Об объекте</label>
            <textarea id="lead-comment" rows={3} maxLength={2000} placeholder="Площадь, город, пожелания" value={comment} onChange={(e) => setComment(e.target.value)} />
          </div>
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
          />
        </div>
        <label className={`pb-agree${status === "error" && !consent ? " is-invalid" : ""}`}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
          <span>
            Я даю <Link href="/consent" target="_blank">согласие на обработку персональных данных</Link> и ознакомлен(а) с{" "}
            <Link href="/privacy" target="_blank">политикой обработки персональных данных</Link>.
          </span>
        </label>
        <button className="pb-btn pb-btn--block" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Отправляем…" : "Отправить заявку"} <span className="pb-arrow" aria-hidden="true">↗</span>
        </button>
      </div>
    </form>
  );
}
