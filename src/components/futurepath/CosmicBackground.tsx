import { motion, useScroll, useTransform, useSpring } from "framer-motion";

export function CosmicBackground() {
  // Page scroll → smooth parallax for the top-right light system
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 60, damping: 20, mass: 0.4 });

  // Different depths move at different speeds → real parallax
  const coreY = useTransform(smooth, [0, 1], [0, 220]);
  const coreX = useTransform(smooth, [0, 1], [0, -60]);
  const coreScale = useTransform(smooth, [0, 1], [1, 0.78]);
  const coreOpacity = useTransform(smooth, [0, 0.6, 1], [1, 0.7, 0.45]);

  const nucleusY = useTransform(smooth, [0, 1], [0, 320]);
  const nucleusX = useTransform(smooth, [0, 1], [0, -90]);
  const nucleusOpacity = useTransform(smooth, [0, 0.5, 1], [1, 0.55, 0.2]);

  const shaftY = useTransform(smooth, [0, 1], [0, 140]);
  const shaftOpacity = useTransform(smooth, [0, 0.7, 1], [1, 0.5, 0.15]);

  const flareY = useTransform(smooth, [0, 1], [0, 80]);

  const poolY = useTransform(smooth, [0, 1], [0, -90]);
  const poolOpacity = useTransform(smooth, [0, 0.5, 1], [0.6, 1, 0.7]);

  const dustY = useTransform(smooth, [0, 1], [0, 40]);

  return (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
      {/* Deep space base — deeper for stronger contrast */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(5,8,18,1)_0%,_rgba(1,2,6,1)_100%)]" />


      {/* === TOP-RIGHT LIGHT SOURCE — softened === */}

      {/* L1: Far atmospheric bloom */}
      <motion.div
        className="absolute -top-[35%] -right-[25%] w-[90vw] h-[90vw] rounded-full"
        style={{
          x: coreX,
          y: coreY,
          scale: coreScale,
          opacity: coreOpacity,
          background:
            "radial-gradient(circle at 55% 45%, rgba(180,200,255,0.20) 0%, rgba(140,120,250,0.12) 22%, rgba(90,80,220,0.06) 45%, transparent 72%)",

          filter: "blur(100px)",
          willChange: "transform, opacity",
        }}
      />

      {/* L2: Mid corona */}
      <motion.div
        className="absolute -top-[18%] -right-[10%] w-[50vw] h-[50vw] rounded-full"
        style={{
          x: coreX,
          y: coreY,
          scale: coreScale,
          opacity: coreOpacity,
          background:
            "radial-gradient(circle at 60% 40%, rgba(210,220,255,0.38) 0%, rgba(160,140,250,0.22) 18%, rgba(105,90,220,0.10) 40%, transparent 72%)",

          filter: "blur(60px)",
          willChange: "transform, opacity",
        }}
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* L3: Soft nucleus (no more white-hot center) */}
      <motion.div
        className="absolute -top-[7%] -right-[2%] w-[20vw] h-[20vw] rounded-full"
        style={{
          x: nucleusX,
          y: nucleusY,
          opacity: nucleusOpacity,
          background:
            "radial-gradient(circle at 50% 50%, rgba(230,235,255,0.55) 0%, rgba(200,190,255,0.34) 22%, rgba(160,140,245,0.16) 48%, transparent 75%)",

          filter: "blur(30px)",
          mixBlendMode: "screen",
          willChange: "transform, opacity",
        }}
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* L4: Subtle core glint */}
      <motion.div
        className="absolute top-[2%] right-[3%] w-[6vw] h-[6vw] rounded-full"
        style={{
          x: nucleusX,
          y: nucleusY,
          opacity: nucleusOpacity,
          background:
            "radial-gradient(circle, rgba(240,240,255,0.7) 0%, rgba(210,210,255,0.25) 40%, transparent 75%)",

          filter: "blur(10px)",
          mixBlendMode: "screen",
        }}
        animate={{ opacity: [0.5, 0.7, 0.5] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* L5: Diagonal god-ray shaft */}
      <motion.div
        className="absolute -top-[10%] right-0 w-[110vw] h-[130vh] origin-top-right"
        style={{
          y: shaftY,
          opacity: shaftOpacity,
          transform: "rotate(28deg) translateX(20%)",
          background:
            "linear-gradient(180deg, rgba(200,220,255,0.18) 0%, rgba(160,180,255,0.08) 30%, transparent 65%)",

          filter: "blur(44px)",
          maskImage:
            "linear-gradient(180deg, black 0%, rgba(0,0,0,0.55) 40%, transparent 80%)",
          mixBlendMode: "screen",
          willChange: "transform, opacity",
        }}
      />

      {/* L6: Lens flare streak */}
      <motion.div
        className="absolute top-[6%] right-[-10%] w-[80vw] h-[2px] rotate-[-20deg]"
        style={{
          y: flareY,
          background:
            "linear-gradient(90deg, transparent 0%, rgba(210,225,255,0.22) 50%, transparent 100%)",
          filter: "blur(2px)",
          mixBlendMode: "screen",
        }}
      />

      {/* Flare specks along the shaft */}
      <motion.div
        className="absolute top-[18%] right-[22%] w-[8px] h-[8px] rounded-full bg-white/40"
        style={{ filter: "blur(4px)", y: flareY, mixBlendMode: "screen" }}
        animate={{ opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute top-[34%] right-[34%] w-[5px] h-[5px] rounded-full bg-violet-300/40"
        style={{ filter: "blur(3px)", y: flareY, mixBlendMode: "screen" }}
        animate={{ opacity: [0.15, 0.4, 0.15] }}
        transition={{ duration: 5, repeat: Infinity, delay: 1 }}
      />

      {/* Top-left cool counter-glow for balance */}
      <motion.div
        className="absolute -top-[20%] -left-[15%] w-[60vw] h-[60vw] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(80,120,220,0.10) 0%, rgba(60,90,180,0.04) 40%, transparent 70%)",
          filter: "blur(70px)",
        }}
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Bottom reflection pool — picks up top-right light, parallax opposite direction */}
      <motion.div
        className="absolute -bottom-[30%] left-[10%] w-[90vw] h-[50vw] rounded-full"
        style={{
          y: poolY,
          opacity: poolOpacity,
          background:
            "radial-gradient(ellipse at 72% 50%, rgba(170,160,250,0.16) 0%, rgba(100,120,220,0.06) 45%, transparent 75%)",

          filter: "blur(80px)",
          willChange: "transform, opacity",
        }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Star dust (slow parallax) */}
      <motion.div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          y: dustY,
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
        }}
      />

      {/* Faint horizon line */}
      <div
        className="absolute bottom-[18%] left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(160,180,255,0.12) 40%, rgba(200,180,255,0.18) 70%, transparent 100%)",
          filter: "blur(1px)",
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%)",
        }}

      />
    </div>
  );
}
