import { createServerFn } from "@tanstack/react-start";
import type { Order, OrderStatus, SiteContent } from "./types";

export const fetchContent = createServerFn({ method: "GET" }).handler(async () => {
  const { loadContent } = await import("./site.server");
  return loadContent();
});

export const saveContent = createServerFn({ method: "POST" })
  .inputValidator((input: { password: string; content: SiteContent }) => input)
  .handler(async ({ data }) => {
    const { checkAdmin, storeContent } = await import("./site.server");
    checkAdmin(data.password);
    return storeContent(data.content);
  });

export const resetContentFn = createServerFn({ method: "POST" })
  .inputValidator((input: { password: string }) => input)
  .handler(async ({ data }) => {
    const { checkAdmin, resetContent } = await import("./site.server");
    checkAdmin(data.password);
    return resetContent();
  });

export const verifyAdmin = createServerFn({ method: "POST" })
  .inputValidator((input: { password: string }) => input)
  .handler(async ({ data }) => {
    const { checkAdmin } = await import("./site.server");
    checkAdmin(data.password);
    return { ok: true };
  });

export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      name: string;
      phone: string;
      address: string;
      notes: string;
      type: "delivery" | "pickup";
      lines: Order["lines"];
    }) => input,
  )
  .handler(async ({ data }) => {
    const { insertOrder } = await import("./site.server");
    if (!data.name.trim() || !data.phone.trim() || data.lines.length === 0) {
      throw new Error("INVALID_ORDER");
    }
    return insertOrder({
      name: data.name.trim().slice(0, 80),
      phone: data.phone.trim().slice(0, 30),
      address: data.address.trim().slice(0, 240),
      notes: data.notes.trim().slice(0, 500),
      type: data.type,
      lines: data.lines.slice(0, 60),
    });
  });

export const myOrders = createServerFn({ method: "POST" })
  .inputValidator((input: { phone: string }) => input)
  .handler(async ({ data }) => {
    const { ordersForPhone } = await import("./site.server");
    if (data.phone.trim().length < 5) return [];
    return ordersForPhone(data.phone.trim());
  });

export const adminOrders = createServerFn({ method: "POST" })
  .inputValidator((input: { password: string }) => input)
  .handler(async ({ data }) => {
    const { checkAdmin, listOrders } = await import("./site.server");
    checkAdmin(data.password);
    return listOrders();
  });

export const adminSetStatus = createServerFn({ method: "POST" })
  .inputValidator((input: { password: string; id: string; status: OrderStatus }) => input)
  .handler(async ({ data }) => {
    const { checkAdmin, updateOrderStatus } = await import("./site.server");
    checkAdmin(data.password);
    return updateOrderStatus(data.id, data.status);
  });

export const adminDeleteOrder = createServerFn({ method: "POST" })
  .inputValidator((input: { password: string; id: string }) => input)
  .handler(async ({ data }) => {
    const { checkAdmin, deleteOrder } = await import("./site.server");
    checkAdmin(data.password);
    return deleteOrder(data.id);
  });
