import { motion } from "framer-motion";
import { type ReactNode } from "react";

export function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative py-24 md:py-32 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full hairline border px-3 py-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
      <span className="size-1.5 rounded-full bg-accent" />
      {children}
    </div>
  );
}

export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Chip({
  active, onClick, children, ariaLabel,
}: { active?: boolean; onClick?: () => void; children: ReactNode; ariaLabel?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        active
          ? "bg-accent text-accent-foreground border-accent"
          : "surface text-foreground/80 hairline hover:text-foreground hover:border-foreground/30"
      }`}
    >
      {children}
    </button>
  );
}

export function Button({
  children, onClick, variant = "primary", type = "button", disabled, className = "", ariaLabel,
}: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "outline";
  type?: "button" | "submit"; disabled?: boolean; className?: string; ariaLabel?: string;
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed";
  const styles = {
    primary: "bg-foreground text-background hover:bg-foreground/90",
    ghost: "text-foreground/80 hover:text-foreground",
    outline: "border hairline text-foreground hover:bg-white/5",
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled} aria-label={ariaLabel} className={`${base} ${styles} ${className}`}>
      {children}
    </button>
  );
}
