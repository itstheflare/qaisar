import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Lock, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Tappable } from "@/components/motion/Tappable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ADMIN_SESSION_KEY } from "@/lib/admin";
import { img } from "@/lib/images";
import { STATUS_LABEL } from "@/lib/i18n";
import {
  adminDeleteOrder,
  adminOrders,
  adminSetStatus,
  resetContentFn,
  saveContent,
  verifyAdmin,
} from "@/lib/site.functions";
import { useApp } from "@/lib/store";
import type {
  Category,
  MenuItem,
  Order,
  OrderStatus,
  Section,
  SiteContent,
  Variant,
} from "@/lib/types";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel — Al-Qaisar" },
      {
        name: "description",
        content: "Private Al-Qaisar control panel for orders, menu, texts, phones and timing.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin Panel — Al-Qaisar" },
      { property: "og:description", content: "Private control panel for the whole site." },
    ],
  }),
  component: AdminPage,
});

const FIELD =
  "w-full rounded-sm border border-border bg-card/60 px-3 py-2 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-gold focus:bg-gold/5";

const STATUSES: OrderStatus[] = ["new", "preparing", "ready", "delivering", "done", "cancelled"];

let n = 0;
const nid = (p: string) => `${p}${Date.now()}${++n}`;

function AdminPage() {
  const { t, tx } = useApp();
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (saved) setAuthed(saved);
  }, []);

  async function login() {
    setBusy(true);
    try {
      await verifyAdmin({ data: { password: pw } });
      sessionStorage.setItem(ADMIN_SESSION_KEY, pw);
      setAuthed(pw);
    } catch {
      toast.error(t("wrongPassword"));
    } finally {
      setBusy(false);
    }
  }

  if (!authed) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <main className="flex min-h-screen items-center justify-center px-5">
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lux-card w-full max-w-sm p-8 text-center"
          >
            <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 3, repeat: Infinity }}>
              <Lock className="mx-auto h-6 w-6 text-gold" />
            </motion.div>
            <h1 className="mt-5 font-display text-3xl">{tx("لوحة الإدارة", "Admin Panel")}</h1>
            <div className="mx-auto mt-4 hairline max-w-24" />
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void login();
              }}
              placeholder={t("password")}
              className={`${FIELD} mt-6 text-center`}
            />
            <Tappable
              onClick={() => void login()}
              disabled={busy}
              className="mt-4 w-full rounded-sm bg-gold py-3 text-[11px] tracking-luxe text-primary-foreground disabled:opacity-60"
            >
              {busy ? "…" : t("login")}
            </Tappable>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <AdminDashboard
      password={authed}
      onLogout={() => {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        setAuthed(null);
      }}
    />
  );
}

function AdminDashboard({ password, onLogout }: { password: string; onLogout: () => void }) {
  const { db, t, tx, refreshContent } = useApp();
  const [draft, setDraft] = useState<SiteContent>(db);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Adopt cloud updates while there are no unsaved local edits.
  useEffect(() => {
    if (!dirty) setDraft(db);
  }, [db, dirty]);

  const patch = (fn: (d: SiteContent) => SiteContent) => {
    setDirty(true);
    setDraft((prev) => fn(prev));
  };

  async function save() {
    setSaving(true);
    try {
      await saveContent({ data: { password, content: draft } });
      setDirty(false);
      refreshContent();
      toast.success(t("saved"));
    } catch {
      toast.error(t("saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  async function resetAll() {
    setSaving(true);
    try {
      await resetContentFn({ data: { password } });
      setDirty(false);
      refreshContent();
      toast.success(t("reset"));
    } catch {
      toast.error(t("saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen pb-28">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-28 md:px-8 md:pt-36">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-luxe text-gold">{tx("لوحة التحكم", "Control Panel")}</p>
            <h1 className="mt-2 font-display text-4xl md:text-5xl">{tx("القيصر", "Al-Qaisar")}</h1>
            <p className="mt-2 text-xs text-muted-foreground">
              {tx(
                "أي تعديل تحفظه يظهر فوراً لكل زائر على الموقع.",
                "Every saved change appears instantly for every visitor.",
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Tappable
              onClick={() => void resetAll()}
              className="rounded-sm border border-border px-5 py-2.5 text-[11px] tracking-luxe text-muted-foreground hover:border-destructive hover:text-destructive"
            >
              {t("reset")}
            </Tappable>
            <Tappable
              onClick={onLogout}
              className="rounded-sm border border-border px-5 py-2.5 text-[11px] tracking-luxe text-muted-foreground hover:border-gold hover:text-gold"
            >
              {t("logout")}
            </Tappable>
          </div>
        </Reveal>

        <Tabs defaultValue="orders" className="mt-10">
          <TabsList className="flex flex-wrap bg-secondary/60">
            <TabsTrigger value="orders">{t("orders")}</TabsTrigger>
            <TabsTrigger value="menu">{t("menuEditor")}</TabsTrigger>
            <TabsTrigger value="texts">{t("texts")}</TabsTrigger>
            <TabsTrigger value="phones">{t("phones")}</TabsTrigger>
            <TabsTrigger value="timing">{t("timing")}</TabsTrigger>
            <TabsTrigger value="settings">{t("settings")}</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-8">
            <OrdersBoard password={password} />
          </TabsContent>
          <TabsContent value="menu" className="mt-8">
            <MenuEditor draft={draft} patch={patch} />
          </TabsContent>
          <TabsContent value="texts" className="mt-8">
            <TextsEditor draft={draft} patch={patch} />
          </TabsContent>
          <TabsContent value="phones" className="mt-8">
            <PhonesEditor draft={draft} patch={patch} />
          </TabsContent>
          <TabsContent value="timing" className="mt-8">
            <TimingEditor draft={draft} patch={patch} />
          </TabsContent>
          <TabsContent value="settings" className="mt-8">
            <SettingsEditor draft={draft} patch={patch} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Sticky save bar */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 90 }}
            animate={{ y: 0 }}
            exit={{ y: 90 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="fixed inset-x-0 bottom-0 z-50 border-t border-gold/30 bg-card/95 backdrop-blur-md"
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-8">
              <span className="text-xs text-muted-foreground">
                {tx("لديك تعديلات غير محفوظة", "You have unsaved changes")}
              </span>
              <Tappable
                onClick={() => void save()}
                disabled={saving}
                className="flex items-center gap-2 rounded-sm bg-gold px-7 py-3 text-[11px] tracking-luxe text-primary-foreground disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "…" : t("save")}
              </Tappable>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Orders ─────────────────────────────────────────────── */

function OrdersBoard({ password }: { password: string }) {
  const { t, tx, money, lang } = useApp();
  const q = useQuery({
    queryKey: ["admin-orders"],
    queryFn: () => adminOrders({ data: { password } }),
    refetchInterval: 15_000,
  });
  const orders = (q.data ?? []) as Order[];

  async function setStatus(id: string, status: OrderStatus) {
    await adminSetStatus({ data: { password, id, status } });
    void q.refetch();
  }

  async function remove(id: string) {
    await adminDeleteOrder({ data: { password, id } });
    void q.refetch();
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-[11px] tracking-luxe text-gold">
          {orders.length} {t("orders")}
        </p>
        <button
          className="press rounded-sm border border-border p-2.5 text-muted-foreground hover:border-gold hover:text-gold"
          onClick={() => void q.refetch()}
          aria-label="refresh"
        >
          <RefreshCw className={`h-4 w-4 ${q.isFetching ? "animate-spin" : ""}`} />
        </button>
      </div>

      {orders.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("noOrders")}</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o, idx) => (
            <Reveal key={o.id} delay={Math.min(idx, 6) * 0.04}>
              <div className="lux-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-2xl">
                      #{o.code} · {o.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
                      {o.phone} · {t(o.type)} ·{" "}
                      {new Date(o.createdAt).toLocaleString(lang === "ar" ? "ar-EG" : "en-GB")}
                    </p>
                    {o.address && <p className="mt-1 text-xs text-muted-foreground">{o.address}</p>}
                    {o.notes && <p className="mt-1 text-xs text-gold">{o.notes}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("arrivesIn")}: {o.etaMin}–{o.etaMax} {t("minutes")}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="font-display text-2xl gold-text">{money(o.total)}</p>
                    <button
                      onClick={() => void remove(o.id)}
                      className="press mt-2 inline-flex items-center gap-1 text-[10px] tracking-luxe text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> {t("remove")}
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-1 border-t border-border pt-4">
                  {o.lines.map((l) => (
                    <p key={l.key} className="text-xs text-muted-foreground">
                      {l.qty}× {tx(l.ar, l.en)} — {tx(l.variantAr, l.variantEn)} · {money(l.price * l.qty)}
                    </p>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <Tappable
                      key={s}
                      onClick={() => void setStatus(o.id, s)}
                      className={`rounded-sm border px-4 py-2 text-[10px] tracking-luxe ${
                        o.status === s
                          ? "border-gold bg-gold text-primary-foreground"
                          : "border-border text-muted-foreground hover:border-gold/50 hover:text-gold"
                      }`}
                    >
                      {STATUS_LABEL[s][lang]}
                    </Tappable>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Shared editor props ────────────────────────────────── */

type Patch = (fn: (d: SiteContent) => SiteContent) => void;
interface EditorProps {
  draft: SiteContent;
  patch: Patch;
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] tracking-luxe text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

/* ── Menu editor ────────────────────────────────────────── */

function MenuEditor({ draft, patch }: EditorProps) {
  const { t, tx } = useApp();
  const [openSec, setOpenSec] = useState<string | null>(null);
  const [openCat, setOpenCat] = useState<string | null>(null);

  const mutate = (fn: (sections: Section[]) => Section[]) =>
    patch((prev) => ({ ...prev, sections: fn(prev.sections) }));

  const patchSection = (sid: string, p: Partial<Section>) =>
    mutate((secs) => secs.map((s) => (s.id === sid ? { ...s, ...p } : s)));

  const patchCategory = (sid: string, cid: string, p: Partial<Category>) =>
    mutate((secs) =>
      secs.map((s) =>
        s.id === sid
          ? { ...s, categories: s.categories.map((c) => (c.id === cid ? { ...c, ...p } : c)) }
          : s,
      ),
    );

  const patchCategoryItems = (sid: string, cid: string, fn: (items: MenuItem[]) => MenuItem[]) =>
    mutate((secs) =>
      secs.map((s) =>
        s.id === sid
          ? { ...s, categories: s.categories.map((c) => (c.id === cid ? { ...c, items: fn(c.items) } : c)) }
          : s,
      ),
    );

  const patchItem = (sid: string, cid: string, iid: string, p: Partial<MenuItem>) =>
    patchCategoryItems(sid, cid, (items) => items.map((i) => (i.id === iid ? { ...i, ...p } : i)));

  const patchVariants = (sid: string, cid: string, iid: string, fn: (v: Variant[]) => Variant[]) =>
    patchCategoryItems(sid, cid, (items) =>
      items.map((i) => (i.id === iid ? { ...i, variants: fn(i.variants) } : i)),
    );

  return (
    <div className="space-y-4">
      <Tappable
        onClick={() =>
          mutate((secs) => [
            ...secs,
            { id: nid("s"), ar: "قسم جديد", en: "New Section", image: "grills", categories: [] },
          ])
        }
        className="flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-[10px] tracking-luxe text-primary-foreground"
      >
        <Plus className="h-3.5 w-3.5" /> {t("addSection")}
      </Tappable>

      {draft.sections.map((sec) => (
        <div key={sec.id} className="lux-card p-5">
          <div className="flex items-center gap-4">
            <img src={img(sec.image)} alt="" className="h-14 w-14 rounded-sm object-cover" />
            <button
              onClick={() => setOpenSec(openSec === sec.id ? null : sec.id)}
              className="flex flex-1 items-center justify-between text-start"
            >
              <span className="font-display text-2xl">{tx(sec.ar, sec.en)}</span>
              <ChevronDown
                className={`h-4 w-4 text-gold transition-transform duration-300 ${openSec === sec.id ? "rotate-180" : ""}`}
              />
            </button>
            <button
              className="press"
              onClick={() => mutate((secs) => secs.filter((s) => s.id !== sec.id))}
              aria-label="delete section"
            >
              <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {openSec === sec.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-5 space-y-5">
                  <div className="grid gap-3 md:grid-cols-2">
                    <Labeled label={t("nameAr")}>
                      <input className={FIELD} value={sec.ar} onChange={(e) => patchSection(sec.id, { ar: e.target.value })} />
                    </Labeled>
                    <Labeled label={t("nameEn")}>
                      <input className={FIELD} value={sec.en} onChange={(e) => patchSection(sec.id, { en: e.target.value })} />
                    </Labeled>
                    <Labeled label={t("descAr")}>
                      <input className={FIELD} value={sec.descAr ?? ""} onChange={(e) => patchSection(sec.id, { descAr: e.target.value })} />
                    </Labeled>
                    <Labeled label={t("descEn")}>
                      <input className={FIELD} value={sec.descEn ?? ""} onChange={(e) => patchSection(sec.id, { descEn: e.target.value })} />
                    </Labeled>
                    <div className="md:col-span-2">
                      <Labeled label={t("image")}>
                        <input className={FIELD} value={sec.image ?? ""} onChange={(e) => patchSection(sec.id, { image: e.target.value })} />
                      </Labeled>
                    </div>
                  </div>

                  <Tappable
                    onClick={() =>
                      patchSection(sec.id, {
                        categories: [
                          ...sec.categories,
                          { id: nid("c"), ar: "مجموعة", en: "Category", image: sec.image ?? "grills", items: [] },
                        ],
                      })
                    }
                    className="flex items-center gap-2 rounded-sm border border-gold/50 px-4 py-2 text-[10px] tracking-luxe text-gold"
                  >
                    <Plus className="h-3.5 w-3.5" /> {t("addCategory")}
                  </Tappable>

                  {sec.categories.map((c) => (
                    <div key={c.id} className="rounded-sm border border-border p-4">
                      <div className="flex items-center gap-3">
                        <img src={img(c.image)} alt="" className="h-10 w-10 rounded-sm object-cover" />
                        <button
                          onClick={() => setOpenCat(openCat === c.id ? null : c.id)}
                          className="flex flex-1 items-center justify-between text-start"
                        >
                          <span className="font-display text-xl">{tx(c.ar, c.en)}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-gold transition-transform duration-300 ${openCat === c.id ? "rotate-180" : ""}`}
                          />
                        </button>
                        <button
                          className="press"
                          onClick={() =>
                            patchSection(sec.id, { categories: sec.categories.filter((x) => x.id !== c.id) })
                          }
                          aria-label="delete category"
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>

                      <AnimatePresence initial={false}>
                        {openCat === c.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 space-y-4">
                              <div className="grid gap-3 md:grid-cols-3">
                                <input className={FIELD} value={c.ar} placeholder={t("nameAr")} onChange={(e) => patchCategory(sec.id, c.id, { ar: e.target.value })} />
                                <input className={FIELD} value={c.en} placeholder={t("nameEn")} onChange={(e) => patchCategory(sec.id, c.id, { en: e.target.value })} />
                                <input className={FIELD} value={c.image ?? ""} placeholder={t("image")} onChange={(e) => patchCategory(sec.id, c.id, { image: e.target.value })} />
                              </div>

                              <Tappable
                                onClick={() =>
                                  patchCategoryItems(sec.id, c.id, (items) => [
                                    ...items,
                                    {
                                      id: nid("i"),
                                      ar: "صنف جديد",
                                      en: "New Item",
                                      image: c.image ?? "grills",
                                      variants: [{ id: nid("v"), ar: "عادي", en: "Regular", price: 0 }],
                                    },
                                  ])
                                }
                                className="flex items-center gap-2 rounded-sm border border-gold/50 px-4 py-2 text-[10px] tracking-luxe text-gold"
                              >
                                <Plus className="h-3.5 w-3.5" /> {t("addItem")}
                              </Tappable>

                              {c.items.map((i) => (
                                <div key={i.id} className="rounded-sm border border-border/70 bg-secondary/20 p-4">
                                  <div className="flex items-start gap-3">
                                    <img src={img(i.image)} alt="" className="h-14 w-14 rounded-sm object-cover" />
                                    <div className="grid flex-1 gap-2 md:grid-cols-2">
                                      <input className={FIELD} value={i.ar} placeholder={t("nameAr")} onChange={(e) => patchItem(sec.id, c.id, i.id, { ar: e.target.value })} />
                                      <input className={FIELD} value={i.en} placeholder={t("nameEn")} onChange={(e) => patchItem(sec.id, c.id, i.id, { en: e.target.value })} />
                                      <input className={FIELD} value={i.descAr ?? ""} placeholder={t("descAr")} onChange={(e) => patchItem(sec.id, c.id, i.id, { descAr: e.target.value })} />
                                      <input className={FIELD} value={i.descEn ?? ""} placeholder={t("descEn")} onChange={(e) => patchItem(sec.id, c.id, i.id, { descEn: e.target.value })} />
                                      <textarea className={`${FIELD} md:col-span-2`} value={i.longAr ?? ""} placeholder={t("longAr")} onChange={(e) => patchItem(sec.id, c.id, i.id, { longAr: e.target.value })} />
                                      <textarea className={`${FIELD} md:col-span-2`} value={i.longEn ?? ""} placeholder={t("longEn")} onChange={(e) => patchItem(sec.id, c.id, i.id, { longEn: e.target.value })} />
                                      <input className={`${FIELD} md:col-span-2`} value={i.image ?? ""} placeholder={t("image")} onChange={(e) => patchItem(sec.id, c.id, i.id, { image: e.target.value })} />
                                    </div>
                                    <button
                                      className="press"
                                      onClick={() => patchCategoryItems(sec.id, c.id, (items) => items.filter((x) => x.id !== i.id))}
                                      aria-label="delete item"
                                    >
                                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                    </button>
                                  </div>

                                  <div className="mt-3 space-y-2">
                                    {i.variants.map((v) => (
                                      <div key={v.id} className="flex flex-wrap items-center gap-2">
                                        <input className={`${FIELD} flex-1`} value={v.ar} placeholder={t("nameAr")} onChange={(e) => patchVariants(sec.id, c.id, i.id, (vs) => vs.map((x) => (x.id === v.id ? { ...x, ar: e.target.value } : x)))} />
                                        <input className={`${FIELD} flex-1`} value={v.en} placeholder={t("nameEn")} onChange={(e) => patchVariants(sec.id, c.id, i.id, (vs) => vs.map((x) => (x.id === v.id ? { ...x, en: e.target.value } : x)))} />
                                        <input
                                          className={`${FIELD} w-28`}
                                          type="number"
                                          value={v.price}
                                          placeholder={t("price")}
                                          onChange={(e) =>
                                            patchVariants(sec.id, c.id, i.id, (vs) =>
                                              vs.map((x) => (x.id === v.id ? { ...x, price: Number(e.target.value) || 0 } : x)),
                                            )
                                          }
                                        />
                                        <button
                                          className="press"
                                          onClick={() => patchVariants(sec.id, c.id, i.id, (vs) => vs.filter((x) => x.id !== v.id))}
                                          aria-label="delete variant"
                                        >
                                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                        </button>
                                      </div>
                                    ))}
                                    <Tappable
                                      onClick={() =>
                                        patchVariants(sec.id, c.id, i.id, (vs) => [
                                          ...vs,
                                          { id: nid("v"), ar: "حجم", en: "Size", price: 0 },
                                        ])
                                      }
                                      className="flex items-center gap-2 text-[10px] tracking-luxe text-gold"
                                    >
                                      <Plus className="h-3 w-3" /> {t("addVariant")}
                                    </Tappable>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

/* ── Texts editor: every sentence on the site ───────────── */

function TextsEditor({ draft, patch }: EditorProps) {
  const { tx } = useApp();
  const keys = useMemo(() => Object.keys(draft.settings.copy ?? {}), [draft.settings.copy]);

  const setCopy = (key: string, lang: "ar" | "en", value: string) =>
    patch((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        copy: {
          ...prev.settings.copy,
          [key]: {
            ar: prev.settings.copy[key]?.ar ?? "",
            en: prev.settings.copy[key]?.en ?? "",
            [lang]: value,
          },
        },
      },
    }));

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        {tx(
          "كل نص ظاهر على الموقع قابل للتعديل من هنا، بالعربية والإنجليزية.",
          "Every sentence shown on the site is editable here, in Arabic and English.",
        )}
      </p>
      {keys.map((k, i) => (
        <Reveal key={k} delay={Math.min(i, 8) * 0.03}>
          <div className="lux-card grid gap-3 p-5 md:grid-cols-2">
            <p className="text-[10px] tracking-luxe text-gold md:col-span-2">{k}</p>
            <textarea
              className={`${FIELD} min-h-20`}
              dir="rtl"
              value={draft.settings.copy[k]?.ar ?? ""}
              onChange={(e) => setCopy(k, "ar", e.target.value)}
            />
            <textarea
              className={`${FIELD} min-h-20`}
              dir="ltr"
              value={draft.settings.copy[k]?.en ?? ""}
              onChange={(e) => setCopy(k, "en", e.target.value)}
            />
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ── Phones editor ──────────────────────────────────────── */

function PhonesEditor({ draft, patch }: EditorProps) {
  const { t, tx } = useApp();
  const phones = draft.settings.phones;

  const setPhones = (fn: (p: typeof phones) => typeof phones) =>
    patch((prev) => ({ ...prev, settings: { ...prev.settings, phones: fn(prev.settings.phones) } }));

  return (
    <div className="space-y-4">
      <Tappable
        onClick={() =>
          setPhones((p) => [
            ...p,
            { id: nid("p"), label: "خط جديد", labelEn: "New line", number: "", note: "", noteEn: "", whatsapp: false },
          ])
        }
        className="flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-[10px] tracking-luxe text-primary-foreground"
      >
        <Plus className="h-3.5 w-3.5" /> {t("add")}
      </Tappable>

      {phones.map((p) => (
        <div key={p.id} className="lux-card grid gap-3 p-5 md:grid-cols-2">
          <Labeled label={`${t("label")} (AR)`}>
            <input className={FIELD} value={p.label} onChange={(e) => setPhones((ps) => ps.map((x) => (x.id === p.id ? { ...x, label: e.target.value } : x)))} />
          </Labeled>
          <Labeled label={`${t("label")} (EN)`}>
            <input className={FIELD} value={p.labelEn ?? ""} onChange={(e) => setPhones((ps) => ps.map((x) => (x.id === p.id ? { ...x, labelEn: e.target.value } : x)))} />
          </Labeled>
          <Labeled label={t("number")}>
            <input className={FIELD} dir="ltr" value={p.number} onChange={(e) => setPhones((ps) => ps.map((x) => (x.id === p.id ? { ...x, number: e.target.value } : x)))} />
          </Labeled>
          <Labeled label="WhatsApp">
            <button
              onClick={() => setPhones((ps) => ps.map((x) => (x.id === p.id ? { ...x, whatsapp: !x.whatsapp } : x)))}
              className={`press w-full rounded-sm border px-4 py-2 text-[10px] tracking-luxe ${
                p.whatsapp ? "border-gold bg-gold/10 text-gold" : "border-border text-muted-foreground"
              }`}
            >
              {p.whatsapp ? tx("مفعّل", "Enabled") : tx("غير مفعّل", "Disabled")}
            </button>
          </Labeled>
          <Labeled label={`${t("notes")} (AR)`}>
            <input className={FIELD} value={p.note ?? ""} onChange={(e) => setPhones((ps) => ps.map((x) => (x.id === p.id ? { ...x, note: e.target.value } : x)))} />
          </Labeled>
          <Labeled label={`${t("notes")} (EN)`}>
            <input className={FIELD} value={p.noteEn ?? ""} onChange={(e) => setPhones((ps) => ps.map((x) => (x.id === p.id ? { ...x, noteEn: e.target.value } : x)))} />
          </Labeled>
          <button
            onClick={() => setPhones((ps) => ps.filter((x) => x.id !== p.id))}
            className="press inline-flex items-center gap-1 text-[10px] tracking-luxe text-muted-foreground hover:text-destructive md:col-span-2"
          >
            <Trash2 className="h-3.5 w-3.5" /> {t("remove")}
          </button>
        </div>
      ))}
    </div>
  );
}

/* ── Timing editor ──────────────────────────────────────── */

function TimingEditor({ draft, patch }: EditorProps) {
  const { t, tx } = useApp();
  const s = draft.settings;
  const set = (k: keyof typeof s, v: number) =>
    patch((prev) => ({ ...prev, settings: { ...prev.settings, [k]: v } }));

  const rows: Array<[keyof typeof s, string]> = [
    ["prepMin", tx("أقل وقت تحضير", "Prep minimum")],
    ["prepMax", tx("أقصى وقت تحضير", "Prep maximum")],
    ["deliveryMin", tx("أقل وقت توصيل", "Delivery minimum")],
    ["deliveryMax", tx("أقصى وقت توصيل", "Delivery maximum")],
    ["pickupMin", tx("أقل وقت استلام", "Pickup minimum")],
    ["pickupMax", tx("أقصى وقت استلام", "Pickup maximum")],
  ];

  return (
    <div className="lux-card grid gap-4 p-6 md:grid-cols-2">
      <p className="text-xs text-muted-foreground md:col-span-2">
        {tx(
          "هذه الأرقام تُبنى عليها نافذة الوقت المتوقع التي تظهر للعميل بعد الطلب (بالدقائق).",
          "These minutes drive the live estimate popup the customer sees after ordering.",
        )}
      </p>
      {rows.map(([k, label]) => (
        <Labeled key={String(k)} label={`${label} · ${t("minutes")}`}>
          <input
            className={FIELD}
            type="number"
            value={s[k] as number}
            onChange={(e) => set(k, Number(e.target.value) || 0)}
          />
        </Labeled>
      ))}
    </div>
  );
}

/* ── Settings editor ────────────────────────────────────── */

function SettingsEditor({ draft, patch }: EditorProps) {
  const { t, tx } = useApp();
  const s = draft.settings;
  const set = (k: keyof typeof s, v: string) =>
    patch((prev) => ({ ...prev, settings: { ...prev.settings, [k]: v } }));

  const rows: Array<[keyof typeof s, string]> = [
    ["brandAr", tx("اسم المطعم (عربي)", "Brand (AR)")],
    ["brandEn", tx("اسم المطعم (إنجليزي)", "Brand (EN)")],
    ["taglineAr", tx("الشعار (عربي)", "Tagline (AR)")],
    ["taglineEn", tx("الشعار (إنجليزي)", "Tagline (EN)")],
    ["addressAr", tx("العنوان (عربي)", "Address (AR)")],
    ["addressEn", tx("العنوان (إنجليزي)", "Address (EN)")],
    ["hoursAr", tx("المواعيد (عربي)", "Hours (AR)")],
    ["hoursEn", tx("المواعيد (إنجليزي)", "Hours (EN)")],
    ["whatsapp", "WhatsApp"],
    ["facebook", "Facebook"],
    ["instagram", "Instagram"],
    ["currencyAr", tx("العملة (عربي)", "Currency (AR)")],
    ["currencyEn", tx("العملة (إنجليزي)", "Currency (EN)")],
    ["heroImage", tx("صورة الواجهة", "Hero image")],
    ["mapUrl", tx("رابط الخريطة", "Map URL")],
  ];

  return (
    <div className="lux-card grid gap-4 p-6 md:grid-cols-2">
      {rows.map(([k, label]) => (
        <Labeled key={String(k)} label={label}>
          <input className={FIELD} value={(s[k] as string) ?? ""} onChange={(e) => set(k, e.target.value)} />
        </Labeled>
      ))}
      <p className="text-[10px] text-muted-foreground md:col-span-2">
        {t("image")}: hero · grills · trays · tagines · pizza · juices
      </p>
    </div>
  );
}
