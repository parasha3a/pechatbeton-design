import { Bot, InlineKeyboard, Keyboard, type Context } from "grammy";
import { company } from "@/lib/content/company";
import { basePrepTiers, objectTypes } from "@/lib/content/pricing";
import { POLICY_VERSION } from "@/lib/consent";
import { esc, orderCard, orderKeyboard, fmtDate } from "@/lib/crm/card";
import { adminIds, notifyAdmins, notifyAdminsText } from "@/lib/crm/notify";
import {
  PAGE_SIZE,
  addEvent,
  addNote,
  countSince,
  createOrder,
  getOrder,
  getState,
  isStatus,
  listOrders,
  ordersOfUser,
  searchOrders,
  setState,
  setStatus,
  statuses,
  statusLabel,
  statsByStatus,
} from "@/lib/crm/orders";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pechatbeton.ru";

const BTN = {
  order: "📝 Оставить заявку",
  prices: "💰 Цены",
  mine: "📋 Мои заявки",
  contacts: "📞 Контакты",
  open: "📋 Открытые",
  fresh: "🆕 Новые",
  stats: "📊 Статистика",
  search: "🔍 Поиск",
} as const;

const clientMenu = new Keyboard().text(BTN.order).row().text(BTN.prices).text(BTN.mine).row().text(BTN.contacts).resized().persistent();
const adminMenu = new Keyboard().text(BTN.open).text(BTN.fresh).row().text(BTN.stats).text(BTN.search).row().text(BTN.order).resized().persistent();

const isAdmin = (ctx: Context) => !!ctx.from && adminIds().includes(ctx.from.id);
const menuFor = (ctx: Context) => (isAdmin(ctx) ? adminMenu : clientMenu);
const cancelKb = new InlineKeyboard().text("Отмена", "c:cancel");

// ---------- customer wizard ----------
type Draft = { name?: string; contact?: string; object?: string; area?: string; comment?: string };
type Wizard = { step: "consent" | "name" | "phone" | "object" | "area" | "comment" | "confirm"; draft: Draft };

function wizardOf(userId: number): Wizard | null {
  const s = getState(userId);
  return s && (s.kind as string) === "wizard" ? (s as unknown as Wizard) : null;
}
const saveWizard = (userId: number, w: Wizard) => setState(userId, { kind: "wizard", ...w } as never);

async function startOrder(ctx: Context) {
  if (!ctx.from) return;
  saveWizard(ctx.from.id, { step: "consent", draft: {} });
  await ctx.reply(
    `Оформим заявку — это займёт минуту.\n\nДля связи нам нужны ваше имя и телефон. Отправляя их, вы соглашаетесь на обработку персональных данных по <a href="${siteUrl}/privacy">политике</a> и <a href="${siteUrl}/consent">согласию</a> (ред. ${POLICY_VERSION}).`,
    { parse_mode: "HTML", link_preview_options: { is_disabled: true }, reply_markup: new InlineKeyboard().text("✅ Согласен", "c:consent").text("Отмена", "c:cancel") },
  );
}

async function askName(ctx: Context) {
  const first = ctx.from?.first_name?.trim();
  const kb = new InlineKeyboard();
  if (first) kb.text(`Я — ${first}`, "c:name").row();
  kb.text("Отмена", "c:cancel");
  await ctx.reply("Как вас зовут?", { reply_markup: kb });
}

async function askPhone(ctx: Context) {
  await ctx.reply("Оставьте номер телефона — кнопкой ниже или текстом.", {
    reply_markup: new Keyboard().requestContact("📱 Отправить мой номер").row().text("Отмена").oneTime().resized(),
  });
}

async function askObject(ctx: Context) {
  const kb = new InlineKeyboard();
  objectTypes.forEach((o) => kb.text(o.label, `c:obj:${o.key}`).row());
  kb.text("Пропустить", "c:skip").text("Отмена", "c:cancel");
  await ctx.reply("Какой у вас объект?", { reply_markup: kb });
}

async function askArea(ctx: Context) {
  await ctx.reply("Примерная площадь, м²? (число или «не знаю»)", { reply_markup: new InlineKeyboard().text("Пропустить", "c:skip").text("Отмена", "c:cancel") });
}

async function askComment(ctx: Context) {
  await ctx.reply("Что важно учесть? Адрес, пожелания по фактуре и цвету, сроки.", {
    reply_markup: new InlineKeyboard().text("Пропустить", "c:skip").text("Отмена", "c:cancel"),
  });
}

async function askConfirm(ctx: Context, d: Draft) {
  const text = [
    "<b>Проверьте заявку</b>",
    `👤 ${esc(d.name ?? "—")}`,
    `📱 ${esc(d.contact ?? "—")}`,
    d.object ? `🏗 ${esc(d.object)}` : null,
    d.area ? `📐 ${esc(d.area)}` : null,
    d.comment ? `💬 ${esc(d.comment)}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  await ctx.reply(text, { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("✅ Отправить", "c:send").text("Отмена", "c:cancel") });
}

async function advance(ctx: Context, w: Wizard) {
  if (!ctx.from) return;
  const order: Wizard["step"][] = ["consent", "name", "phone", "object", "area", "comment", "confirm"];
  w.step = order[order.indexOf(w.step) + 1] ?? "confirm";
  saveWizard(ctx.from.id, w);
  if (w.step === "name") return askName(ctx);
  if (w.step === "phone") return askPhone(ctx);
  if (w.step === "object") return askObject(ctx);
  if (w.step === "area") return askArea(ctx);
  if (w.step === "comment") return askComment(ctx);
  return askConfirm(ctx, w.draft);
}

async function cancelWizard(ctx: Context) {
  if (ctx.from) setState(ctx.from.id, null);
  await ctx.reply("Отменено. Если передумаете — нажмите «Оставить заявку».", { reply_markup: menuFor(ctx) });
}

function normalizePhone(text: string): string | null {
  const d = text.replace(/\D/g, "");
  return d.length >= 10 && d.length <= 15 ? text.trim() : null;
}

// ---------- admin helpers ----------
async function showList(ctx: Context, filter: string, page: number, edit = false) {
  const { rows, total } = listOrders(filter, page);
  const title = filter === "open" ? "Открытые заявки" : filter === "all" ? "Все заявки" : statusLabel(filter);
  const kb = new InlineKeyboard();
  rows.forEach((o) => kb.text(`№${o.id} · ${statusLabel(o.status).split(" ")[0]} · ${(o.name || o.contact).slice(0, 18)} · ${fmtDate(o.created_at).slice(0, 5)}`, `o:${o.id}`).row());
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > 0) kb.text("←", `l:${filter}:${page - 1}`);
  if (pages > 1) kb.text(`${page + 1}/${pages}`, "noop");
  if (page + 1 < pages) kb.text("→", `l:${filter}:${page + 1}`);
  if (pages > 1 || page > 0) kb.row();
  kb.text("Открытые", "l:open:0").text("Новые", "l:new:0").text("Все", "l:all:0");
  const text = `<b>${title}</b> — ${total}${rows.length ? "" : "\nПока пусто."}`;
  if (edit) await ctx.editMessageText(text, { parse_mode: "HTML", reply_markup: kb }).catch(() => {});
  else await ctx.reply(text, { parse_mode: "HTML", reply_markup: kb });
}

async function showOrder(ctx: Context, id: number, edit = false) {
  const o = getOrder(id);
  if (!o) return void (await ctx.reply(`Заявки №${id} нет.`));
  const text = orderCard(o, true);
  if (edit) await ctx.editMessageText(text, { parse_mode: "HTML", reply_markup: orderKeyboard(o) }).catch(() => {});
  else await ctx.reply(text, { parse_mode: "HTML", reply_markup: orderKeyboard(o) });
}

async function showStats(ctx: Context) {
  const by = new Map(statsByStatus().map((r) => [r.status, r.n]));
  const day = countSince(new Date(Date.now() - 864e5).toISOString());
  const week = countSince(new Date(Date.now() - 7 * 864e5).toISOString());
  const lines = statuses.map((s) => `${s.label}: <b>${by.get(s.key) ?? 0}</b>`);
  await ctx.reply(`<b>Статистика</b>\nЗа 24 часа: <b>${day}</b> · за 7 дней: <b>${week}</b>\n\n${lines.join("\n")}`, { parse_mode: "HTML" });
}

// ---------- bot ----------
let bot: Bot | null = null;

export function getBot(): Bot {
  if (bot) return bot;
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  const b = new Bot(token, { client: { apiRoot: process.env.TELEGRAM_API_ROOT || undefined } });
  b.catch((err) => console.error("[bot] error", err.error ?? err));

  b.command("start", async (ctx) => {
    if (ctx.from) setState(ctx.from.id, null);
    if (isAdmin(ctx)) {
      return void (await ctx.reply("Панель администратора ПечатБетон.\nНовые заявки приходят сюда автоматически. Команды: /orders, /new, /stats, /find текст, /order 12", { reply_markup: adminMenu }));
    }
    await ctx.reply(`Здравствуйте! Это бот ПечатБетон — печатный бетон в ${company.serviceArea}.\n\nОставьте заявку, и мы свяжемся с вами в рабочее время (${company.hours}).`, { reply_markup: clientMenu });
  });
  b.command("id", (ctx) => ctx.reply(`Ваш Telegram ID: ${ctx.from?.id}`));
  b.command("order", startOrder);
  b.command("cancel", cancelWizard);

  // admin commands
  b.command("orders", (ctx) => isAdmin(ctx) && showList(ctx, "open", 0));
  b.command("new", (ctx) => isAdmin(ctx) && showList(ctx, "new", 0));
  b.command("stats", (ctx) => isAdmin(ctx) && showStats(ctx));
  b.command("find", async (ctx) => {
    if (!isAdmin(ctx)) return;
    const q = ctx.match.trim();
    if (!q) return void (await ctx.reply("Использование: /find имя, телефон или слово из комментария"));
    await runSearch(ctx, q);
  });

  async function runSearch(ctx: Context, q: string) {
    const rows = searchOrders(q);
    if (!rows.length) return void (await ctx.reply("Ничего не найдено."));
    const kb = new InlineKeyboard();
    rows.forEach((o) => kb.text(`№${o.id} · ${(o.name || o.contact).slice(0, 24)}`, `o:${o.id}`).row());
    await ctx.reply(`Найдено: ${rows.length}`, { reply_markup: kb });
  }
  b.hears(/^\/order (\d+)$/, async (ctx) => isAdmin(ctx) && showOrder(ctx, Number(ctx.match[1])));

  // reply-keyboard buttons
  b.hears(BTN.order, startOrder);
  b.hears("Отмена", cancelWizard);
  b.hears(BTN.contacts, (ctx) =>
    ctx.reply(`📞 ${company.phone}\n✉️ ${company.email}\n📍 ${company.address}\n🕘 ${company.hours}\n\nСайт: ${siteUrl}\nБлог: ${company.telegramChannelUrl}`, { link_preview_options: { is_disabled: true } }),
  );
  b.hears(BTN.prices, (ctx) =>
    ctx.reply(
      `<b>Стоимость печатного бетона</b>\n${basePrepTiers.map((t) => `• ${t.label} — от ${t.pricePerM2} ₽/м²`).join("\n")}\n\nИтог зависит от фактуры, основания и площади. Точную цену фиксируем в смете после замера.\n\nКалькулятор: ${siteUrl}/calculator`,
      { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("📝 Оставить заявку", "c:start") },
    ),
  );
  b.hears(BTN.mine, async (ctx) => {
    if (!ctx.from) return;
    const rows = ordersOfUser(ctx.from.id);
    if (!rows.length) return void (await ctx.reply("У вас пока нет заявок.", { reply_markup: new InlineKeyboard().text("📝 Оставить заявку", "c:start") }));
    await ctx.reply(rows.map((o) => `№${o.id} от ${fmtDate(o.created_at)} — ${statusLabel(o.status)}`).join("\n"));
  });
  b.hears(BTN.open, (ctx) => isAdmin(ctx) && showList(ctx, "open", 0));
  b.hears(BTN.fresh, (ctx) => isAdmin(ctx) && showList(ctx, "new", 0));
  b.hears(BTN.stats, (ctx) => isAdmin(ctx) && showStats(ctx));
  b.hears(BTN.search, async (ctx) => {
    if (!isAdmin(ctx) || !ctx.from) return;
    setState(ctx.from.id, { step: "search" });
    await ctx.reply("Что искать? Имя, телефон, @ник или слово из комментария.");
  });

  // contact shared via request_contact button
  b.on("message:contact", async (ctx) => {
    const w = ctx.from && wizardOf(ctx.from.id);
    if (!w || w.step !== "phone") return;
    w.draft.contact = ctx.message.contact.phone_number.startsWith("+") ? ctx.message.contact.phone_number : `+${ctx.message.contact.phone_number}`;
    await ctx.reply("Спасибо!", { reply_markup: { remove_keyboard: true } });
    await advance(ctx, w);
  });

  // callbacks
  b.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    const [kind, a, c] = data.split(":");
    const from = ctx.from;

    if (kind === "noop") return void (await ctx.answerCallbackQuery());

    // customer wizard
    if (kind === "c") {
      await ctx.answerCallbackQuery();
      if (a === "start") return void (await startOrder(ctx));
      if (a === "cancel") return void (await cancelWizard(ctx));
      const w = wizardOf(from.id);
      if (!w) return void (await ctx.reply("Сессия устарела — начните заново.", { reply_markup: menuFor(ctx) }));
      if (a === "consent" && w.step === "consent") {
        w.draft = {};
        return void (await advance(ctx, w));
      }
      if (a === "name" && w.step === "name") {
        w.draft.name = from.first_name;
        return void (await advance(ctx, w));
      }
      if (a === "obj" && w.step === "object") {
        w.draft.object = objectTypes.find((o) => o.key === c)?.label ?? "";
        return void (await advance(ctx, w));
      }
      if (a === "skip" && (w.step === "object" || w.step === "area" || w.step === "comment")) return void (await advance(ctx, w));
      if (a === "send" && w.step === "confirm") {
        const d = w.draft;
        const order = createOrder({
          source: "telegram-bot",
          name: d.name,
          contact: d.contact,
          object: d.object,
          area: d.area,
          comment: d.comment,
          tg_user_id: from.id,
          tg_username: from.username ?? "",
          consent_version: POLICY_VERSION,
        });
        setState(from.id, null);
        await ctx.editMessageReplyMarkup().catch(() => {});
        await ctx.reply(`Заявка №${order.id} принята. Мы свяжемся с вами в ближайшее время (${company.hours}). Статус можно смотреть в «Мои заявки».`, { reply_markup: menuFor(ctx) });
        await notifyAdmins(order);
      }
      return;
    }

    // everything below is admin-only
    if (!isAdmin(ctx)) return void (await ctx.answerCallbackQuery({ text: "Нет доступа" }));

    if (kind === "l") {
      await ctx.answerCallbackQuery();
      return void (await showList(ctx, a ?? "open", Number(c ?? 0), true));
    }
    const id = Number(a);
    if (kind === "o") {
      await ctx.answerCallbackQuery();
      return void (await showOrder(ctx, id, true));
    }
    if (kind === "s" && c && isStatus(c)) {
      const o = setStatus(id, c);
      if (!o) return void (await ctx.answerCallbackQuery({ text: "Заявка не найдена" }));
      await ctx.answerCallbackQuery({ text: statusLabel(c) });
      await ctx.editMessageText(orderCard(o, true), { parse_mode: "HTML", reply_markup: orderKeyboard(o) }).catch(() => {});
      if (o.tg_user_id && c !== "new") {
        const text = statuses.find((s) => s.key === c)?.client ?? "";
        await b.api.sendMessage(o.tg_user_id, `Заявка №${o.id}: ${text}.`).catch((e) => console.warn("[bot] client notify failed", e?.description ?? e));
      }
      return;
    }
    if (kind === "n" || kind === "m") {
      await ctx.answerCallbackQuery();
      setState(from.id, { step: kind === "n" ? "note" : "msg", orderId: id });
      return void (await ctx.reply(kind === "n" ? `Напишите заметку к заявке №${id}.` : `Напишите сообщение клиенту по заявке №${id} — отправлю от имени бота.`, { reply_markup: cancelKb }));
    }
    await ctx.answerCallbackQuery();
  });

  // free text: wizard answers, admin pending actions, client messages
  b.on("message:text", async (ctx) => {
    const from = ctx.from;
    const text = ctx.message.text.trim();
    if (text.startsWith("/")) return;
    const state = getState(from.id);

    if (isAdmin(ctx) && state && (state.step === "note" || state.step === "msg" || state.step === "search")) {
      setState(from.id, null);
      if (state.step === "search") return void (await runSearch(ctx, text));
      const id = Number(state.orderId);
      const o = getOrder(id);
      if (!o) return void (await ctx.reply("Заявка не найдена."));
      if (state.step === "note") {
        addNote(id, `Заметка: ${text}`);
        await ctx.reply(`Заметка к №${id} сохранена.`);
      } else if (o.tg_user_id) {
        try {
          await b.api.sendMessage(o.tg_user_id, `Сообщение от ПечатБетон по заявке №${id}:\n\n${text}`);
          addEvent(id, "message", `Админ клиенту: ${text}`);
          await ctx.reply(`Отправлено клиенту (заявка №${id}).`);
        } catch {
          await ctx.reply("Не удалось доставить: клиент заблокировал бота.");
        }
      }
      return void (await showOrder(ctx, id));
    }

    const w = wizardOf(from.id);
    if (w) {
      if (w.step === "name") {
        w.draft.name = text.slice(0, 100);
        return void (await advance(ctx, w));
      }
      if (w.step === "phone") {
        const p = normalizePhone(text);
        if (!p) return void (await ctx.reply("Не похоже на номер. Пример: +7 901 470-60-62"));
        w.draft.contact = p;
        await ctx.reply("Спасибо!", { reply_markup: { remove_keyboard: true } });
        return void (await advance(ctx, w));
      }
      if (w.step === "area") {
        w.draft.area = text.slice(0, 50);
        return void (await advance(ctx, w));
      }
      if (w.step === "comment") {
        w.draft.comment = text.slice(0, 1000);
        return void (await advance(ctx, w));
      }
      return void (await ctx.reply("Выберите вариант кнопкой выше или нажмите «Отмена».", { reply_markup: cancelKb }));
    }

    // Client wrote freely: relay to admins against their latest order.
    if (!isAdmin(ctx)) {
      const last = ordersOfUser(from.id)[0];
      if (last) {
        addEvent(last.id, "message", `Клиент: ${text}`);
        await notifyAdminsText(`💬 <b>Сообщение по заявке №${last.id}</b> (${esc(last.name || last.contact)}):\n${esc(text)}`, {
          reply_markup: new InlineKeyboard().text("✉️ Ответить", `m:${last.id}`).text("Открыть заявку", `o:${last.id}`),
        });
        return void (await ctx.reply("Передали менеджеру — ответим здесь.", { reply_markup: clientMenu }));
      }
      await ctx.reply("Нажмите «Оставить заявку» или выберите пункт меню.", { reply_markup: clientMenu });
    }
  });

  bot = b;
  return b;
}
