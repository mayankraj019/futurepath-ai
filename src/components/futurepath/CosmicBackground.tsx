import { motion } from "framer-motion";

export function CosmicBackground() {
  return (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
      {/* Deep space base */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(10,20,40,1)_0%,_rgba(4,4,8,1)_100%)]" />

      {/* Top-left cosmic orb — soft blue glow */}
      <motion.div
        className="absolute -top-[20%] -left-[10%] w-[70vw] h-[70vw] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(100,150,255,0.12) 0%, rgba(80,120,220,0.05) 40%, transparent 70%)",
          filter: "blur(60px)",
        }}
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Top-right cosmic orb — subtle violet */}
      <motion.div
        className="absolute -top-[10%] -right-[15%] w-[60vw] h-[60vw] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(140,100,255,0.10) 0%, rgba(100,80,200,0.04) 40%, transparent 70%)",
          filter: "blur(70px)",
        }}
        animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Bottom-center reflection / shadow pool */}
      <motion.div
        className="absolute -bottom-[30%] left-1/2 -translate-x-1/2 w-[90vw] h-[50vw] rounded-full"
        style={{
          background: "radial-gradient(ellipse at center, rgba(80,130,255,0.08) 0%, rgba(60,100,200,0.03) 45%, transparent 75%)",
          filter: "blur(80px)",
        }}
        animate={{ scale: [1, 1.05, 1], opacity: [0.6, 0.9, 0.6] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Mid-right ambient glow */}
      <motion.div
        className="absolute top-[40%] -right-[5%] w-[40vw] h-[40vw] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(120,180,255,0.07) 0%, transparent 60%)",
          filter: "blur(50px)",
        }}
        animate={{ x: [0, -15, 0], y: [0, 10, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Subtle star dust overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
        }}
      />

      {/* Horizontal reflection line — soft cosmic horizon */}
      <div
        className="absolute bottom-[15%] left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(120,160,255,0.08) 30%, rgba(120,160,255,0.08) 70%, transparent 100%)",
          filter: "blur(1px)",
        }}
      />
    </div>
  );
}
