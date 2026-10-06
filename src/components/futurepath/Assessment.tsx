import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, useCallback, useRef, memo } from "react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/supabase/AuthContext";
import {
  AGE_RANGES,
  COUNTRIES,
  POPULAR_COUNTRIES,
  EDU_LEVELS,
  EMPTY_PROFILE,
  GOALS,
  INTERESTS,
  LOCATIONS,
  STREAMS,
  TRAITS,
  WORK_PREFS,
  type Profile,
  profileCompleteness,
} from "@/lib/futurepath/data";
import { Button, Chip, Eyebrow, Reveal } from "./primitives";

const STEPS = [
  "Personal Information",
  "Current Stream",
  "Interests",
  "Personality Traits",
  "Work Preferences",
  "Goals",
] as const;

export function Assessment({
  profile,
  setProfile,
  onComplete,
  onReset,
}: {
  profile: Profile;
  setProfile: (p: Profile) => void;
  onComplete: () => void;
  onReset?: () => void;
}) {
  const { authenticated } = useAuth();
  const [step, setStep] = useState(0);
  const [attempted, setAttempted] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const completeness = profileCompleteness(profile);

  // Local state for Name field to ensure 60fps instant typing without root re-renders
  const [nameInput, setNameInput] = useState(profile.name);
  const nameTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setNameInput(profile.name);
  }, [profile.name]);

  const handleNameChange = (val: string) => {
    setNameInput(val);
    setAttempted(false);
    if (nameTimerRef.current) clearTimeout(nameTimerRef.current);
    nameTimerRef.current = setTimeout(() => {
      updateProfile({ name: val });
    }, 120);
  };

  const handleNameBlur = () => {
    if (nameTimerRef.current) clearTimeout(nameTimerRef.current);
    if (nameInput !== profile.name) {
      updateProfile({ name: nameInput });
    }
  };

  const toggle = useCallback(
    (key: "interests" | "traits" | "goals", value: string) => {
      if (!authenticated) {
        setShowLoginModal(true);
        return;
      }
      setAttempted(false);
      const arr = profile[key];
      setProfile({
        ...profile,
        [key]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value],
      });
    },
    [authenticated, profile, setProfile],
  );

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      if (!authenticated) {
        setShowLoginModal(true);
        return;
      }
      setAttempted(false);
      setProfile({ ...profile, ...patch });
    },
    [authenticated, profile, setProfile],
  );

  const canProceed = (() => {
    switch (step) {
      case 0:
        return Boolean((nameInput.trim() || profile.name.trim()) && profile.ageRange && profile.education);
      case 1:
        return Boolean(profile.stream);
      case 2:
        return profile.interests.length > 0;
      case 3:
        return profile.traits.length > 0;
      case 4:
        return Boolean(profile.workPref);
      case 5:
        return profile.goals.length > 0;
      default:
        return false;
    }
  })();

  const missingHint = (() => {
    switch (step) {
      case 0: {
        const missing = [];
        if (!nameInput.trim() && !profile.name.trim()) missing.push("name");
        if (!profile.ageRange) missing.push("age range");
        if (!profile.education) missing.push("education level");
        return missing.length ? `Please enter your ${missing.join(", ")}` : "";
      }
      case 1:
        return !profile.stream ? "Please select your current stream" : "";
      case 2:
        return profile.interests.length === 0 ? "Please select at least 1 interest" : "";
      case 3:
        return profile.traits.length === 0 ? "Please select at least 1 trait" : "";
      case 4:
        return !profile.workPref ? "Please select your work preference" : "";
      case 5:
        return profile.goals.length === 0
          ? "Please select at least 1 goal to reveal your future"
          : "";
      default:
        return "";
    }
  })();

  const handleNext = useCallback(() => {
    if (!authenticated) {
      setShowLoginModal(true);
      return;
    }
    // Flush buffered name input if needed
    if (nameInput.trim() !== profile.name.trim()) {
      updateProfile({ name: nameInput.trim() });
    }
    if (!canProceed) {
      setAttempted(true);
      return;
    }
    setAttempted(false);
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  }, [authenticated, nameInput, profile.name, updateProfile, canProceed, step, onComplete]);

  // Typeform & Linear-grade Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      // Enter -> Advance
      if (e.key === "Enter") {
        e.preventDefault();
        if (!authenticated) {
          setShowLoginModal(true);
          return;
        }
        handleNext();
        return;
      }

      // Escape or Backspace (when not in text input) -> Step backward
      if ((e.key === "Escape" || (e.key === "Backspace" && !isInput)) && step > 0) {
        e.preventDefault();
        setAttempted(false);
        setStep((prev) => Math.max(0, prev - 1));
        return;
      }

      // 1-9 Number keys -> Quick select/toggle options
      if (!isInput && /^[1-9]$/.test(e.key)) {
        if (!authenticated) {
          e.preventDefault();
          setShowLoginModal(true);
          return;
        }
        const idx = parseInt(e.key, 10) - 1;
        if (step === 1 && idx < STREAMS.length) {
          e.preventDefault();
          updateProfile({ stream: STREAMS[idx] });
        } else if (step === 2 && idx < INTERESTS.length) {
          e.preventDefault();
          toggle("interests", INTERESTS[idx]);
        } else if (step === 3 && idx < TRAITS.length) {
          e.preventDefault();
          toggle("traits", TRAITS[idx]);
        } else if (step === 4 && idx < WORK_PREFS.length) {
          e.preventDefault();
          updateProfile({ workPref: WORK_PREFS[idx] });
        } else if (step === 5 && idx < GOALS.length) {
          e.preventDefault();
          toggle("goals", GOALS[idx]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [authenticated, handleNext, step, toggle, updateProfile]);

  return (
    <div id="assessment" className="relative py-24 md:py-32">
      <div className="container-x grid lg:grid-cols-[1fr_360px] gap-12 lg:gap-16">
        {/* Form */}
        <Reveal yOffset={50} className="w-full">
          <div>
            <Eyebrow>
              Step {step + 1} of {STEPS.length}
            </Eyebrow>
            <h2 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight text-foreground hover:text-white transition-colors duration-300 cursor-default">
              {STEPS[step]}
            </h2>

            {/* Progress bar */}
            <div className="mt-8 h-1 w-full bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent shadow-[0_0_6px_rgba(138,180,255,0.30)]"
                initial={false}
                animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>

            <div className="mt-12 min-h-[300px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                >
                  {step === 0 && (
                    <div className="grid md:grid-cols-2 gap-6 max-w-2xl">
                      <Field label="Your name">
                        <input
                          value={nameInput}
                          onFocus={(e) => {
                            if (!authenticated) {
                              e.preventDefault();
                              (e.target as HTMLInputElement).blur();
                              setShowLoginModal(true);
                            }
                          }}
                          onChange={(e) => {
                            if (!authenticated) {
                              setShowLoginModal(true);
                              return;
                            }
                            handleNameChange(e.target.value);
                          }}
                          onBlur={handleNameBlur}
                          placeholder="Alex Morgan"
                          className="input"
                        />
                      </Field>
                      <Field label="Age range">
                        <SelectChips
                          options={AGE_RANGES}
                          value={profile.ageRange}
                          onChange={(v) => updateProfile({ ageRange: v })}
                        />
                      </Field>
                      <div className="md:col-span-2">
                        <Field label="Education level">
                          <SelectChips
                            options={EDU_LEVELS}
                            value={profile.education}
                            onChange={(v) => updateProfile({ education: v })}
                          />
                        </Field>
                      </div>
                      <div className="md:col-span-2">
                        <Field label="Target Market / Country (for localized salaries & hiring)">
                          <div className="relative">
                            <select
                              aria-label="Target Market Country"
                              value={
                                profile.location && profile.location !== "Global / Remote"
                                  ? profile.location
                                  : "India"
                              }
                              onChange={(e) => updateProfile({ location: e.target.value })}
                              className="w-full bg-[#111] text-foreground border hairline rounded-xl px-4 py-3 cursor-pointer appearance-none text-sm font-medium hover:border-white/20 focus:outline-none focus:border-accent transition shadow-sm"
                            >
                              <optgroup
                                label="Popular Countries"
                                className="bg-[#18181b] text-accent font-semibold"
                              >
                                {POPULAR_COUNTRIES.map((c) => (
                                  <option
                                    key={`pop-${c}`}
                                    value={c}
                                    className="bg-[#141414] text-white py-1"
                                  >
                                    {c}
                                  </option>
                                ))}
                              </optgroup>
                              <optgroup
                                label="All Countries (A–Z)"
                                className="bg-[#18181b] text-accent font-semibold"
                              >
                                {COUNTRIES.map((c) => (
                                  <option
                                    key={c}
                                    value={c}
                                    className="bg-[#141414] text-white py-1"
                                  >
                                    {c}
                                  </option>
                                ))}
                              </optgroup>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-muted-foreground text-xs">
                              ▼
                            </div>
                          </div>
                        </Field>
                      </div>
                    </div>
                  )}
                  {step === 1 && (
                    <div className="flex flex-wrap gap-3">
                      {STREAMS.map((s) => (
                        <Chip
                          key={s}
                          active={profile.stream === s}
                          onClick={() => updateProfile({ stream: profile.stream === s ? "" : s })}
                        >
                          {s}
                        </Chip>
                      ))}
                    </div>
                  )}
                  {step === 2 && (
                    <ChipGroup
                      options={INTERESTS}
                      values={profile.interests}
                      onToggle={(v) => toggle("interests", v)}
                    />
                  )}
                  {step === 3 && (
                    <ChipGroup
                      options={TRAITS}
                      values={profile.traits}
                      onToggle={(v) => toggle("traits", v)}
                    />
                  )}
                  {step === 4 && (
                    <div className="flex flex-wrap gap-3">
                      {WORK_PREFS.map((s) => (
                        <Chip
                          key={s}
                          active={profile.workPref === s}
                          onClick={() =>
                            updateProfile({ workPref: profile.workPref === s ? "" : s })
                          }
                        >
                          {s}
                        </Chip>
                      ))}
                    </div>
                  )}
                  {step === 5 && (
                    <ChipGroup
                      options={GOALS}
                      values={profile.goals}
                      onToggle={(v) => toggle("goals", v)}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div>
              <div className="mt-12 flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setAttempted(false);
                    setStep(Math.max(0, step - 1));
                  }}
                  disabled={step === 0}
                >
                  ← Back
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button onClick={handleNext}>Continue →</Button>
                ) : (
                  <Button onClick={handleNext}>Reveal my future →</Button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (onReset) {
                      onReset();
                    } else {
                      setProfile(EMPTY_PROFILE);
                    }
                    setAttempted(false);
                    setStep(0);
                  }}
                  className="ml-auto text-xs text-muted-foreground hover:text-foreground transition underline underline-offset-4 cursor-pointer"
                >
                  Clear Form
                </button>
              </div>

              {missingHint && (
                <p
                  className={`mt-3 text-xs transition-colors duration-200 ${attempted ? "text-amber-400 font-medium animate-pulse" : "text-muted-foreground"}`}
                >
                  💡 {missingHint}
                </p>
              )}
            </div>
          </div>
        </Reveal>

        {/* Live profile */}
        <Reveal yOffset={50} delay={0.15} className="w-full">
          <LiveProfile profile={profile} completeness={completeness} />
        </Reveal>
      </div>

      <style>{`
        .input {
          width: 100%;
          background: var(--color-surface-2);
          border: 1px solid var(--color-hairline);
          border-radius: 12px;
          padding: 14px 16px;
          color: var(--color-foreground);
          font-size: 15px;
          transition: border-color .2s, background .2s;
        }
        .input::placeholder {
          color: var(--text-tertiary);
        }
        .input:focus { outline: none; border-color: var(--color-accent); background: var(--color-surface); }
      `}</style>

      {/* Login Required Pop-up Modal */}
      <AnimatePresence>
        {showLoginModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
            onClick={() => setShowLoginModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 26, stiffness: 360 }}
              className="relative surface hairline border border-white/20 rounded-2xl p-8 max-w-md w-full shadow-2xl shadow-black/80 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={() => setShowLoginModal(false)}
                className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-white/10 transition text-sm cursor-pointer"
                aria-label="Close"
              >
                ✕
              </button>

              <div className="w-14 h-14 mx-auto rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-2xl mb-4 shadow-[0_0_15px_rgba(138,180,255,0.12)]">
                🔒
              </div>

              <Eyebrow>Account Required</Eyebrow>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                Login is required
              </h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                Please sign in or create an account to take the career assessment, save your
                progress, and view personalized market predictions.
              </p>

              <div className="mt-8 space-y-3">
                <Link to="/login" search={{ redirect: "/app" }} className="block">
                  <Button className="w-full justify-center">Sign In to Continue →</Button>
                </Link>
                <Link to="/signup" search={{ redirect: "/app" }} className="block">
                  <Button variant="outline" className="w-full justify-center">
                    Create Free Account
                  </Button>
                </Link>
              </div>

              <button
                onClick={() => setShowLoginModal(false)}
                className="mt-5 text-xs text-muted-foreground hover:text-foreground transition underline underline-offset-4 cursor-pointer"
              >
                Cancel and explore first
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-[0.18em] text-muted-foreground mb-3 font-medium">
        {label}
      </span>
      {children}
    </label>
  );
}

function SelectChips({
  options,
  value,
  onChange,
}: {
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Chip key={o} active={value === o} onClick={() => onChange(value === o ? "" : o)}>
          {o}
        </Chip>
      ))}
    </div>
  );
}

function ChipGroup({
  options,
  values,
  onToggle,
}: {
  options: string[];
  values: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3 max-w-3xl">
      {options.map((o) => (
        <Chip key={o} active={values.includes(o)} onClick={() => onToggle(o)}>
          {o}
        </Chip>
      ))}
    </div>
  );
}

const LiveProfile = memo(function LiveProfile({
  profile,
  completeness,
}: {
  profile: Profile;
  completeness: number;
}) {
  return (
    <aside className="sticky top-8 self-start surface-2 hairline border rounded-2xl p-6 interactive-card hover:border-accent/40 backdrop-blur-xl cursor-default">
      <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-medium">Live profile</div>
      <div className="mt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Completeness</span>
          <span className="font-display text-2xl text-foreground font-semibold">{completeness}%</span>
        </div>
        <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-accent"
            animate={{ width: `${completeness}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      <Stat label="Interests" count={profile.interests.length} sample={profile.interests} />
      <Stat label="Strengths" count={profile.traits.length} sample={profile.traits} />
      <Stat label="Goals" count={profile.goals.length} sample={profile.goals} />

      {profile.stream && (
        <div className="mt-6 text-sm">
          <span className="text-muted-foreground">Stream · </span>
          <span className="text-foreground font-medium">{profile.stream}</span>
        </div>
      )}
    </aside>
  );
});

function Stat({ label, count, sample }: { label: string; count: number; sample: string[] }) {
  return (
    <div className="mt-6">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-display text-lg text-foreground font-semibold">{count}</span>
      </div>
      {sample.length > 0 && (
        <div className="mt-2 text-xs text-muted-foreground truncate">
          {sample.slice(0, 3).join(" · ")}
          {sample.length > 3 && ` +${sample.length - 3}`}
        </div>
      )}
    </div>
  );
}
