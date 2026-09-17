import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Button } from "./primitives";

export function Hero({ onStart, onExplore }: { onStart: () => void; onExplore: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div
      ref={ref}
      className="relative min-h-[100svh] flex items-center justify-center overflow-hidden pt-24 pb-20"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(138,180,255,0.14),transparent_65%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(0,0,0,0.6))]" />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at center, black, transparent 70%)",
          }}
        />
      </div>

      <motion.div
        style={{ y, opacity }}
        className="container-x w-full flex flex-col items-center text-center"
      >
        {/* Headline with balanced typographic structure */}
        <motion.h1
          initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-balance text-5xl sm:text-7xl md:text-8xl lg:text-[92px] font-semibold leading-[1.04] tracking-tight group cursor-default select-none max-w-5xl"
        >
          <span>The future that's</span>{" "}
          <span className="gradient-text transition-all duration-500 group-hover:brightness-125 group-hover:drop-shadow-[0_0_35px_rgba(138,180,255,0.4)] block sm:inline">
            right for you.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 max-w-2xl text-lg sm:text-xl text-muted-foreground leading-relaxed hover:text-foreground/90 transition-colors duration-300 cursor-default text-balance"
        >
          Find career paths, real-world market projections, and personalized growth plans tailored
          to your unique strengths, interests, and ambitions.
        </motion.p>

        {/* Action CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Button onClick={onStart}>
            Start Your Journey{" "}
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-1.5">
              →
            </span>
          </Button>
          <Button variant="outline" onClick={onExplore}>
            Explore Careers
          </Button>
        </motion.div>

        {/* Scroll prompt */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground select-none"
        >
          <span>Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
            className="h-8 w-px bg-foreground/30"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
