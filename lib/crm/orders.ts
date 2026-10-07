import { getDb } from "@/lib/crm/db";

export const statuses = [
  { key: "new", label: "🆕 Новая", client: "Заявка принята, скоро свяжемся" },
  { key: "contacted", label: "📞 Связались", client: "Мы с вами связались" },
  { key: "measure", label: "📐 Замер назначен", client: "Назначен выезд на замер" },
  { key: "quote", label: "🧾 Смета отправлена", client: "Мы отправили вам смету" },
  { key: "work", label: "🔧 В работе", client: "Работы ведутся" },
  { key: "done", label: "✅ Выполнена", client: "Работы завершены — спасибо!" },
  { key: "lost", label: "❌ Отказ", client: "Заявка закрыта" },
] as const;

export type StatusKey = (typeof statuses)[number]["key"];

export type Order = {
  id: number;
  source: string;
  status: StatusKey;
  name: string;
  contact: string;
  object: string;
  area: string;
  comment: string;
  tg_user_id: number | null;
  tg_username: string;
  consent_version: string;
  created_at: string;
  updated_at: string;
};

export type OrderEvent = { id: number; order_id: number; at: string; kind: string; text: string };

export const statusLabel = (key: string) => statuses.find((s) => s.key === key)?.label ?? key;
export const isStatus = (key: string): key is StatusKey => statuses.some((s) => s.key === key);

const now = () => new Date().toISOString();

export type NewOrder = Partial<Pick<Order, "name" | "contact" | "object" | "area" | "comment" | "tg_user_id" | "tg_username" | "consent_version">> & {
  source: string;
};

export function createOrder(input: NewOrder): Order {
  const db = getDb();
  const t = now();
  const res = db
    .prepare(
      `INSERT INTO orders (source,name,contact,object,area,comment,tg_user_id,tg_username,consent_version,created_at,updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      input.source,
      input.name ?? "",
      input.contact ?? "",
      input.object ?? "",
      input.area ?? "",
      input.comment ?? "",
      input.tg_user_id ?? null,
      input.tg_username ?? "",
      input.consent_version ?? "",
      t,
      t,
    );
  const id = Number(res.lastInsertRowid);
  addEvent(id, "created", `Заявка создана (${input.source})`);
  return getOrder(id)!;
}

export function getOrder(id: number): Order | null {
  return (getDb().prepare("SELECT * FROM orders WHERE id=?").get(id) as Order | undefined) ?? null;
}

export function addEvent(orderId: number, kind: string, text: string) {
  getDb().prepare("INSERT INTO events (order_id,at,kind,text) VALUES (?,?,?,?)").run(orderId, now(), kind, text);
}

export function getEvents(orderId: number, limit = 8): OrderEvent[] {
  return getDb()
    .prepare("SELECT * FROM events WHERE order_id=? ORDER BY id DESC LIMIT ?")
    .all(orderId, limit) as OrderEvent[];
}

export function setStatus(id: number, status: StatusKey): Order | null {
  const order = getOrder(id);
  if (!order) return null;
  if (order.status !== status) {
    getDb().prepare("UPDATE orders SET status=?, updated_at=? WHERE id=?").run(status, now(), id);
    addEvent(id, "status", `Статус: ${statusLabel(status)}`);
  }
  return getOrder(id);
}

export function addNote(id: number, text: string) {
  getDb().prepare("UPDATE orders SET updated_at=? WHERE id=?").run(now(), id);
  addEvent(id, "note", text);
}

export const PAGE_SIZE = 6;

export function listOrders(filter: string, page: number): { rows: Order[]; total: number } {
  const db = getDb();
  const where = filter === "all" ? "" : filter === "open" ? "WHERE status NOT IN ('done','lost')" : "WHERE status = ?";
  const args = isStatus(filter) ? [filter] : [];
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM orders ${where}`).get(...args) as { n: number }).n;
  const rows = db
    .prepare(`SELECT * FROM orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
    .all(...args, PAGE_SIZE, page * PAGE_SIZE) as Order[];
  return { rows, total };
}

export function searchOrders(q: string): Order[] {
  const like = `%${q}%`;
  return getDb()
    .prepare("SELECT * FROM orders WHERE name LIKE ? OR contact LIKE ? OR comment LIKE ? OR tg_username LIKE ? ORDER BY id DESC LIMIT 10")
    .all(like, like, like, like) as Order[];
}

export function ordersOfUser(tgUserId: number): Order[] {
  return getDb().prepare("SELECT * FROM orders WHERE tg_user_id=? ORDER BY id DESC LIMIT 5").all(tgUserId) as Order[];
}

export function statsByStatus(): { status: string; n: number }[] {
  return getDb().prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status").all() as { status: string; n: number }[];
}

export function countSince(iso: string): number {
  return (getDb().prepare("SELECT COUNT(*) AS n FROM orders WHERE created_at >= ?").get(iso) as { n: number }).n;
}

// Conversation state (customer order wizard / admin pending action), persisted so restarts don't lose it.
export type ChatState = Record<string, unknown> & { step: string };

export function getState(userId: number): ChatState | null {
  const row = getDb().prepare("SELECT state FROM chat_state WHERE user_id=?").get(userId) as { state: string } | undefined;
  return row ? (JSON.parse(row.state) as ChatState) : null;
}
export function setState(userId: number, state: ChatState | null) {
  const db = getDb();
  if (!state) db.prepare("DELETE FROM chat_state WHERE user_id=?").run(userId);
  else db.prepare("INSERT INTO chat_state (user_id,state) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET state=excluded.state").run(userId, JSON.stringify(state));
}
