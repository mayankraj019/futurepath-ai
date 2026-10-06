import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Hero } from "@/components/futurepath/Hero";
import { Logo } from "@/components/futurepath/Logo";
import { Storytelling } from "@/components/futurepath/Storytelling";
import { Assessment } from "@/components/futurepath/Assessment";
import { Results } from "@/components/futurepath/Results";
import { EMPTY_PROFILE, rankCareers, type Profile } from "@/lib/futurepath/data";
import { useLocalStorage, clearAllLocalCareerData } from "@/lib/futurepath/storage";
import { useAuth } from "@/lib/supabase/AuthContext";
import {
  loadOrMigrateUserCareerData,
  saveUserCareerData,
  saveRecommendationSnapshot,
  recordUserActivity,
} from "@/lib/supabase/userDataService";

const DEFAULT_MILESTONES: boolean[] = [false, false, false, false, false, false];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FuturePath" },
      {
        name: "description",
        content:
          "Find career paths, opportunities, and personalized growth plans tailored to your unique strengths, interests, and ambitions.",
      },
      { property: "og:title", content: "FuturePath" },
      { property: "og:description", content: "Discover the future that's right for you." },
    ],
  }),
  component: Index,
});

function Index() {
  const { user, authenticated, signOut } = useAuth();
  const [profile, setProfile] = useLocalStorage<Profile>("fp:profile", EMPTY_PROFILE);
  const [milestones, setMilestones] = useLocalStorage<boolean[]>(
    "fp:milestones",
    DEFAULT_MILESTONES,
  );
  const [completed, setCompleted] = useLocalStorage<boolean>("fp:completed", false);
  const [synced, setSynced] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear recommendations and profile assessment immediately when user signs out
  const prevAuthRef = useRef(authenticated);
  useEffect(() => {
    if (prevAuthRef.current && !authenticated) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      setProfile(EMPTY_PROFILE);
      setMilestones(DEFAULT_MILESTONES);
      setCompleted(false);
      setSynced(false);
      clearAllLocalCareerData();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    prevAuthRef.current = authenticated;
  }, [authenticated, setProfile, setMilestones, setCompleted]);

  const handleSignOut = useCallback(async () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    setProfile(EMPTY_PROFILE);
    setMilestones(DEFAULT_MILESTONES);
    setCompleted(false);
    setSynced(false);
    clearAllLocalCareerData();
    await signOut();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [signOut, setProfile, setMilestones, setCompleted]);

  // Cloud sync & migration when authenticated
  useEffect(() => {
    if (!authenticated || !user?.id || synced) return;

    let mounted = true;
    loadOrMigrateUserCareerData(user.id, profile, milestones, completed).then((res) => {
      if (!mounted) return;
      setProfile(res.profile);
      setMilestones(res.milestones);
      setCompleted(res.completed);
      setSynced(true);
    });

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated, user?.id, synced]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const debouncedSave = useCallback(
    (profileToSave: Profile, milestonesToSave: boolean[], completedToSave: boolean) => {
      if (!user?.id) return;
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        saveUserCareerData(user.id, profileToSave, milestonesToSave, completedToSave);
      }, 500);
    },
    [user?.id],
  );

  const handleProfileChange = useCallback(
    (newProfile: Profile) => {
      setProfile(newProfile);
      debouncedSave(newProfile, milestones, completed);
    },
    [debouncedSave, milestones, completed, setProfile],
  );

  const handleMilestonesChange = useCallback(
    (newMilestones: boolean[]) => {
      setMilestones(newMilestones);
      debouncedSave(profile, newMilestones, completed);
    },
    [debouncedSave, profile, completed, setMilestones],
  );

  const handleReset = useCallback(() => {
    setProfile(EMPTY_PROFILE);
    setMilestones(DEFAULT_MILESTONES);
    setCompleted(false);
    if (user?.id) {
      saveUserCareerData(user.id, EMPTY_PROFILE, DEFAULT_MILESTONES, false);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [user?.id, setProfile, setMilestones, setCompleted]);

  const handleComplete = () => {
    setCompleted(true);
    const ranked = rankCareers(profile);
    if (user?.id) {
      saveUserCareerData(user.id, profile, milestones, true);
      if (ranked && ranked.length > 0) {
        saveRecommendationSnapshot(user.id, ranked[0], ranked);
      }
    }
    recordUserActivity(user?.id, {
      type: "ASSESSMENT_COMPLETED",
      title: "Assessment completed",
      description: `Career evaluation finalized. Top match: ${ranked?.[0]?.career.name || "Career"} (${ranked?.[0]?.score || 0}% fit)`,
    });
    setTimeout(() => {
      const el = document.getElementById("results") || resultsRef.current;
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  useEffect(() => {
    if (completed) {
      setTimeout(
        () => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        80,
      );
    }
  }, [completed]);

  return (
    <main>
      <Nav onSignOut={handleSignOut} />
      <div className="no-print">
        <Hero
          onStart={() =>
            document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth" })
          }
          onExplore={() =>
            document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }) ??
            document.getElementById("assessment")?.scrollIntoView({ behavior: "smooth" })
          }
        />
        <Storytelling />
        <Assessment
          profile={profile}
          setProfile={handleProfileChange}
          onComplete={handleComplete}
          onReset={handleReset}
        />
      </div>

      {completed && (
        <div ref={resultsRef}>
          <Results
            profile={profile}
            milestones={milestones}
            setMilestones={handleMilestonesChange}
            onReset={handleReset}
          />
        </div>
      )}

      <Footer />
    </main>
  );
}

function Nav({ onSignOut }: { onSignOut?: () => Promise<void> | void }) {
  const { user, authenticated, signOut } = useAuth();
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

  const displayName =
    (user?.user_metadata?.display_name as string) || user?.email?.split("@")[0] || "Explorer";

  const [avatarUrl] = useLocalStorage<string>("fp:avatar", "");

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
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <button
            onClick={() => go("story")}
            className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer"
          >
            Why
          </button>
          <button
            onClick={() => go("assessment")}
            className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer"
          >
            Assessment
          </button>

          {authenticated ? (
            <div className="flex items-center gap-3 pl-2 border-l border-white/15">
              <Link
                to="/app"
                className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer text-xs font-semibold px-3 py-1 rounded-full bg-white/5 border border-white/10"
              >
                Workspace
              </Link>
              <Link
                to="/profile"
                className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer text-xs font-semibold px-3 py-1 rounded-full bg-white/5 border border-white/10"
              >
                Profile
              </Link>
              <button
                onClick={() => (onSignOut ? onSignOut() : signOut())}
                className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer text-xs"
              >
                Sign out
              </button>
              <Link
                to="/profile"
                title={`Profile: ${user?.email || ""}`}
                className="w-7 h-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-xs font-semibold text-primary uppercase select-none hover:scale-105 transition-transform overflow-hidden"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  displayName[0]
                )}
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-4 pl-2 border-l border-white/15">
              <Link
                to="/profile"
                className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer text-xs font-semibold text-muted-foreground"
              >
                Profile
              </Link>
              <Link
                to="/login"
                className="hover:text-foreground hover:scale-105 transition-all duration-200 cursor-pointer text-xs font-semibold"
              >
                Sign In
              </Link>
              <motion.button
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 450, damping: 22 }}
                onClick={() => go("assessment")}
                className="group relative rounded-full bg-white/10 hover:bg-white/20 text-foreground px-4 py-1.5 text-xs font-semibold border border-white/15 transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(138,180,255,0.35)] cursor-pointer overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-1">
                  Start Assessment{" "}
                  <span className="group-hover:translate-x-1 transition-transform duration-200">
                    →
                  </span>
                </span>
              </motion.button>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background/95 backdrop-blur-2xl border-b border-white/10 px-6 py-6 space-y-4 text-sm font-medium animate-in fade-in slide-in-from-top-2">
          <button
            onClick={() => go("story")}
            className="block w-full text-left py-2 text-muted-foreground hover:text-foreground"
          >
            Why
          </button>
          <button
            onClick={() => go("assessment")}
            className="block w-full text-left py-2 text-muted-foreground hover:text-foreground"
          >
            Assessment
          </button>

          {authenticated ? (
            <>
              <Link to="/app" className="block w-full text-left py-2 text-primary font-medium">
                Open Workspace ({displayName})
              </Link>
              <Link to="/profile" className="block w-full text-left py-2 text-primary font-medium">
                My Profile & Activities
              </Link>
              <button
                onClick={async () => {
                  setMobileMenuOpen(false);
                  if (onSignOut) {
                    await onSignOut();
                  } else {
                    await signOut();
                  }
                }}
                className="block w-full text-left py-2 text-muted-foreground hover:text-foreground"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="block w-full text-left py-2 text-foreground font-medium">
              Sign In
            </Link>
          )}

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
          <span>© {new Date().getFullYear()} FuturePath</span>
        </div>
        <div>Built for explorers, switchers, and dreamers.</div>
      </div>
    </footer>
  );
}
