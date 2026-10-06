import { motion, useScroll, useTransform } from "framer-motion";

export function CosmicBackground() {
  // Page scroll → direct lightweight parallax without lagging spring physics
  const { scrollYProgress } = useScroll();

  // Subtle depth transforms (hardware-accelerated translate3d)
  const coreY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const nucleusY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const poolY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none contain-strict">
      {/* Deep space base — rich dark contrast */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(5,8,18,1)_0%,_rgba(1,2,6,1)_100%)]" />

      {/* === TOP-RIGHT LIGHT SOURCE — GPU-accelerated naturally diffused glow === */}

      {/* L1: Far atmospheric bloom (diffused radial gradient with 0ms blur overhead) */}
      <motion.div
        className="absolute -top-[35%] -right-[25%] w-[85vw] h-[85vw] rounded-full"
        style={{
          y: coreY,
          background:
            "radial-gradient(circle at 55% 45%, rgba(180,200,255,0.12) 0%, rgba(140,120,250,0.07) 25%, rgba(90,80,220,0.025) 50%, transparent 72%)",
          transform: "translate3d(0,0,0)",
          willChange: "transform",
        }}
      />

      {/* L2: Mid corona glow */}
      <motion.div
        className="absolute -top-[18%] -right-[10%] w-[48vw] h-[48vw] rounded-full"
        style={{
          y: coreY,
          background:
            "radial-gradient(circle at 60% 40%, rgba(210,220,255,0.19) 0%, rgba(160,140,250,0.10) 24%, rgba(105,90,220,0.035) 50%, transparent 75%)",
          transform: "translate3d(0,0,0)",
          willChange: "transform",
        }}
      />

      {/* L3: Soft radiant nucleus */}
      <motion.div
        className="absolute -top-[7%] -right-[2%] w-[22vw] h-[22vw] rounded-full"
        style={{
          y: nucleusY,
          background:
            "radial-gradient(circle at 50% 50%, rgba(230,235,255,0.26) 0%, rgba(200,190,255,0.14) 28%, rgba(160,140,245,0.05) 55%, transparent 78%)",
          transform: "translate3d(0,0,0)",
          willChange: "transform",
        }}
      />

      {/* L4: Subtle core glint */}
      <div
        className="absolute top-[2%] right-[3%] w-[6vw] h-[6vw] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(240,240,255,0.36) 0%, rgba(210,210,255,0.11) 45%, transparent 80%)",
        }}
      />

      {/* L5: Diagonal god-ray shaft — static linear gradient */}
      <div
        className="absolute -top-[10%] right-0 w-[100vw] h-[120vh] origin-top-right pointer-events-none"
        style={{
          transform: "rotate(28deg) translateX(20%) translate3d(0,0,0)",
          background:
            "linear-gradient(180deg, rgba(200,220,255,0.07) 0%, rgba(160,180,255,0.025) 35%, transparent 70%)",
          maskImage: "linear-gradient(180deg, black 0%, rgba(0,0,0,0.3) 40%, transparent 80%)",
        }}
      />

      {/* Top-left cool counter-glow for aesthetic balance */}
      <div
        className="absolute -top-[20%] -left-[15%] w-[55vw] h-[55vw] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(80,120,220,0.05) 0%, rgba(60,90,180,0.02) 45%, transparent 72%)",
        }}
      />

      {/* Bottom reflection pool — subtle ambient depth */}
      <motion.div
        className="absolute -bottom-[30%] left-[10%] w-[85vw] h-[45vw] rounded-full pointer-events-none"
        style={{
          y: poolY,
          background:
            "radial-gradient(ellipse at 72% 50%, rgba(170,160,250,0.08) 0%, rgba(100,120,220,0.025) 45%, transparent 75%)",
          transform: "translate3d(0,0,0)",
          willChange: "transform",
        }}
      />

      {/* Star dust (subtle texture pattern) */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </div>
  );
}
