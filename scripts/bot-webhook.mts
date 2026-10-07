// Registers the production webhook once (re-run after changing the secret or domain).
//   npm run bot:webhook            → set
//   npm run bot:webhook -- delete  → remove
import { Api } from "grammy";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
const api = new Api(token);
const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://pechatbeton.ru").replace(/\/$/, "");

if (process.argv[2] === "delete") {
  await api.deleteWebhook();
  console.log("Webhook removed");
} else {
  await api.setWebhook(`${site}/api/telegram/webhook`, {
    secret_token: process.env.TELEGRAM_WEBHOOK_SECRET || undefined,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: false,
  });
  await api.setMyCommands([
    { command: "start", description: "Меню" },
    { command: "order", description: "Оставить заявку" },
    { command: "cancel", description: "Отменить" },
  ]);
  console.log("Webhook set:", (await api.getWebhookInfo()).url);
}
