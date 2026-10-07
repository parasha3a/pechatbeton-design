import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createOrder, addEvent } from "@/lib/crm/orders";
import { notifyAdmins } from "@/lib/crm/notify";

export const runtime = "nodejs";

const leadSchema = z.object({
  name: z.string().trim().max(100).optional().default(""),
  contact: z.string().trim().min(1, "contact required").max(150),
  comment: z.string().trim().max(2000).optional().default(""),
  website: z.string().max(200).optional().default(""), // honeypot, must stay empty
  source: z.string().max(50).optional().default("site-form"),
  // 152-ФЗ: a lead without an explicit consent flag is rejected; version and time are logged with it.
  consent: z.literal(true),
  consentVersion: z.string().max(20).optional().default(""),
});

// Best-effort in-memory throttle. The app runs as a single container instance
// (see Dockerfile/docker-compose.yml), so this is enough to blunt basic form spam
// without adding external infrastructure for a low-traffic marketing site.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  timestamps.push(now);
  hits.set(ip, timestamps);
  return timestamps.length > MAX_PER_WINDOW;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }
  const { name, contact, comment, website, source, consentVersion } = parsed.data;

  // Honeypot: real users never fill this hidden field.
  if (website) {
    return NextResponse.json({ ok: true });
  }

  // Every site lead is stored in the CRM first (never lost), then pushed to the admins in Telegram.
  const order = createOrder({
    source: source || "site-form",
    name,
    contact,
    comment,
    consent_version: consentVersion,
  });
  addEvent(order.id, "info", `IP: ${ip}`);
  const delivered = await notifyAdmins(order, "🆕 Новая заявка с сайта");
  return NextResponse.json({ ok: true, delivered });
}
