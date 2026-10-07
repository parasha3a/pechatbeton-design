import { webhookCallback } from "grammy";
import { getBot } from "@/lib/crm/bot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let handler: ((req: Request) => Promise<Response>) | null = null;

export async function POST(req: Request) {
  if (!process.env.TELEGRAM_BOT_TOKEN) return new Response("bot not configured", { status: 503 });
  // Telegram echoes the secret we registered with setWebhook in this header.
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret && req.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return new Response("forbidden", { status: 403 });
  }
  handler ??= webhookCallback(getBot(), "std/http");
  return handler(req);
}
