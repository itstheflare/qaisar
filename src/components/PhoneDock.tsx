import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, PhoneCall, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Tappable } from "@/components/motion/Tappable";
import { Reveal, RevealItem, RevealList } from "@/components/motion/Reveal";
import { useApp } from "@/lib/store";
import type { PhoneEntry } from "@/lib/types";

const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;

/** Digits engraved on a brass plate, each one animating in on reveal. */
function Digits({ number }: { number: string }) {
  return (
    <span className="flex items-center gap-[3px] font-display text-2xl tracking-[0.14em] md:text-3xl" dir="ltr">
      {number.split("").map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          initial={{ opacity: 0, y: 12, rotateX: -70 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.035, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={ch === " " ? "w-2" : "gold-text"}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

function PhonePlate({ phone }: { phone: PhoneEntry }) {
  const { tx, t } = useApp();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(phone.number);
      setCopied(true);
      toast.success(t("copied"));
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error(phone.number);
    }
  }

  return (
    <motion.div
      whileHover={{ y: -6, rotateX: 4, rotateY: -3 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="phone-plate group relative"
      style={{ transformPerspective: 900 }}
    >
      {/* pulsing dial ring */}
      <span className="phone-ring" aria-hidden />

      <div className="relative flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] tracking-luxe text-muted-foreground">
            {tx(phone.label, phone.labelEn || phone.label)}
          </p>
          <a href={tel(phone.number)} className="mt-2 block">
            <Digits number={phone.number} />
          </a>
          {(phone.note || phone.noteEn) && (
            <p className="mt-2 text-xs text-muted-foreground">
              {tx(phone.note ?? "", phone.noteEn ?? phone.note ?? "")}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center gap-2">
          <Tappable
            as="a"
            {...{ href: tel(phone.number) }}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 text-gold transition-colors hover:bg-gold hover:text-primary-foreground"
            aria-label={t("callNow")}
          >
            <motion.span
              animate={{ rotate: [0, -14, 14, -8, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2.4 }}
            >
              <PhoneCall className="h-4 w-4" />
            </motion.span>
          </Tappable>
          <Tappable
            onClick={copy}
            lift={-2}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-gold hover:text-gold"
            aria-label={t("copyNumber")}
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span key="c" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                  <Check className="h-3.5 w-3.5" />
                </motion.span>
              ) : (
                <motion.span key="k" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                  <Copy className="h-3.5 w-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </Tappable>
        </div>
      </div>

      {phone.whatsapp && (
        <span className="mt-4 inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[10px] tracking-luxe text-gold">
          WhatsApp
        </span>
      )}
    </motion.div>
  );
}

/** Contact section phone board. */
export function PhoneBoard() {
  const { db, c, t } = useApp();
  return (
    <div>
      <Reveal className="text-center">
        <p className="text-[11px] tracking-luxe text-gold">{c("phonesTitle")}</p>
        <h3 className="mt-3 font-display text-3xl md:text-4xl">{t("callUs")}</h3>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">{c("phonesBlurb")}</p>
      </Reveal>
      <RevealList className="mt-10 grid gap-5 md:grid-cols-2">
        {db.settings.phones.map((p) => (
          <RevealItem key={p.id}>
            <PhonePlate phone={p} />
          </RevealItem>
        ))}
      </RevealList>
    </div>
  );
}

/** Floating dial that fans the numbers out in an arc. */
export function FloatingDial() {
  const { db, tx } = useApp();
  const [open, setOpen] = useState(false);
  const phones = db.settings.phones.slice(0, 4);

  return (
    <div className="fixed bottom-6 end-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open &&
          phones.map((p, i) => (
            <motion.a
              key={p.id}
              href={tel(p.number)}
              initial={{ opacity: 0, scale: 0.5, x: 30, y: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, x: 30, y: 20 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 320, damping: 22 }}
              className="flex items-center gap-3 rounded-full border border-gold/40 bg-card/95 px-4 py-2 text-xs shadow-[var(--shadow-lux)] backdrop-blur"
            >
              <span className="text-muted-foreground">{tx(p.label, p.labelEn || p.label)}</span>
              <span dir="ltr" className="gold-text font-display text-base">
                {p.number}
              </span>
            </motion.a>
          ))}
      </AnimatePresence>

      <Tappable
        onClick={() => setOpen((o) => !o)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gold text-primary-foreground shadow-[var(--shadow-gold)]"
        aria-label="Call us"
      >
        <motion.span animate={{ rotate: open ? 135 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
          {open ? <X className="h-5 w-5" /> : <PhoneCall className="h-5 w-5" />}
        </motion.span>
        {!open && (
          <motion.span
            className="absolute inset-0 rounded-full border border-gold"
            animate={{ scale: [1, 1.5], opacity: [0.7, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <Plus className="hidden" />
      </Tappable>
    </div>
  );
}
