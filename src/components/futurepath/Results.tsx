import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CAREERS,
  CATEGORIES,
  type Career,
  type Profile,
  rankCareers,
  ROADMAP,
  generatePersonalizedRoadmap,
  getPersonalizedLearningRecommendations,
  type RankedLearningResource,
  type PersonalizedLearningRecommendations,
} from "@/lib/futurepath/data";
import { Button, Eyebrow, Reveal, Section } from "./primitives";

/**
 * Isolated leaf component for animated number count-up.
 * Renders locally without triggering re-renders in the parent component tree.
 */
function AnimatedNumber({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <>{val}</>;
}

export function Results({
  profile,
  milestones,
  setMilestones,
  onReset,
}: {
  profile: Profile;
  milestones: boolean[];
  setMilestones: (m: boolean[]) => void;
  onReset: () => void;
}) {
  // Step 1: Memoized deterministic ranking (runs once per profile change)
  const ranked = useMemo(() => {
    return rankCareers(profile);
  }, [
    profile.name,
    profile.stream,
    profile.education,
    profile.workPref,
    profile.interests,
    profile.traits,
    profile.goals,
  ]);

  // Step 2: Top career match
  const top = ranked[0];

  // Step 3: Readiness score directly from top match (zero duplicate rankCareers calls)
  const readiness = top?.readiness ?? 50;

  // Step 4: Memoized roadmap synthesis (cached against milestone clicks)
  const roadmap = useMemo(() => {
    if (!top) return ROADMAP;
    return generatePersonalizedRoadmap(profile, top.career, top);
  }, [profile, top?.career.id, top?.careerFit, top?.readiness]);

  // Step 5: Memoized learning resource recommendations
  const learningRecs = useMemo(() => {
    if (!top) return undefined;
    return getPersonalizedLearningRecommendations(profile, top.career, top);
  }, [profile, top?.career.id, top?.readiness]);

  // Step 6: Memoized chart salary data
  const chartData = useMemo(() => {
    return ranked.slice(0, 5).map(({ career }) => ({
      name: career.name,
      Entry: career.salary.entry,
      Mid: career.salary.mid,
      Senior: career.salary.senior,
    }));
  }, [ranked]);

  return (
    <div id="results">
      {/* Top match reveal */}
      <Section>
        <Reveal>
          <Eyebrow>Your top match</Eyebrow>
        </Reveal>
        <div className="mt-10 grid lg:grid-cols-[1fr_auto] gap-12 items-end">
          <Reveal delay={0.1}>
            <h2 className="text-6xl md:text-8xl font-semibold tracking-tight leading-[0.95] cursor-default hover:text-white transition-colors duration-300">
              {top.career.name}
            </h2>
            <p className="mt-6 max-w-2xl text-xl text-muted-foreground leading-relaxed hover:text-foreground/90 transition-colors duration-300 cursor-default">
              {top.career.description}
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="surface-2 hairline border rounded-3xl p-8 min-w-[240px] glow-ring interactive-card cursor-default">
              <div className="flex items-center justify-between">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Match score
                </div>
                <span className="text-[10px] uppercase px-2 py-0.5 rounded-full border border-white/10 text-muted-foreground tracking-wider">
                  {top.confidence} Confidence
                </span>
              </div>
              <div className="mt-3 font-display text-7xl">
                <AnimatedNumber value={top.score} />
                <span className="text-3xl text-muted-foreground">%</span>
              </div>
              <div className="mt-4 text-sm text-muted-foreground">
                {top.career.demand} demand · Growth {top.career.growth}
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.3}>
          <div className="mt-12 surface hairline border rounded-2xl p-8 max-w-3xl interactive-card cursor-default">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Why this fits you
            </div>
            <p className="mt-4 text-foreground/85 leading-relaxed">
              {whyItFits(profile, top.career, top)}
            </p>
          </div>
        </Reveal>

        {/* Other matches */}
        <Reveal delay={0.4}>
          <div className="mt-20 grid md:grid-cols-3 gap-4">
            {ranked.slice(1, 4).map(({ career, score }) => (
              <div
                key={career.name}
                className="surface hairline border rounded-2xl p-6 interactive-card group cursor-default"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-display text-xl group-hover:text-white group-hover:translate-x-1 transition-all duration-200">
                    {career.name}
                  </h3>
                  <span className="text-sm text-muted-foreground group-hover:text-accent transition-colors duration-200">
                    {score}%
                  </span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground line-clamp-2 group-hover:text-foreground/90 transition-colors duration-200">
                  {career.description}
                </p>
                <div className="mt-4 text-xs text-foreground/60">
                  {career.category} · {career.demand}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* Readiness + Skill gap */}
      <Section>
        <div className="grid lg:grid-cols-2 gap-12">
          <Reveal>
            <Eyebrow>Future readiness</Eyebrow>
            <h3 className="mt-6 text-3xl md:text-4xl font-semibold tracking-tight">
              How prepared you are for what's next.
            </h3>
            <div className="mt-10 flex items-end gap-8">
              <Gauge value={readiness} />
              <div>
                <div className="text-sm text-muted-foreground">
                  Based on your skills, adaptability, learning mindset, and career alignment.
                </div>
              </div>
            </div>

            {top.realWorldPrediction && (
              <div className="mt-8 surface hairline border rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Real-World Career Prediction
                  </span>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border border-accent/30 text-accent font-medium">
                    2026–2035 Market Model
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="surface-2 hairline border rounded-xl p-3">
                    <div className="text-[11px] text-muted-foreground">Transition Feasibility</div>
                    <div className="mt-1 font-display text-2xl text-foreground">
                      <AnimatedNumber value={top.realWorldPrediction.transitionFeasibility} />%
                    </div>
                    <div className="text-[10px] text-accent mt-0.5">
                      {top.realWorldPrediction.feasibilityTier}
                    </div>
                  </div>
                  <div className="surface-2 hairline border rounded-xl p-3">
                    <div className="text-[11px] text-muted-foreground">Estimated Runway</div>
                    <div className="mt-1 font-display text-2xl text-foreground">
                      {top.realWorldPrediction.estimatedRunwayMonths}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">to job readiness</div>
                  </div>
                  <div className="surface-2 hairline border rounded-xl p-3">
                    <div className="text-[11px] text-muted-foreground">AI Resilience</div>
                    <div className="mt-1 font-display text-2xl text-foreground">
                      {top.realWorldPrediction.aiResilienceScore}%
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {top.realWorldPrediction.aiResilienceTier}
                    </div>
                  </div>
                  <div className="surface-2 hairline border rounded-xl p-3">
                    <div className="text-[11px] text-muted-foreground">Market Competition</div>
                    <div className="mt-1 font-medium text-sm text-foreground truncate">
                      {top.realWorldPrediction.competitionDensity}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {top.realWorldPrediction.marketDemandGrowthRate}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed pt-1 border-t hairline">
                  {top.realWorldPrediction.marketContext}
                </p>
              </div>
            )}
          </Reveal>
          <Reveal delay={0.1}>
            <Eyebrow>Skill gap</Eyebrow>
            <h3 className="mt-6 text-3xl md:text-4xl font-semibold tracking-tight">
              Where to focus next.
            </h3>
            <div className="mt-8 space-y-5">
              <SkillBlock
                label="Demonstrated strengths"
                items={
                  top.strengthsList && top.strengthsList.length > 0
                    ? top.strengthsList.map((s) => s.name)
                    : profile.traits.slice(0, 4).length
                      ? profile.traits.slice(0, 4)
                      : ["Analytical Mindset", "Problem Solving"]
                }
                tone="strong"
                percentage={top.readinessResult?.readinessDimensions.domainAlignment ?? 80}
              />
              <SkillBlock
                label="High-priority skill gaps"
                items={
                  top.criticalGaps && top.criticalGaps.length > 0
                    ? top.criticalGaps.slice(0, 3)
                    : top.skillGaps.slice(0, 2)
                }
                tone="medium"
                percentage={top.readinessResult?.readinessDimensions.skillReadiness ?? 45}
              />
              <SkillBlock
                label="Advanced roadmap skills"
                items={
                  top.skillGaps
                    .filter((s) => !(top.criticalGaps || []).slice(0, 3).includes(s))
                    .slice(0, 3).length > 0
                    ? top.skillGaps
                        .filter((s) => !(top.criticalGaps || []).slice(0, 3).includes(s))
                        .slice(0, 3)
                    : top.career.skills.slice(2)
                }
                tone="light"
                percentage={Math.max(
                  15,
                  Math.round(
                    top.readinessResult?.readinessDimensions.portfolioProofReadiness ?? 30,
                  ),
                )}
              />
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Roadmap */}
      <Section>
        <Reveal>
          <Eyebrow>Your roadmap</Eyebrow>
        </Reveal>
        <Reveal delay={0.1}>
          <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">
            Six phases. One direction.
          </h3>
        </Reveal>
        <div className="mt-16 space-y-4">
          {(roadmap || ROADMAP).map((p, i) => (
            <Reveal key={p.phase} delay={i * 0.04}>
              <button
                onClick={() => {
                  const next = [...milestones];
                  next[i] = !next[i];
                  setMilestones(next);
                }}
                aria-pressed={milestones[i]}
                className={`w-full text-left grid grid-cols-[80px_1fr_auto] items-center gap-6 p-6 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  milestones[i]
                    ? "surface-2 border-accent/60 shadow-[0_0_24px_rgba(138,180,255,0.2)]"
                    : "surface hairline hover:border-accent/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/50"
                }`}
              >
                <div className="font-display text-xl text-muted-foreground">{p.phase}</div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-display text-xl">{p.title}</span>
                    {p.stage && (
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-accent/30 text-accent font-medium">
                        {p.stage}
                      </span>
                    )}
                    {p.priority === "Critical" && (
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-red-500/30 text-red-400 font-medium">
                        Critical
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-sm text-muted-foreground">{p.desc}</div>
                  {p.reason && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground/80 font-mono">
                      <span>
                        <strong className="font-sans text-foreground/90 font-medium">Why:</strong>{" "}
                        {p.reason}
                      </span>
                      {p.estimatedEffort && (
                        <span>
                          <strong className="font-sans text-foreground/90 font-medium">
                            Effort:
                          </strong>{" "}
                          {p.estimatedEffort}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div
                  className={`size-8 rounded-full border flex items-center justify-center transition-all duration-300 ${milestones[i] ? "bg-accent border-accent text-accent-foreground scale-110 shadow-[0_0_12px_rgba(138,180,255,0.6)]" : "hairline hover:border-accent/50"}`}
                >
                  {milestones[i] && "✓"}
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Career explorer */}
      <CareerExplorer />

      {/* Salary insights */}
      <Section>
        <Reveal>
          <Eyebrow>Salary insights</Eyebrow>
        </Reveal>
        <Reveal delay={0.1}>
          <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">
            What earning looks like.
          </h3>
          <p className="mt-4 text-muted-foreground max-w-2xl">
            Indicative annual ranges in USD (thousands) across experience levels for your top
            matches.
          </p>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="mt-12 surface hairline border rounded-2xl p-6 h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "#111",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 12,
                  }}
                />
                <Bar dataKey="Entry" fill="rgba(255,255,255,0.4)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Mid" fill="rgba(255,255,255,0.7)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Senior" fill="#8AB4FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Reveal>
      </Section>

      {/* Learning */}
      <Section>
        <Reveal>
          <Eyebrow>Recommended learning</Eyebrow>
        </Reveal>
        <Reveal delay={0.1}>
          <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">
            What to study, in order.
          </h3>
        </Reveal>
        <Learning
          career={top.career}
          profile={profile}
          matchResult={top}
          precomputedRecs={learningRecs}
        />
      </Section>

      {/* Dashboard */}
      <Dashboard
        profile={profile}
        readiness={readiness}
        top={top}
        milestones={milestones}
        onReset={onReset}
      />
    </div>
  );
}

function whyItFits(profile: Profile, career: Career, match?: any) {
  if (match && match.positiveSignals && match.positiveSignals.length > 0) {
    const highlights = match.positiveSignals.slice(0, 2).join(". ");
    const factors =
      match.strongestFactors && match.strongestFactors.length > 0
        ? ` Core compatibility drivers: ${match.strongestFactors.slice(0, 2).join(", ")}.`
        : "";
    const note =
      match.preferenceConflicts && match.preferenceConflicts.length > 0
        ? ` Note: ${match.preferenceConflicts[0]}`
        : "";
    return `${highlights}.${factors}${note}`;
  }
  const traits = career.traits.filter((t) => profile.traits.includes(t));
  const interests = career.interests.filter((i) => profile.interests.includes(i));
  const parts = [
    traits.length
      ? `Your strengths in ${traits.slice(0, 2).join(" and ")} align with the core demands of this role.`
      : "",
    interests.length ? `Your interest in ${interests[0]} is a natural on-ramp.` : "",
    profile.goals.length ? `It maps to your goal of ${profile.goals[0].toLowerCase()}.` : "",
    `Future outlook is ${career.outlook.toLowerCase()}`,
  ].filter(Boolean);
  return parts.join(" ");
}

function Gauge({ value }: { value: number }) {
  const radius = 80;
  const c = 2 * Math.PI * radius;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative size-[200px]">
      <svg viewBox="0 0 200 200" className="-rotate-90">
        <circle
          cx="100"
          cy="100"
          r={radius}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="10"
          fill="none"
        />
        <motion.circle
          cx="100"
          cy="100"
          r={radius}
          stroke="#8AB4FF"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-display text-5xl">
          <AnimatedNumber value={value} />
        </div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground mt-1">/ 100</div>
      </div>
    </div>
  );
}

function SkillBlock({
  label,
  items,
  tone,
  percentage,
}: {
  label: string;
  items: string[];
  tone: "strong" | "medium" | "light";
  percentage?: number;
}) {
  const calculatedWidth =
    percentage !== undefined
      ? `${Math.min(100, Math.max(12, Math.round(percentage)))}%`
      : { strong: "85%", medium: "55%", light: "30%" }[tone];

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-xs text-foreground/60">
          {percentage !== undefined ? `${Math.round(percentage)}% alignment · ` : ""}
          {items.length} {items.length === 1 ? "area" : "areas"}
        </span>
      </div>
      <div className="mt-2 h-1 bg-white/8 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: calculatedWidth }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="h-full bg-accent"
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((i) => (
          <span key={i} className="px-3 py-1 rounded-full surface-2 hairline border text-xs">
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

function CareerExplorer() {
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return CAREERS.filter(
      (c) =>
        (cat === "All" || c.category === cat) &&
        (query === "" || c.name.toLowerCase().includes(query)),
    );
  }, [cat, q]);
  return (
    <Section>
      <Reveal>
        <Eyebrow>Career explorer</Eyebrow>
      </Reveal>
      <Reveal delay={0.1}>
        <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">
          Browse the universe.
        </h3>
      </Reveal>

      <div className="mt-12 flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search careers…"
          aria-label="Search careers"
          className="surface-2 hairline border rounded-full px-5 py-3 w-full md:w-80 text-sm focus:outline-none focus:border-accent"
        />
        <div className="flex flex-wrap gap-2">
          {["All", ...CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-full text-xs border transition ${cat === c ? "bg-foreground text-background border-foreground" : "hairline text-muted-foreground hover:text-foreground"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div
            key={c.name}
            className="surface hairline border rounded-2xl p-6 hover:border-foreground/30 transition-colors"
          >
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              {c.category}
            </div>
            <h4 className="mt-3 font-display text-xl">{c.name}</h4>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{c.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <Stat label="Demand" value={c.demand} />
              <Stat label="Growth" value={`${c.growth}/100`} />
              <Stat label="Mid salary" value={`$${c.salary.mid}k`} />
              <Stat label="Senior" value={`$${c.salary.senior}k`} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-muted-foreground">{label}</div>
      <div className="text-foreground">{value}</div>
    </div>
  );
}

function Learning({
  career,
  profile,
  matchResult,
  precomputedRecs,
}: {
  career: Career;
  profile?: Profile;
  matchResult?: any;
  precomputedRecs?: PersonalizedLearningRecommendations;
}) {
  const rec = useMemo(() => {
    if (precomputedRecs) return precomputedRecs;
    return getPersonalizedLearningRecommendations(profile, career, matchResult);
  }, [precomputedRecs, profile, career, matchResult]);
  const groups: [string, RankedLearningResource[]][] = [
    ["Courses", rec.courses],
    ["Books", rec.books],
    ["Certifications", rec.certifications],
    ["Projects", rec.projects],
  ];
  return (
    <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
      {groups.map(([label, items]) => (
        <div
          key={label}
          className="surface hairline border rounded-2xl p-6 flex flex-col justify-between"
        >
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
            <ul className="mt-5 space-y-4">
              {items.map((item) => (
                <li key={item.id} className="text-sm leading-snug">
                  <div className="font-medium text-foreground/95">{item.title}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[10px] uppercase font-mono ${
                        item.difficulty === "Beginner"
                          ? "border-emerald-500/30 text-emerald-400"
                          : item.difficulty === "Intermediate"
                            ? "border-blue-500/30 text-blue-400"
                            : "border-purple-500/30 text-purple-400"
                      }`}
                    >
                      {item.difficulty}
                    </span>
                    <span className="text-muted-foreground/70">• {item.estimatedTime}</span>
                    <span className="text-muted-foreground/70">• {item.cost}</span>
                  </div>
                  <div className="mt-1.5 text-xs text-muted-foreground/80 leading-relaxed italic">
                    "{item.explanation}"
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 pt-3 border-t hairline text-[11px] text-muted-foreground/60 font-mono">
            Standard Curriculum • Verified
          </div>
        </div>
      ))}
    </div>
  );
}

function Dashboard({
  profile,
  readiness,
  top,
  milestones,
  onReset,
}: {
  profile: Profile;
  readiness: number;
  top: { career: Career; score: number; realWorldPrediction?: any };
  milestones: boolean[];
  onReset: () => void;
}) {
  const done = useMemo(() => milestones.filter(Boolean).length, [milestones]);
  const runway = top.realWorldPrediction?.estimatedRunwayMonths;
  return (
    <Section id="dashboard">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow>Personal dashboard</Eyebrow>
          <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">
            Welcome back, {profile.name || "explorer"}.
          </h3>
        </div>
        <div className="flex gap-2 no-print">
          <Button onClick={() => window.print()}>Download report</Button>
          <Button variant="outline" onClick={onReset}>
            Restart
          </Button>
        </div>
      </div>

      <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="Future readiness" value={`${readiness}`} sub="/ 100" />
        <Card label="Top match" value={top.career.name} sub={`${top.score}% fit`} />
        <Card label="Roadmap progress" value={`${done}`} sub={`of ${milestones.length} phases`} />
        <Card
          label="Stream & Runway"
          value={profile.stream || "—"}
          sub={runway ? `Estimated runway: ${runway}` : profile.workPref || "—"}
        />
      </div>

      <div className="mt-6 grid lg:grid-cols-2 gap-4">
        <div className="surface hairline border rounded-2xl p-6">
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Recommended next steps
          </div>
          <ol className="mt-4 space-y-3 text-sm">
            <li>1 — Block 30 minutes this week to start "{top.career.skills[0]}".</li>
            <li>2 — Join one online community focused on {top.career.category}.</li>
            <li>3 — Ship one tiny public artifact in the next 14 days.</li>
          </ol>
        </div>
        <div className="surface hairline border rounded-2xl p-6">
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Recent activity
          </div>
          <ul className="mt-4 space-y-3 text-sm text-foreground/85">
            <li>Assessment completed</li>
            <li>
              {done > 0
                ? `Marked ${done} roadmap phase${done > 1 ? "s" : ""} complete`
                : "No roadmap phases marked yet"}
            </li>
            <li>Profile saved locally</li>
          </ul>
        </div>
      </div>
    </Section>
  );
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="surface-2 hairline border rounded-2xl p-6">
      <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-4 font-display text-3xl leading-tight">{value}</div>
      {sub && <div className="mt-1 text-sm text-muted-foreground">{sub}</div>}
    </div>
  );
}
