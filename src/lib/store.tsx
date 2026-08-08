import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { seedDB } from "./menu-data";
import { fetchContent, submitOrder } from "./site.functions";
import { DICT, type DictKey } from "./i18n";
import type { MenuItem, Order, OrderLine, SiteContent, Lang, Variant } from "./types";

const CART_KEY = "qaisar-cart-v2";
const LANG_KEY = "qaisar-lang";

const seed = seedDB();
export const SEED_CONTENT: SiteContent = {
  version: seed.version,
  sections: seed.sections,
  settings: seed.settings,
};

export const contentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => fetchContent(),
  staleTime: 15_000,
});

interface Ctx {
  db: SiteContent;
  loading: boolean;
  refreshContent: () => void;
  cart: OrderLine[];
  addLine: (item: MenuItem, variant: Variant, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  placeOrder: (info: {
    name: string;
    phone: string;
    address: string;
    notes: string;
    type: "delivery" | "pickup";
  }) => Promise<Order>;
  lang: Lang;
  setLang: (l: Lang) => void;
  dir: "rtl" | "ltr";
  t: (k: DictKey) => string;
  tx: (ar: string, en: string) => string;
  /** Editable copy block by key. */
  c: (key: string, fallbackAr?: string, fallbackEn?: string) => string;
  money: (n: number) => string;
  hydrated: boolean;
}

const AppCtx = createContext<Ctx | null>(null);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ ...contentQuery, placeholderData: SEED_CONTENT });
  const db = (data ?? SEED_CONTENT) as SiteContent;

  const [cart, setCart] = useState<OrderLine[]>([]);
  const [lang, setLangState] = useState<Lang>("ar");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(read<OrderLine[]>(CART_KEY, []));
    setLangState(read<Lang>(LANG_KEY, "ar"));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(LANG_KEY, JSON.stringify(lang));
  }, [lang, hydrated]);

  const refreshContent = useCallback(() => {
    void qc.invalidateQueries({ queryKey: contentQuery.queryKey });
  }, [qc]);

  // Live sync: any admin save instantly reaches every open visitor.
  useEffect(() => {
    const channel = supabase
      .channel("site-content-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "site_content" }, () => {
        void qc.invalidateQueries({ queryKey: contentQuery.queryKey });
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [qc]);

  const addLine = useCallback((item: MenuItem, variant: Variant, qty = 1) => {
    const key = `${item.id}:${variant.id}`;
    setCart((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l));
      return [
        ...prev,
        {
          key,
          itemId: item.id,
          ar: item.ar,
          en: item.en,
          variantAr: variant.ar,
          variantEn: variant.en,
          price: variant.price,
          qty,
          image: item.image,
        },
      ];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l)),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotal = useMemo(() => cart.reduce((s, l) => s + l.price * l.qty, 0), [cart]);
  const cartCount = useMemo(() => cart.reduce((s, l) => s + l.qty, 0), [cart]);

  const placeOrder: Ctx["placeOrder"] = useCallback(
    async (info) => {
      const order = await submitOrder({ data: { ...info, lines: cart } });
      setCart([]);
      return order as Order;
    },
    [cart],
  );

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const dir = lang === "ar" ? "rtl" : "ltr";
  const t = useCallback((k: DictKey) => DICT[k][lang], [lang]);
  const tx = useCallback((ar: string, en: string) => (lang === "ar" ? ar : en), [lang]);
  const c = useCallback(
    (key: string, fallbackAr = "", fallbackEn = "") => {
      const entry = db.settings.copy?.[key] ?? SEED_CONTENT.settings.copy[key];
      if (!entry) return lang === "ar" ? fallbackAr : fallbackEn;
      return lang === "ar" ? entry.ar : entry.en;
    },
    [db.settings.copy, lang],
  );
  const money = useCallback(
    (n: number) => (lang === "ar" ? `${n} ${db.settings.currencyAr}` : `${n} ${db.settings.currencyEn}`),
    [lang, db.settings.currencyAr, db.settings.currencyEn],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const value: Ctx = {
    db,
    loading: isLoading,
    refreshContent,
    cart,
    addLine,
    setQty,
    clearCart,
    cartTotal,
    cartCount,
    placeOrder,
    lang,
    setLang,
    dir,
    t,
    tx,
    c,
    money,
    hydrated,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
