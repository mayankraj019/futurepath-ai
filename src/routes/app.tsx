import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "@/lib/supabase/AuthContext";
import {
  loadOrMigrateUserCareerData,
  saveUserCareerData,
  saveRecommendationSnapshot,
  recordUserActivity,
} from "@/lib/supabase/userDataService";
import { useLocalStorage, clearAllLocalCareerData } from "@/lib/futurepath/storage";
import { EMPTY_PROFILE, rankCareers, type Profile } from "@/lib/futurepath/data";
import { Assessment } from "@/components/futurepath/Assessment";
import { Results } from "@/components/futurepath/Results";
import { Logo } from "@/components/futurepath/Logo";
import { Button, Eyebrow } from "@/components/futurepath/primitives";

const DEFAULT_MILESTONES: boolean[] = [false, false, false, false, false, false];

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Workspace — FuturePath" },
      {
        name: "description",
        content: "Your authenticated FuturePath career workspace and personalized roadmaps.",
      },
    ],
  }),
  component: AuthenticatedApp,
});

function AuthenticatedApp() {
  const { user, loading, authenticated, signOut } = useAuth();
  const navigate = useNavigate();

  // Local state initialized with resilient fallback
  const [localProfile, setLocalProfile] = useLocalStorage<Profile>("fp:profile", EMPTY_PROFILE);
  const [localMilestones, setLocalMilestones] = useLocalStorage<boolean[]>(
    "fp:milestones",
    DEFAULT_MILESTONES,
  );
  const [localCompleted, setLocalCompleted] = useLocalStorage<boolean>("fp:completed", false);
  const [avatarUrl] = useLocalStorage<string>("fp:avatar", "");

  const [synced, setSynced] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Authentication guard: Wait for loading before deciding
  useEffect(() => {
    if (!loading && !authenticated) {
      navigate({ to: "/login", search: { redirect: "/app" } });
    }
  }, [loading, authenticated, navigate]);

  // Initial data synchronization & migration from Supabase / localStorage
  useEffect(() => {
    if (!authenticated || !user?.id || synced) return;

    let mounted = true;
    loadOrMigrateUserCareerData(user.id, localProfile, localMilestones, localCompleted).then(
      (result) => {
        if (!mounted) return;
        setLocalProfile(result.profile);
        setLocalMilestones(result.milestones);
        setLocalCompleted(result.completed);
        setSynced(true);
      },
    );

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated, user?.id, synced]);

  // Cleanup pending save timeout on unmount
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

  // Save changes to Supabase Postgres (debounced)
  const handleProfileChange = useCallback(
    (newProfile: Profile) => {
      setLocalProfile(newProfile);
      debouncedSave(newProfile, localMilestones, localCompleted);
    },
    [debouncedSave, localMilestones, localCompleted, setLocalProfile],
  );

  const handleMilestonesChange = useCallback(
    (newMilestones: boolean[]) => {
      setLocalMilestones(newMilestones);
      debouncedSave(localProfile, newMilestones, localCompleted);
      const count = newMilestones.filter(Boolean).length;
      recordUserActivity(user?.id, {
        type: "MILESTONE_UPDATED",
        title: `Roadmap milestones updated (${count} of 6)`,
        description: "Milestone execution progress saved to cloud.",
      });
    },
    [debouncedSave, localProfile, localCompleted, setLocalMilestones, user?.id],
  );

  const handleComplete = useCallback(() => {
    setLocalCompleted(true);

    if (user?.id) {
      saveUserCareerData(user.id, localProfile, localMilestones, true);

      // Create immutable recommendation snapshot
      const ranked = rankCareers(localProfile);
      if (ranked && ranked.length > 0) {
        saveRecommendationSnapshot(user.id, ranked[0], ranked);
      }
      recordUserActivity(user.id, {
        type: "ASSESSMENT_COMPLETED",
        title: "Assessment completed",
        description: `Career evaluation finalized. Top match: ${ranked?.[0]?.career.name || "Career"} (${ranked?.[0]?.score || 0}% fit)`,
      });
    }

    setTimeout(() => {
      const el = document.getElementById("results") || resultsRef.current;
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }, [user?.id, localProfile, localMilestones, setLocalCompleted]);

  const handleReset = useCallback(() => {
    setLocalProfile(EMPTY_PROFILE);
    setLocalMilestones([false, false, false, false, false, false]);
    setLocalCompleted(false);

    if (user?.id) {
      saveUserCareerData(user.id, EMPTY_PROFILE, [false, false, false, false, false, false], false);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [user?.id, setLocalProfile, setLocalMilestones, setLocalCompleted]);

  if (loading) {
    return (
      <div className="min-h-[100svh] flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground animate-pulse">
          Authenticating workspace...
        </p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-[100svh] flex flex-col items-center justify-center p-4">
        <div className="surface hairline border border-white/15 rounded-2xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl shadow-black/60">
          <div className="w-14 h-14 mx-auto rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-2xl shadow-[0_0_20px_rgba(138,180,255,0.25)]">
            🔒
          </div>
          <div>
            <Eyebrow>Protected Workspace</Eyebrow>
            <h1 className="mt-2 text-2xl font-semibold text-foreground">Login Required</h1>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              This workspace is accessible only to logged-in users. Please sign in or create an
              account to manage your personalized career roadmap.
            </p>
          </div>
          <div className="space-y-3 pt-2">
            <Link to="/login" search={{ redirect: "/app" }} className="block">
              <Button className="w-full justify-center">Sign In to Workspace →</Button>
            </Link>
            <Link to="/signup" search={{ redirect: "/app" }} className="block">
              <Button variant="outline" className="w-full justify-center">
                Create Free Account
              </Button>
            </Link>
            <Link
              to="/"
              className="block text-xs text-muted-foreground hover:text-foreground pt-2 underline underline-offset-4"
            >
              ← Return to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const userEmail = user?.email || "Explorer";
  const displayName = (user?.user_metadata?.display_name as string) || userEmail.split("@")[0];

  return (
    <main className="min-h-screen">
      {/* Authenticated Workspace Header */}
      <header className="sticky top-0 inset-x-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/10 py-3.5 shadow-2xl shadow-black/40 no-print">
        <div className="container-x flex items-center justify-between">
          <div className="flex items-center gap-4 md:gap-6">
            <Link
              to="/"
              className="hover:opacity-90 transition flex items-center"
              title="Go to FuturePath Home"
            >
              <Logo size={28} withWordmark />
            </Link>
            <span className="hidden sm:inline text-xs uppercase tracking-widest text-muted-foreground/70 border-l border-white/15 pl-4">
              Workspace
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-sm">
            <Link
              to="/profile"
              className="text-xs font-semibold px-3 py-1 rounded-full bg-white/5 border border-white/10 hover:text-foreground text-muted-foreground transition"
            >
              Profile & History
            </Link>

            {/* User Profile Pill - Stable position and shrink-resistant */}
            <Link
              to="/profile"
              title="Go to Profile & Activities"
              className="flex items-center gap-2 shrink-0 select-none hover:opacity-80 transition cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-xs font-semibold text-foreground uppercase shrink-0 overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  displayName[0]
                )}
              </div>
              <span className="hidden md:inline text-xs text-muted-foreground font-medium truncate max-w-[180px]">
                {displayName}
              </span>
            </Link>

            <Button
              variant="outline"
              onClick={async () => {
                clearAllLocalCareerData();
                await signOut();
                navigate({ to: "/" });
              }}
              className="px-3 py-1 text-xs shrink-0"
            >
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="pt-8 pb-16">
        <div className="no-print">
          <div className="container-x mb-8">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
              <Link to="/" className="hover:text-foreground transition flex items-center gap-1">
                <span>←</span> Return to Home
              </Link>
              <span>/</span>
              <span className="text-foreground font-medium">Workspace</span>
            </div>

            <Eyebrow>Authenticated Session</Eyebrow>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Welcome, {displayName}.
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your career profile and roadmap are safely synchronized with the cloud.
            </p>
          </div>

          <Assessment
            profile={localProfile}
            setProfile={handleProfileChange}
            onComplete={handleComplete}
            onReset={handleReset}
          />
        </div>

        {localCompleted && (
          <div ref={resultsRef}>
            <Results
              profile={localProfile}
              milestones={localMilestones}
              setMilestones={handleMilestonesChange}
              onReset={handleReset}
            />
          </div>
        )}
      </div>
    </main>
  );
}
