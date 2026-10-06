import { motion } from "framer-motion";
import { type ReactNode } from "react";

export function Section({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative py-24 md:py-32 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -1 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className="inline-flex items-center gap-2 rounded-full hairline border px-3 py-1 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground hover:border-accent/40 hover:shadow-[0_0_12px_rgba(138,180,255,0.15)] transition-all cursor-default select-none backdrop-blur-md"
    >
      <span className="size-1.5 rounded-full bg-accent animate-pulse" />
      {children}
    </motion.div>
  );
}

export function Reveal({
  children,
  delay = 0,
  yOffset = 45,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  yOffset?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: yOffset, scale: 0.96, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: false, amount: 0.2, margin: "0px 0px -80px 0px" }}
      transition={{
        duration: 0.8,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export function Chip({
  active,
  onClick,
  children,
  ariaLabel,
  shortcut,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  ariaLabel?: string;
  shortcut?: string | number;
}) {
  return (
    <motion.button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      whileHover={{ scale: 1.04, y: -1 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 450, damping: 22 }}
      className={`px-4 py-2 rounded-full text-sm border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer inline-flex items-center gap-2 ${
        active
          ? "bg-accent text-accent-foreground border-accent shadow-[0_0_14px_rgba(138,180,255,0.22)] font-semibold"
          : "surface text-muted-foreground hairline hover:text-foreground hover:border-foreground/30 hover:bg-white/10 hover:shadow-[0_4px_16px_rgba(0,0,0,0.3)]"
      }`}
    >
      <span>{children}</span>
      {shortcut !== undefined && (
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-muted-foreground font-mono">
          {shortcut}
        </span>
      )}
    </motion.button>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled,
  className = "",
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "outline";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const base =
    "group relative inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden cursor-pointer";
  const styles = {
    primary:
      "bg-foreground text-background shadow-lg shadow-white/10 hover:shadow-[0_0_20px_rgba(255,255,255,0.22)] hover:bg-white active:bg-white/90",
    ghost: "text-muted-foreground hover:text-foreground hover:bg-white/5",
    outline:
      "border hairline text-foreground hover:border-accent/40 hover:shadow-[0_0_14px_rgba(138,180,255,0.16)] hover:bg-white/5",
  }[variant];

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      whileHover={disabled ? undefined : { scale: 1.035, y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 450, damping: 22 }}
      className={`${base} ${styles} ${className}`}
    >
      {/* Light shimmer sweep on hover */}
      <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
