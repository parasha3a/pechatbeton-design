// Local development: run the same bot via long polling (no public URL needed).
//   TELEGRAM_BOT_TOKEN=... TELEGRAM_ADMIN_IDS=... npm run bot:dev
import { getBot } from "../lib/crm/bot.ts";

const bot = getBot();
await bot.api.deleteWebhook();
console.log("Bot polling… Ctrl+C to stop");
await bot.start();
