import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter, SocialLinks } from "@/components/SiteFooter";
import { MenuBrowser } from "@/components/MenuBrowser";
import { PhoneBoard, FloatingDial } from "@/components/PhoneDock";
import { Reveal } from "@/components/motion/Reveal";
import { Tappable } from "@/components/motion/Tappable";
import { HeroScrollFade, Parallax } from "@/components/motion/ScrollFx";
import heroImg from "@/assets/hero-grill.jpg";
import { img } from "@/lib/images";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Al-Qaisar — Charcoal Grill & Oriental Kitchen | القيصر" },
      {
        name: "description",
        content:
          "Al-Qaisar: charcoal grills, trays, tagines, oven pizza and fresh juices. Browse the full menu and order online in Arabic or English.",
      },
      { property: "og:title", content: "Al-Qaisar — Charcoal Grill & Oriental Kitchen" },
      {
        property: "og:description",
        content: "Charcoal grills, sharing trays, oven pizza and fresh juices. Order online.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { db, tx, t, c } = useApp();
  const s = db.settings;

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        {/* Hero */}
        <HeroScrollFade>
        <section className="relative flex min-h-[92vh] items-center justify-center overflow-hidden">
          <Parallax amount={0.35} className="absolute inset-0">
          <img
            src={db.settings.heroImage ? img(db.settings.heroImage) : heroImg}
            alt={tx("مشويات على الفحم", "Charcoal grilled skewers")}
            width={1600}
            height={1008}
            className="h-[120%] w-full object-cover"
          />
          </Parallax>
          <div className="absolute inset-0 bg-background/55" />
          <div className="absolute inset-0" style={{ background: "var(--gradient-fade)" }} />

          <div className="relative z-10 px-6 text-center">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="text-[11px] tracking-luxe text-gold"
            >
              {tx(s.taglineAr, s.taglineEn)}
            </motion.p>
            <h1 className="mt-6 font-display text-6xl leading-[0.95] md:text-8xl lg:text-9xl">
              <motion.span
                className="gold-text inline-block"
                initial={{ opacity: 0, y: 40, filter: "blur(18px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 1.2, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              >
                {tx(s.brandAr, s.brandEn)}
              </motion.span>
            </h1>
            <motion.div
              className="mx-auto mt-8 hairline max-w-32"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
            />
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="mx-auto mt-8 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base"
            >
              {c("heroBlurb")}
            </motion.p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <a href="#menu">
                <Tappable className="rounded-sm bg-gold px-9 py-4 text-[11px] tracking-luxe text-primary-foreground">
                  {c("heroCta")}
                </Tappable>
              </a>
              <Link to="/order">
                <Tappable className="rounded-sm border border-gold/50 px-9 py-4 text-[11px] tracking-luxe text-gold">
                  {t("order")}
                </Tappable>
              </Link>
            </div>
            <div className="mt-10 flex justify-center">
              <SocialLinks />
            </div>
          </div>
          <motion.div
            className="absolute bottom-8 start-1/2 h-10 w-px -translate-x-1/2 bg-gold/50"
            animate={{ scaleY: [0.2, 1, 0.2], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            style={{ transformOrigin: "top" }}
          />
        </section>
        </HeroScrollFade>

        {/* Sections */}
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <Reveal className="text-center">
            <p className="text-[11px] tracking-luxe text-gold">{t("sections")}</p>
            <h2 className="mt-3 font-display text-4xl md:text-6xl">
              {c("sectionsTitleAr")}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {c("sectionsBlurb")}
            </p>
          </Reveal>

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {db.sections.map((sec, i) => (
              <Reveal key={sec.id} delay={i * 0.08} dir="blur">
              <motion.a
                href="#menu"
                whileHover={{ y: -8 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="lux-card group relative block h-72 overflow-hidden"
              >
                <img
                  src={img(sec.image)}
                  alt={tx(sec.ar, sec.en)}
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="h-full w-full object-cover opacity-70 transition-all duration-700 group-hover:scale-105 group-hover:opacity-90"
                />
                <div className="absolute inset-0" style={{ background: "var(--gradient-fade)" }} />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="font-display text-2xl text-foreground">{tx(sec.ar, sec.en)}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {tx(sec.descAr ?? "", sec.descEn ?? "")}
                  </p>
                  <span className="mt-4 inline-block text-[10px] tracking-luxe text-gold">
                    {t("viewSection")} →
                  </span>
                </div>
              </motion.a>
              </Reveal>
            ))}
          </div>
        </section>

        <MenuBrowser />

        {/* Phones */}
        <PhoneBoard />

      </main>

      <FloatingDial />
      <SiteFooter />
    </div>
  );
}
