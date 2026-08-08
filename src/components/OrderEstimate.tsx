import { AnimatePresence, motion } from "motion/react";
import { Bike, Boxes, ChefHat, DoorOpen, Flame, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Tappable } from "@/components/motion/Tappable";
import { useApp } from "@/lib/store";
import type { Order } from "@/lib/types";

const ICONS = [Flame, ChefHat, Boxes, Bike, DoorOpen];

function clock(ts: number, lang: string) {
  return new Date(ts).toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Post-order estimate sheet: staged timeline + live countdown. */
export function OrderEstimate({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const { tx, t, c, money, lang } = useApp();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!order) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [order]);

  const stages = useMemo(() => {
    if (!order) return [];
    const total = order.etaMax;
    const marks = [0, 0.18, 0.44, 0.62, 1].map((f) => Math.round(total * f));
    const labels = order.type === "pickup"
      ? [t("stageReceived"), t("stagePrep"), t("stagePack"), tx("جاهز عند الكاشير", "Ready at the counter"), tx("استلام الطلب", "Picked up")]
      : [t("stageReceived"), t("stagePrep"), t("stagePack"), t("stageRoute"), t("stageDoor")];
    return labels.map((label, i) => ({
      label,
      at: order.createdAt + (marks[i] ?? 0) * 60_000,
      minutes: marks[i] ?? 0,
    }));
  }, [order, t, tx]);

  if (!order) return null;

  const elapsed = Math.max(0, (now - order.createdAt) / 60_000);
  const remainMin = Math.max(0, Math.ceil(order.etaMin - elapsed));
  const remainMax = Math.max(0, Math.ceil(order.etaMax - elapsed));
  const progress = Math.min(1, elapsed / order.etaMax);
  const activeStage = stages.reduce((acc, s, i) => (elapsed >= s.minutes ? i : acc), 0);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[80] flex items-end justify-center bg-background/80 p-0 backdrop-blur-md md:items-center md:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ y: 80, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 60, opacity: 0, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 220, damping: 26 }}
          className="relative w-full max-w-lg overflow-hidden rounded-t-2xl border border-gold/35 bg-card p-6 shadow-[var(--shadow-lux)] md:rounded-sm md:p-8"
        >
          <motion.div
            className="absolute inset-x-0 top-0 h-[3px] origin-left"
            style={{ background: "var(--gradient-gold)" }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progress || 0.02 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />

          <button
            onClick={onClose}
            className="absolute end-4 top-4 text-muted-foreground transition-colors hover:text-gold"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <p className="text-[10px] tracking-luxe text-gold">{t("estimateTitle")}</p>
          <h3 className="mt-2 font-display text-3xl">
            #{order.code} · {t("placed")}
          </h3>
          <p className="mt-2 text-xs text-muted-foreground">{c("estimateBlurb")}</p>

          {/* Countdown */}
          <div className="mt-6 flex items-end justify-between rounded-sm border border-gold/25 bg-gold/5 px-5 py-4">
            <div>
              <p className="text-[10px] tracking-luxe text-muted-foreground">
                {order.type === "pickup" ? t("readyIn") : t("arrivesIn")}
              </p>
              <div className="mt-1 flex items-baseline gap-2" dir="ltr">
                <motion.span
                  key={`${remainMin}-${remainMax}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="gold-text font-display text-4xl"
                >
                  {remainMin}–{remainMax}
                </motion.span>
                <span className="text-xs text-muted-foreground">{t("minutes")}</span>
              </div>
            </div>
            <div className="text-end">
              <p className="text-[10px] tracking-luxe text-muted-foreground">
                {tx("الوصول المتوقع", "Expected at")}
              </p>
              <p className="mt-1 font-display text-xl" dir="ltr">
                {clock(order.createdAt + order.etaMin * 60_000, lang)} —{" "}
                {clock(order.createdAt + order.etaMax * 60_000, lang)}
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="relative mt-7 ps-8">
            <span className="absolute inset-y-2 start-3 w-px bg-border" />
            <motion.span
              className="absolute start-3 top-2 w-px"
              style={{ background: "var(--gold)" }}
              initial={{ height: 0 }}
              animate={{ height: `${Math.min(100, progress * 100)}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
            {stages.map((s, i) => {
              const Icon = ICONS[i] ?? Flame;
              const done = i <= activeStage;
              return (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 * i, duration: 0.5 }}
                  className="relative flex items-center justify-between gap-3 py-2.5"
                >
                  <span
                    className={`absolute -start-8 flex h-6 w-6 items-center justify-center rounded-full border ${
                      done ? "border-gold bg-gold text-primary-foreground" : "border-border bg-card text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                  </span>
                  <span className={`text-sm ${done ? "text-foreground" : "text-muted-foreground"}`}>
                    {s.label}
                    {i === activeStage && (
                      <motion.span
                        className="ms-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.4, repeat: Infinity }}
                      />
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground" dir="ltr">
                    {clock(s.at, lang)}
                  </span>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
            <span className="text-xs text-muted-foreground">{t("total")}</span>
            <span className="font-display text-2xl gold-text">{money(order.total)}</span>
          </div>

          <Tappable
            onClick={onClose}
            className="mt-5 w-full rounded-sm bg-gold px-6 py-3.5 text-[11px] tracking-luxe text-primary-foreground"
          >
            {t("closeEstimate")}
          </Tappable>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
