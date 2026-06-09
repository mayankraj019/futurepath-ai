import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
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
      { title: "FuturePath AI — Discover the future that's right for you" },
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
      <Assessment profile={profile} setProfile={setProfile} onComplete={() => setCompleted(true)} />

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
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  return (
    <header className="fixed top-0 inset-x-0 z-50 no-print">
      <div className="container-x flex items-center justify-between py-5">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center font-display text-sm tracking-tight">
          <Logo size={26} withWordmark />
        </button>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <button onClick={() => go("story")} className="hover:text-foreground transition">Why</button>
          <button onClick={() => go("assessment")} className="hover:text-foreground transition">Assessment</button>
          <button onClick={onDashboard} className="hover:text-foreground transition">Dashboard</button>
        </nav>
      </div>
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
