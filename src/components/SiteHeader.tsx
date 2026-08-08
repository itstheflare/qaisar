import { Link, useRouterState } from "@tanstack/react-router";
import { Menu as MenuIcon, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/lib/store";
import logo from "@/assets/logo.svg";

export function SiteHeader() {
  const { t, tx, lang, setLang, cartCount, db } = useApp();
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  const nav = [
    { to: "/", label: t("home") },
    { to: "/order", label: t("orderPage") },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
        <Link to="/" className="group flex items-center gap-2.5">
          <img src={logo} alt="" className="h-8 w-8 rounded-md md:h-9 md:w-9" />
          <span className="font-display text-2xl leading-none gold-text md:text-3xl">
            {tx(db.settings.brandAr, db.settings.brandEn)}
          </span>
          <span className="hidden text-[10px] tracking-luxe text-muted-foreground sm:inline">
            {tx("مشويات", "grill")}
          </span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`text-xs tracking-luxe transition-colors hover:text-gold ${
                path === n.to ? "text-gold" : "text-muted-foreground"
              }`}
            >
              {n.label}
            </Link>
          ))}
          <a href="/#menu" className="text-xs tracking-luxe text-muted-foreground transition-colors hover:text-gold">
            {t("menu")}
          </a>
          <a href="/#contact" className="text-xs tracking-luxe text-muted-foreground transition-colors hover:text-gold">
            {t("contact")}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="rounded-sm border border-border px-3 py-1.5 text-[11px] tracking-luxe text-muted-foreground transition-colors hover:border-gold hover:text-gold"
            aria-label="Switch language"
          >
            {lang === "ar" ? "EN" : "ع"}
          </button>

          <Link
            to="/order"
            className="relative flex items-center gap-2 rounded-sm border border-gold/50 px-3 py-1.5 text-[11px] tracking-luxe text-gold transition-colors hover:bg-gold hover:text-primary-foreground"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("cart")}</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -end-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-medium text-primary-foreground">
                {cartCount}
              </span>
            )}
          </Link>

          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background px-5 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="text-xs tracking-luxe">
                {n.label}
              </Link>
            ))}
            <a href="/#menu" onClick={() => setOpen(false)} className="text-xs tracking-luxe">
              {t("menu")}
            </a>
            <a href="/#contact" onClick={() => setOpen(false)} className="text-xs tracking-luxe">
              {t("contact")}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
