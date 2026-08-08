import { motion, type HTMLMotionProps } from "motion/react";
import { useState, type MouseEvent, type ReactNode } from "react";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const SPRING = { type: "spring" as const, stiffness: 420, damping: 26 };

/**
 * Press-reactive surface: springy hover lift, tap squash and a gold ripple
 * that starts exactly where the finger landed.
 */
export function Tappable({
  children,
  className,
  as = "button",
  onClick,
  lift = -3,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: "button" | "div" | "a";
  lift?: number;
} & Omit<HTMLMotionProps<"button">, "ref">) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const Comp = motion[as] as typeof motion.button;

  function handle(e: MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((r) => [...r, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 620);
    onClick?.(e);
  }

  return (
    <Comp
      {...rest}
      onClick={handle}
      className={`relative overflow-hidden ${className ?? ""}`}
      whileHover={{ y: lift }}
      whileTap={{ scale: 0.955, y: 0 }}
      transition={SPRING}
    >
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          className="pointer-events-none absolute rounded-full"
          style={{
            left: r.x,
            top: r.y,
            background: "radial-gradient(circle, var(--gold) 0%, transparent 70%)",
          }}
          initial={{ width: 0, height: 0, x: 0, y: 0, opacity: 0.55 }}
          animate={{ width: 420, height: 420, x: -210, y: -210, opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      ))}
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </Comp>
  );
}
