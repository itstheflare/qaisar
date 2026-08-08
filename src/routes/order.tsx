import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { OrderEstimate } from "@/components/OrderEstimate";
import { FloatingDial } from "@/components/PhoneDock";
import { Reveal } from "@/components/motion/Reveal";
import { Tappable } from "@/components/motion/Tappable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { img } from "@/lib/images";
import { STATUS_LABEL } from "@/lib/i18n";
import { myOrders as myOrdersFn } from "@/lib/site.functions";
import { useApp } from "@/lib/store";
import type { Order } from "@/lib/types";

export const Route = createFileRoute("/order")({
  head: () => ({
    meta: [
      { title: "Place Your Order — Al-Qaisar | اطلب الآن" },
      {
        name: "description",
        content:
          "Review your Al-Qaisar order, add notes for the kitchen, get a live delivery estimate, and track every stage.",
      },
      { property: "og:title", content: "Place Your Order — Al-Qaisar" },
      {
        property: "og:description",
        content: "Review your order, get a live time estimate, and track its status.",
      },
    ],
  }),
  component: OrderPage,
});

function OrderPage() {
  const { cart, setQty, cartTotal, money, tx, t, c, placeOrder, lang } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [type, setType] = useState<"delivery" | "pickup">("delivery");
  const [placed, setPlaced] = useState<Order | null>(null);
  const [estimateOpen, setEstimateOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [trackPhone, setTrackPhone] = useState("");

  const tracked = useQuery({
    queryKey: ["my-orders", trackPhone],
    queryFn: () => myOrdersFn({ data: { phone: trackPhone } }),
    enabled: trackPhone.trim().length > 4,
    refetchInterval: 20_000,
  });
  const mine = (tracked.data ?? []) as Order[];

  const field =
    "w-full rounded-sm border border-border bg-card/60 px-4 py-3 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-gold focus:bg-gold/5";

  async function submit() {
    if (cart.length === 0) {
      toast.error(t("empty"));
      return;
    }
    if (!name.trim() || !phone.trim()) {
      toast.error(tx("الاسم والهاتف مطلوبان", "Name and phone are required"));
      return;
    }
    if (type === "delivery" && !address.trim()) {
      toast.error(tx("العنوان مطلوب للتوصيل", "Address is required for delivery"));
      return;
    }
    setBusy(true);
    try {
      const order = await placeOrder({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        notes,
        type,
      });
      setPlaced(order);
      setEstimateOpen(true);
      setTrackPhone(phone.trim());
      toast.success(t("placed"), { description: `#${order.code}` });
    } catch {
      toast.error(tx("تعذر إرسال الطلب، حاول مرة أخرى", "Could not send the order, please try again"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
        <Reveal className="text-center">
          <p className="text-[11px] tracking-luxe text-gold">{t("orderPage")}</p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">{t("cart")}</h1>
          <div className="mx-auto mt-6 hairline max-w-40" />
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {c("orderBlurb")}
          </p>
        </Reveal>

        <AnimatePresence>
          {placed && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              className="mt-10 overflow-hidden rounded-sm border border-gold/50 bg-gold/10 p-6 text-center"
            >
              <p className="font-display text-2xl text-gold">
                {t("placed")} — #{placed.code}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {tx(
                  "سنتواصل معك لتأكيد الطلب. تابع الوقت المتوقع.",
                  "We'll call you to confirm. Follow the live estimate.",
                )}
              </p>
              <Tappable
                onClick={() => setEstimateOpen(true)}
                className="mt-4 rounded-sm border border-gold/60 px-6 py-2.5 text-[11px] tracking-luxe text-gold"
              >
                {t("estimateTitle")}
              </Tappable>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          {/* Lines */}
          <div>
            {cart.length === 0 ? (
              <Reveal className="lux-card flex flex-col items-center gap-4 p-14 text-center">
                <p className="font-display text-2xl">{t("empty")}</p>
                <p className="text-sm text-muted-foreground">{t("emptyHint")}</p>
                <Link
                  to="/"
                  className="press mt-2 rounded-sm border border-gold/50 px-7 py-3 text-[11px] tracking-luxe text-gold hover:bg-gold/10"
                >
                  {t("keepOrdering")}
                </Link>
              </Reveal>
            ) : (
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {cart.map((l) => (
                    <motion.div
                      key={l.key}
                      layout
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24, scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 260, damping: 28 }}
                      className="lux-card flex items-center gap-4 p-3"
                    >
                      <img
                        src={img(l.image)}
                        alt={tx(l.ar, l.en)}
                        loading="lazy"
                        width={80}
                        height={80}
                        className="h-16 w-16 rounded-sm object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-lg leading-tight">{tx(l.ar, l.en)}</p>
                        <p className="text-xs text-muted-foreground">{tx(l.variantAr, l.variantEn)}</p>
                        <motion.p key={l.qty} initial={{ scale: 1.2, color: "var(--gold)" }} animate={{ scale: 1 }} className="mt-1 text-sm text-gold">
                          {money(l.price * l.qty)}
                        </motion.p>
                      </div>
                      <div className="flex items-center gap-3 rounded-sm border border-border px-2 py-1.5">
                        <button className="press" onClick={() => setQty(l.key, l.qty - 1)} aria-label="minus">
                          <Minus className="h-3.5 w-3.5 text-muted-foreground hover:text-gold" />
                        </button>
                        <span className="w-5 text-center text-sm">{l.qty}</span>
                        <button className="press" onClick={() => setQty(l.key, l.qty + 1)} aria-label="plus">
                          <Plus className="h-3.5 w-3.5 text-muted-foreground hover:text-gold" />
                        </button>
                      </div>
                      <button className="press" onClick={() => setQty(l.key, 0)} aria-label="remove">
                        <Trash2 className="h-4 w-4 text-muted-foreground transition-colors hover:text-destructive" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div className="flex items-center justify-between border-t border-border pt-5">
                  <span className="text-[11px] tracking-luxe text-muted-foreground">{t("total")}</span>
                  <motion.span key={cartTotal} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-3xl gold-text">
                    {money(cartTotal)}
                  </motion.span>
                </div>
              </div>
            )}
          </div>

          {/* Details + notes */}
          <Reveal className="lux-card p-6" dir="left">
            <Tabs defaultValue="details">
              <TabsList className="grid w-full grid-cols-2 bg-secondary/60">
                <TabsTrigger value="details">{t("details")}</TabsTrigger>
                <TabsTrigger value="notes">{t("notes")}</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="mt-6 space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {(["delivery", "pickup"] as const).map((v) => (
                    <Tappable
                      key={v}
                      onClick={() => setType(v)}
                      className={`rounded-sm border py-3 text-[11px] tracking-luxe ${
                        type === v
                          ? "border-gold bg-gold/10 text-gold"
                          : "border-border text-muted-foreground hover:border-gold/50"
                      }`}
                    >
                      {t(v)}
                    </Tappable>
                  ))}
                </div>
                <input className={field} placeholder={t("name")} value={name} onChange={(e) => setName(e.target.value)} />
                <input
                  className={field}
                  placeholder={t("phone")}
                  value={phone}
                  inputMode="tel"
                  onChange={(e) => setPhone(e.target.value)}
                />
                <AnimatePresence>
                  {type === "delivery" && (
                    <motion.textarea
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className={`${field} min-h-24`}
                      placeholder={t("address")}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  )}
                </AnimatePresence>
              </TabsContent>

              <TabsContent value="notes" className="mt-6">
                <p className="mb-3 text-xs text-muted-foreground">{t("notesHint")}</p>
                <textarea
                  className={`${field} min-h-44`}
                  placeholder={t("notes")}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </TabsContent>
            </Tabs>

            <Tappable
              onClick={submit}
              disabled={busy}
              className="mt-6 w-full rounded-sm bg-gold py-4 text-[11px] tracking-luxe text-primary-foreground disabled:opacity-60"
            >
              {busy ? "…" : `${t("place")} · ${money(cartTotal)}`}
            </Tappable>
          </Reveal>
        </div>

        {/* Tracking */}
        <div className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="text-[11px] tracking-luxe text-gold">{t("myOrders")}</p>
            <div className="flex items-center gap-2">
              <input
                className={`${field} w-56`}
                placeholder={t("phone")}
                value={trackPhone}
                inputMode="tel"
                onChange={(e) => setTrackPhone(e.target.value)}
              />
              <button
                className="press rounded-sm border border-border p-3 text-muted-foreground hover:border-gold hover:text-gold"
                onClick={() => void tracked.refetch()}
                aria-label="refresh"
              >
                <RefreshCw className={`h-4 w-4 ${tracked.isFetching ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {mine.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noOrders")}</p>
            ) : (
              mine.map((o, i) => (
                <Reveal key={o.id} delay={i * 0.05}>
                  <button
                    onClick={() => {
                      setPlaced(o);
                      setEstimateOpen(true);
                    }}
                    className="lux-card flex w-full flex-wrap items-center justify-between gap-4 p-5 text-start"
                  >
                    <div>
                      <p className="font-display text-xl">#{o.code}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(o.createdAt).toLocaleString(lang === "ar" ? "ar-EG" : "en-GB")} ·{" "}
                        {o.lines.length} {t("items")} · {money(o.total)}
                      </p>
                    </div>
                    <span className="rounded-sm border border-gold/50 px-4 py-2 text-[11px] tracking-luxe text-gold">
                      {STATUS_LABEL[o.status][lang]}
                    </span>
                  </button>
                </Reveal>
              ))
            )}
          </div>
        </div>
      </main>
      <FloatingDial />
      <SiteFooter />
      {estimateOpen && <OrderEstimate order={placed} onClose={() => setEstimateOpen(false)} />}
    </div>
  );
}
