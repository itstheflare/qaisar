import { Facebook, Instagram, MessageCircle, Phone } from "lucide-react";
import { useApp } from "@/lib/store";

export function SocialLinks({ size = "md" }: { size?: "md" | "lg" }) {
  const { db } = useApp();
  const { whatsapp, facebook, instagram } = db.settings;
  const cls =
    size === "lg"
      ? "h-12 w-12 [&>svg]:h-5 [&>svg]:w-5"
      : "h-10 w-10 [&>svg]:h-4 [&>svg]:w-4";

  const base = `flex ${cls} items-center justify-center rounded-full border border-gold/40 text-gold transition-all duration-300 hover:bg-gold hover:text-primary-foreground hover:shadow-[var(--shadow-gold)]`;

  return (
    <div className="flex items-center gap-3">
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp.replace(/[^\d]/g, "")}`}
          target="_blank"
          rel="noreferrer"
          className={base}
          aria-label="WhatsApp"
        >
          <MessageCircle />
        </a>
      )}
      {facebook && (
        <a href={facebook} target="_blank" rel="noreferrer" className={base} aria-label="Facebook">
          <Facebook />
        </a>
      )}
      {instagram && (
        <a href={instagram} target="_blank" rel="noreferrer" className={base} aria-label="Instagram">
          <Instagram />
        </a>
      )}
    </div>
  );
}

export function SiteFooter() {
  const { db, tx, t } = useApp();
  const s = db.settings;

  return (
    <footer id="contact" className="border-t border-border/60 bg-card/30">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-3 md:px-8 md:py-24">
        <div>
          <h2 className="font-display text-3xl gold-text">{tx(s.brandAr, s.brandEn)}</h2>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {tx(s.taglineAr, s.taglineEn)}
          </p>
          <div className="mt-6">
            <SocialLinks size="lg" />
          </div>
        </div>

        <div>
          <p className="text-[11px] tracking-luxe text-gold">{t("callUs")}</p>
          <ul className="mt-5 space-y-3">
            {s.phones.map((p) => (
              <li key={p.id}>
                <a
                  href={`tel:${p.number.replace(/\s/g, "")}`}
                  className="group flex items-center gap-3 text-lg text-foreground transition-colors hover:text-gold"
                  dir="ltr"
                >
                  <Phone className="h-4 w-4 text-gold" />
                  <span className="font-display tracking-wide">{p.number}</span>
                </a>
                <span className="ms-7 text-xs text-muted-foreground">{p.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-[11px] tracking-luxe text-gold">{t("location")}</p>
            <p className="mt-3 text-sm text-muted-foreground">{tx(s.addressAr, s.addressEn)}</p>
          </div>
          <div>
            <p className="text-[11px] tracking-luxe text-gold">{t("hours")}</p>
            <p className="mt-3 text-sm text-muted-foreground">{tx(s.hoursAr, s.hoursEn)}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-border/60 py-6 text-center text-[11px] tracking-luxe text-muted-foreground">
        © {new Date().getFullYear()} {tx(s.brandAr, s.brandEn)}
      </div>
    </footer>
  );
}
