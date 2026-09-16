import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Hero } from "@/components/futurepath/Hero";
import { Logo } from "@/components/futurepath/Logo";
import { Storytelling } from "@/components/futurepath/Storytelling";
import { Assessment } from "@/components/futurepath/Assessment";
import { Results } from "@/components/futurepath/Results";
import { EMPTY_PROFILE, type Profile } from "@/lib/futurepath/data";
import { useLocalStorage } from "@/lib/futurepath/storage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FuturePath AI" },
      { name: "description", content: "Find career paths, opportunities, and personalized growth plans tailored to your unique strengths, interests, and ambitions." },
      { property: "og:title", content: "FuturePath AI" },
      { property: "og:description", content: "Discover the future that's right for you." },
    ],
  }),
  component: Index,
});

function Index() {
  const [profile, setProfile] = useLocalStorage<Profile>("fp:profile", EMPTY_PROFILE);
  const [milestones, setMilestones] = useLocalStorage<boolean[]>("fp:milestones", [false,false,false,false,false,false]);
  const [completed, setCompleted] = useLocalStorage<boolean>("fp:completed", false);

  const resultsRef = useRef<HTMLDivElement>(null);

  const handleComplete = () => {
    setCompleted(true);
    setTimeout(() => {
      const el = document.getElementById("results") || resultsRef.current;
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  useEffect(() => {
    if (completed) {
      // give layout a tick
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  }, [completed]);

  return (
    <main>
      <Nav
        onDashboard={() => {
          if (completed) {
            document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
          } else {
            document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth" });
          }
        }}
      />
      <Hero
        onStart={() => document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth" })}
        onExplore={() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }) ?? document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth" })}
      />
      <Storytelling />
      <Assessment profile={profile} setProfile={setProfile} onComplete={handleComplete} />

      {completed && (
        <div ref={resultsRef}>
          <Results
            profile={profile}
            milestones={milestones}
            setMilestones={setMilestones}
            onReset={() => {
              setProfile(EMPTY_PROFILE);
              setMilestones([false,false,false,false,false,false]);
              setCompleted(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      )}

      <Footer />
    </main>
  );
}

function Nav({ onDashboard }: { onDashboard: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const go = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 no-print transition-all duration-300 ${
        scrolled
          ? "bg-background/80 backdrop-blur-xl border-b border-white/10 py-3.5 shadow-2xl shadow-black/40"
          : "bg-gradient-to-b from-black/80 via-black/30 to-transparent py-5"
      }`}
    >
      <div className="container-x flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2 font-display text-sm tracking-tight hover:opacity-90 transition text-foreground"
        >
          <Logo size={30} withWordmark />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <button onClick={() => go("story")} className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer">
            Why
          </button>
          <button onClick={() => go("assessment")} className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer">
            Assessment
          </button>
          <button onClick={onDashboard} className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer">
            Dashboard
          </button>
          <motion.button
            whileHover={{ scale: 1.05, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 22 }}
            onClick={() => go("assessment")}
            className="group relative rounded-full bg-white/10 hover:bg-white/20 text-foreground px-4 py-1.5 text-xs font-semibold border border-white/15 transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(138,180,255,0.35)] cursor-pointer overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-1">
              Start Assessment <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
            </span>
          </motion.button>
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background/95 backdrop-blur-2xl border-b border-white/10 px-6 py-6 space-y-4 text-sm font-medium animate-in fade-in slide-in-from-top-2">
          <button onClick={() => go("story")} className="block w-full text-left py-2 text-muted-foreground hover:text-foreground">
            Why
          </button>
          <button onClick={() => go("assessment")} className="block w-full text-left py-2 text-muted-foreground hover:text-foreground">
            Assessment
          </button>
          <button onClick={() => { setMobileMenuOpen(false); onDashboard(); }} className="block w-full text-left py-2 text-muted-foreground hover:text-foreground">
            Dashboard
          </button>
          <button
            onClick={() => go("assessment")}
            className="w-full text-center rounded-full bg-accent text-accent-foreground py-2.5 text-xs font-semibold"
          >
            Start Assessment →
          </button>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t hairline py-12 no-print">
      <div className="container-x flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <Logo size={20} />
          <span>© {new Date().getFullYear()} FuturePath AI</span>
        </div>
        <div>Built for explorers, switchers, and dreamers.</div>
      </div>
    </footer>
  );
}
