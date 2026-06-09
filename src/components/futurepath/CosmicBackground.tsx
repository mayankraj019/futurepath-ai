import { motion } from "framer-motion";

export function CosmicBackground() {
  return (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
      {/* Deep space base */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(10,18,38,1)_0%,_rgba(3,4,9,1)_100%)]" />

      {/* === TOP-RIGHT STRONG REFLECTION === */}
      {/* Core sun-like light source */}
      <motion.div
        className="absolute -top-[18%] -right-[12%] w-[55vw] h-[55vw] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 60% 40%, rgba(180,200,255,0.55) 0%, rgba(140,120,255,0.32) 18%, rgba(90,80,220,0.16) 38%, rgba(40,40,120,0.06) 60%, transparent 75%)",
          filter: "blur(30px)",
        }}
        animate={{ scale: [1, 1.05, 1], opacity: [0.9, 1, 0.9] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Hot bright nucleus */}
      <motion.div
        className="absolute -top-[8%] -right-[2%] w-[22vw] h-[22vw] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(200,180,255,0.5) 25%, rgba(140,120,255,0.18) 55%, transparent 75%)",
          filter: "blur(20px)",
        }}
        animate={{ opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Long diagonal light shaft / god-ray reflection */}
      <div
        className="absolute -top-[10%] right-0 w-[110vw] h-[130vh] origin-top-right"
        style={{
          transform: "rotate(28deg) translateX(20%)",
          background:
            "linear-gradient(180deg, rgba(180,200,255,0.18) 0%, rgba(140,160,255,0.08) 30%, transparent 65%)",
          filter: "blur(40px)",
          maskImage:
            "linear-gradient(180deg, black 0%, rgba(0,0,0,0.6) 40%, transparent 80%)",
        }}
      />

      {/* Lens flare streak across top-right */}
      <div
        className="absolute top-[6%] right-[-10%] w-[80vw] h-[2px] rotate-[-20deg]"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(200,220,255,0.45) 50%, transparent 100%)",
          filter: "blur(2px)",
        }}
      />

      {/* Small flare specks following the shaft */}
      <motion.div
        className="absolute top-[18%] right-[22%] w-[10px] h-[10px] rounded-full bg-white/80"
        style={{ filter: "blur(4px)" }}
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute top-[34%] right-[34%] w-[6px] h-[6px] rounded-full bg-violet-300/70"
        style={{ filter: "blur(3px)" }}
        animate={{ opacity: [0.3, 0.8, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, delay: 1 }}
      />

      {/* Top-left soft cool counter-glow (balance) */}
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

      {/* Bottom reflection pool — picks up the top-right light */}
      <motion.div
        className="absolute -bottom-[30%] left-[10%] w-[90vw] h-[50vw] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at 70% 50%, rgba(140,140,240,0.14) 0%, rgba(80,100,200,0.05) 45%, transparent 75%)",
          filter: "blur(80px)",
        }}
        animate={{ scale: [1, 1.05, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Star dust */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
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

      {/* Vignette to keep content readable */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.45) 100%)",
        }}
      />
    </div>
  );
}
