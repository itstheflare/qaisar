import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, Search } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Tappable } from "@/components/motion/Tappable";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { img } from "@/lib/images";
import { useApp } from "@/lib/store";
import type { MenuItem, Section } from "@/lib/types";

function ItemCard({ item, onOpen }: { item: MenuItem; onOpen: () => void }) {
  const { tx, money } = useApp();
  const min = Math.min(...item.variants.map((v) => v.price));
  const multi = item.variants.length > 1;

  return (
    <motion.button
      onClick={onOpen}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className="lux-card group flex w-full items-center gap-4 p-3 text-start"
    >
      <img
        src={img(item.image)}
        alt={tx(item.ar, item.en)}
        loading="lazy"
        width={96}
        height={96}
        className="h-20 w-20 shrink-0 rounded-sm object-cover transition-transform duration-700 group-hover:scale-105 md:h-24 md:w-24"
      />
      <div className="min-w-0 flex-1">
        <h4 className="font-display text-lg leading-tight text-foreground">{tx(item.ar, item.en)}</h4>
        {(item.descAr || item.descEn) && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {tx(item.descAr ?? "", item.descEn ?? "")}
          </p>
        )}
        <p className="mt-2 text-sm text-gold">
          {multi && <span className="me-1 text-[10px] tracking-luxe text-muted-foreground">{tx("من", "from")}</span>}
          {money(min)}
        </p>
      </div>
    </motion.button>
  );
}

function ItemDialog({ item, onClose }: { item: MenuItem | null; onClose: () => void }) {
  const { tx, money, addLine, t } = useApp();
  const [vid, setVid] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  const variant = item ? (item.variants.find((v) => v.id === vid) ?? item.variants[0]!) : null;

  return (
    <Dialog
      open={!!item}
      onOpenChange={(o) => {
        if (!o) {
          onClose();
          setVid(null);
          setQty(1);
        }
      }}
    >
      <DialogContent className="max-w-lg overflow-hidden border-border bg-card p-0">
        {item && variant && (
          <div>
            <div className="relative h-56 w-full">
              <img
                src={img(item.image)}
                alt={tx(item.ar, item.en)}
                className="h-full w-full object-cover"
                width={640}
                height={360}
              />
              <div className="absolute inset-0" style={{ background: "var(--gradient-fade)" }} />
              <h3 className="absolute bottom-4 start-6 end-6 font-display text-3xl text-foreground">
                {tx(item.ar, item.en)}
              </h3>
            </div>

            <div className="space-y-6 p-6">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {tx(
                  item.longAr ?? item.descAr ?? "يُحضّر عند الطلب في مطبخ القيصر بأجود المكونات الطازجة.",
                  item.longEn ?? item.descEn ?? "Prepared to order in the Al-Qaisar kitchen with the freshest ingredients.",
                )}
              </p>

              <div>
                <p className="text-[11px] tracking-luxe text-gold">{t("choosePortion")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {item.variants.map((v) => {
                    const active = v.id === variant.id;
                    return (
                      <Tappable
                        key={v.id}
                        onClick={() => setVid(v.id)}
                        className={`flex items-center justify-between rounded-sm border px-4 py-3 text-sm ${
                          active
                            ? "border-gold bg-gold/10 text-foreground"
                            : "border-border text-muted-foreground hover:border-gold/50"
                        }`}
                      >
                        <span>{tx(v.ar, v.en)}</span>
                        <span className="text-gold">{money(v.price)}</span>
                      </Tappable>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 rounded-sm border border-border px-3 py-2">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="minus">
                    <Minus className="h-4 w-4 text-muted-foreground hover:text-gold" />
                  </button>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={qty}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -10, opacity: 0 }}
                      className="w-6 text-center text-sm"
                    >
                      {qty}
                    </motion.span>
                  </AnimatePresence>
                  <button onClick={() => setQty(qty + 1)} aria-label="plus">
                    <Plus className="h-4 w-4 text-muted-foreground hover:text-gold" />
                  </button>
                </div>
                <Tappable
                  onClick={() => {
                    addLine(item, variant, qty);
                    toast.success(t("added"), { description: tx(item.ar, item.en) });
                    onClose();
                    setVid(null);
                    setQty(1);
                  }}
                  className="flex-1 rounded-sm bg-gold py-3 text-[11px] tracking-luxe text-primary-foreground"
                >
                  {t("addToOrder")} · {money(variant.price * qty)}
                </Tappable>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function MenuBrowser() {
  const { db, tx, t, lang } = useApp();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<MenuItem | null>(null);

  const sections = db.sections;
  const active: Section | undefined =
    sections.find((s) => s.id === activeId) ?? sections[0];

  const searching = query.trim().length > 0;
  const results = useMemo(() => {
    if (!searching) return [];
    const q = query.trim().toLowerCase();
    const out: MenuItem[] = [];
    for (const s of sections)
      for (const c of s.categories)
        for (const i of c.items)
          if (`${i.ar} ${i.en} ${c.ar} ${c.en}`.toLowerCase().includes(q)) out.push(i);
    return out.slice(0, 60);
  }, [query, sections, searching]);

  return (
    <section id="menu" className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal className="text-center">
        <p className="text-[11px] tracking-luxe text-gold">{t("menu")}</p>
        <h2 className="mt-3 font-display text-4xl md:text-6xl">
          {tx("قائمة القيصر", "The Qaisar List")}
        </h2>
        <div className="mx-auto mt-6 hairline max-w-40" />
      </Reveal>

      <div className="mx-auto mt-10 flex max-w-md items-center gap-3 rounded-sm border border-border bg-card/60 px-4 py-3">
        <Search className="h-4 w-4 text-gold" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search")}
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {!searching && (
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {sections.map((s) => (
            <Tappable
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className={`rounded-sm border px-5 py-2.5 text-[11px] tracking-luxe ${
                active?.id === s.id
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-border text-muted-foreground hover:border-gold/50 hover:text-foreground"
              }`}
            >
              {tx(s.ar, s.en)}
            </Tappable>
          ))}
        </div>
      )}

      {searching ? (
        <div className="mt-12">
          {results.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground">{t("noResults")}</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {results.map((i) => (
                <ItemCard key={i.id} item={i} onOpen={() => setOpen(i)} />
              ))}
            </div>
          )}
        </div>
      ) : (
        active && (
          <motion.div
            key={active.id + lang}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 space-y-16"
          >
            {active.categories.map((c) => (
              <Reveal key={c.id} dir="blur">
                <div className="mb-6 flex items-center gap-4">
                  <img
                    src={img(c.image)}
                    alt={tx(c.ar, c.en)}
                    loading="lazy"
                    width={64}
                    height={64}
                    className="h-14 w-14 rounded-full border border-gold/30 object-cover"
                  />
                  <div>
                    <h3 className="font-display text-2xl md:text-3xl">{tx(c.ar, c.en)}</h3>
                    <p className="text-[10px] tracking-luxe text-muted-foreground">
                      {c.items.length} {t("items")}
                    </p>
                  </div>
                  <div className="hairline hidden flex-1 md:block" />
                </div>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {c.items.map((i) => (
                    <ItemCard key={i.id} item={i} onOpen={() => setOpen(i)} />
                  ))}
                </div>
              </Reveal>
            ))}
          </motion.div>
        )
      )}

      <ItemDialog item={open} onClose={() => setOpen(null)} />
    </section>
  );
}
