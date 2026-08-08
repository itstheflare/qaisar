import type { Order, OrderStatus, SiteContent } from "./types";
import { seedDB } from "./menu-data";

const CONTENT_ID = "main";

export function checkAdmin(password: string) {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected || password !== expected) {
    throw new Error("UNAUTHORIZED");
  }
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function seedContent(): SiteContent {
  const seed = seedDB();
  return { version: seed.version, sections: seed.sections, settings: seed.settings };
}

export async function loadContent(): Promise<SiteContent> {
  const db = await admin();
  const { data } = await db.from("site_content").select("data").eq("id", CONTENT_ID).maybeSingle();
  const row = data?.data as SiteContent | undefined;
  if (row?.sections?.length) return row;
  const fresh = seedContent();
  await db.from("site_content").upsert({ id: CONTENT_ID, data: fresh as never });
  return fresh;
}

export async function storeContent(content: SiteContent): Promise<SiteContent> {
  const db = await admin();
  const { error } = await db
    .from("site_content")
    .upsert({ id: CONTENT_ID, data: content as never, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  return content;
}

export async function resetContent(): Promise<SiteContent> {
  return storeContent(seedContent());
}

type Row = {
  id: string;
  code: string;
  customer_name: string;
  phone: string;
  address: string;
  notes: string;
  order_type: string;
  lines: unknown;
  total: number;
  status: string;
  eta_min: number;
  eta_max: number;
  created_at: string;
};

export function toOrder(r: Row): Order {
  return {
    id: r.id,
    code: r.code,
    createdAt: new Date(r.created_at).getTime(),
    name: r.customer_name,
    phone: r.phone,
    address: r.address,
    notes: r.notes,
    type: r.order_type === "pickup" ? "pickup" : "delivery",
    lines: (r.lines ?? []) as Order["lines"],
    total: Number(r.total),
    status: r.status as OrderStatus,
    etaMin: r.eta_min,
    etaMax: r.eta_max,
  };
}

export async function insertOrder(input: {
  name: string;
  phone: string;
  address: string;
  notes: string;
  type: "delivery" | "pickup";
  lines: Order["lines"];
}): Promise<Order> {
  const db = await admin();
  const content = await loadContent();
  const s = content.settings;
  const extra = input.type === "pickup" ? [s.pickupMin ?? 10, s.pickupMax ?? 15] : [s.deliveryMin ?? 30, s.deliveryMax ?? 45];
  const etaMin = (s.prepMin ?? 25) + (extra[0] ?? 0);
  const etaMax = (s.prepMax ?? 35) + (extra[1] ?? 0);
  const total = input.lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const code = `Q${Math.floor(1000 + Math.random() * 9000)}`;

  const { data, error } = await db
    .from("orders")
    .insert({
      code,
      customer_name: input.name,
      phone: input.phone,
      address: input.address,
      notes: input.notes,
      order_type: input.type,
      lines: input.lines as never,
      total,
      status: "new",
      eta_min: etaMin,
      eta_max: etaMax,
    })
    .select()
    .single();
  if (error || !data) throw new Error(error?.message ?? "Order failed");
  return toOrder(data as unknown as Row);
}

export async function listOrders(): Promise<Order[]> {
  const db = await admin();
  const { data, error } = await db
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as Row[]).map(toOrder);
}

export async function ordersForPhone(phone: string): Promise<Order[]> {
  const db = await admin();
  const { data } = await db
    .from("orders")
    .select("*")
    .eq("phone", phone)
    .order("created_at", { ascending: false })
    .limit(20);
  return ((data ?? []) as unknown as Row[]).map(toOrder);
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const db = await admin();
  const { error } = await db.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
}

export async function deleteOrder(id: string) {
  const db = await admin();
  const { error } = await db.from("orders").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return { ok: true };
}
