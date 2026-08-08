import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

/** Gold reading-progress rail pinned under the header. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const width = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left"
      style={{ scaleX: width, background: "var(--gradient-gold)" }}
    />
  );
}

/** Parallax layer driven by page scroll. */
export function Parallax({
  children,
  amount = 120,
  className,
}: {
  children: ReactNode;
  amount?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-amount / 2, amount]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

/** Hero content that fades + drifts as you scroll past it. */
export function HeroScrollFade({ children }: { children: ReactNode }) {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 480], [1, 0]);
  const y = useTransform(scrollY, [0, 480], [0, 90]);
  const scale = useTransform(scrollY, [0, 480], [1, 0.94]);
  return (
    <motion.div style={{ opacity, y, scale }} className="relative z-10 px-6 text-center">
      {children}
    </motion.div>
  );
}
