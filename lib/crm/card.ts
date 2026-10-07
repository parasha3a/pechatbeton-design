import { InlineKeyboard } from "grammy";
import { statuses, statusLabel, getEvents, type Order } from "@/lib/crm/orders";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString("ru-RU", { timeZone: "Europe/Moscow", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

const sourceLabel: Record<string, string> = {
  "telegram-bot": "Telegram-бот",
  "site-form": "Сайт · форма",
};

/** Digits of a Russian phone found in free-form contact text, normalised to 7XXXXXXXXXX. */
export function phoneDigits(contact: string): string | null {
  const d = contact.replace(/\D/g, "");
  if (d.length === 11 && (d.startsWith("7") || d.startsWith("8"))) return "7" + d.slice(1);
  if (d.length === 10) return "7" + d;
  return null;
}

export function orderCard(o: Order, withHistory = false): string {
  const lines = [
    `<b>Заявка №${o.id}</b> · ${statusLabel(o.status)}`,
    `${fmtDate(o.created_at)} · ${esc(sourceLabel[o.source] ?? o.source)}`,
    "",
    o.name ? `👤 ${esc(o.name)}` : null,
    o.contact ? `📱 ${esc(o.contact)}` : null,
    o.tg_username ? `✈️ @${esc(o.tg_username)}` : null,
    o.object ? `🏗 ${esc(o.object)}` : null,
    o.area ? `📐 ${esc(o.area)}` : null,
    o.comment ? `💬 ${esc(o.comment)}` : null,
    o.consent_version ? `🔒 Согласие на ПДн, ред. ${esc(o.consent_version)}` : null,
  ].filter((l): l is string => l !== null);
  if (withHistory) {
    const ev = getEvents(o.id).reverse();
    if (ev.length) lines.push("", "<b>История</b>", ...ev.map((e) => `${fmtDate(e.at)} — ${esc(e.text)}`));
  }
  return lines.join("\n");
}

export function orderKeyboard(o: Order): InlineKeyboard {
  const kb = new InlineKeyboard();
  statuses.forEach((s, i) => {
    kb.text(o.status === s.key ? `• ${s.label}` : s.label, `s:${o.id}:${s.key}`);
    if (i % 2 === 1) kb.row();
  });
  kb.row();
  const phone = phoneDigits(o.contact);
  const handle = o.tg_username || (o.contact.trim().startsWith("@") ? o.contact.trim().slice(1) : "");
  if (handle) kb.url("💬 Telegram", `https://t.me/${handle}`);
  else if (o.tg_user_id) kb.url("💬 Telegram", `tg://user?id=${o.tg_user_id}`);
  if (phone) kb.url("📲 WhatsApp", `https://wa.me/${phone}`);
  kb.row();
  if (o.tg_user_id) kb.text("✉️ Написать через бота", `m:${o.id}`);
  kb.text("📝 Заметка", `n:${o.id}`).row();
  kb.text("🔄 Обновить", `o:${o.id}`).text("📋 К списку", "l:open:0");
  return kb;
}
