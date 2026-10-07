import { Api } from "grammy";
import { orderCard, orderKeyboard } from "@/lib/crm/card";
import type { Order } from "@/lib/crm/orders";

export function adminIds(): number[] {
  const raw = process.env.TELEGRAM_ADMIN_IDS || process.env.TELEGRAM_CHAT_ID || "";
  return raw
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n !== 0);
}

let api: Api | null = null;
export function getApi(): Api | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  api ??= new Api(token, { apiRoot: process.env.TELEGRAM_API_ROOT || undefined });
  return api;
}

/** Sends a fresh order card with action buttons to every admin. Returns true if at least one delivery succeeded. */
export async function notifyAdmins(order: Order, heading = "🆕 Новая заявка"): Promise<boolean> {
  const tg = getApi();
  const ids = adminIds();
  if (!tg || ids.length === 0) {
    console.warn(`[crm] bot not configured — order #${order.id} stored only`);
    return false;
  }
  const results = await Promise.allSettled(
    ids.map((id) =>
      tg.sendMessage(id, `${heading}\n\n${orderCard(order)}`, { parse_mode: "HTML", reply_markup: orderKeyboard(order) }),
    ),
  );
  results.forEach((r) => r.status === "rejected" && console.error("[crm] admin notify failed", r.reason));
  return results.some((r) => r.status === "fulfilled");
}

export async function notifyAdminsText(text: string, keyboard?: Parameters<Api["sendMessage"]>[2]) {
  const tg = getApi();
  if (!tg) return;
  await Promise.allSettled(adminIds().map((id) => tg.sendMessage(id, text, { parse_mode: "HTML", ...keyboard })));
}
