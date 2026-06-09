import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  CAREERS, CATEGORIES, type Career, type Profile,
  futureReadinessScore, rankCareers, recommendedLearning, ROADMAP,
} from "@/lib/futurepath/data";
import { Button, Eyebrow, Reveal, Section } from "./primitives";

function useCountUp(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

export function Results({
  profile, milestones, setMilestones, onReset,
}: {
  profile: Profile;
  milestones: boolean[];
  setMilestones: (m: boolean[]) => void;
  onReset: () => void;
}) {
  const ranked = rankCareers(profile);
  const top = ranked[0];
  const readiness = futureReadinessScore(profile);
  const animatedScore = useCountUp(top.score);
  const animatedReadiness = useCountUp(readiness);

  return (
    <div id="results">
      {/* Top match reveal */}
      <Section className="border-t hairline">
        <Reveal><Eyebrow>Your top match</Eyebrow></Reveal>
        <div className="mt-10 grid lg:grid-cols-[1fr_auto] gap-12 items-end">
          <Reveal delay={0.1}>
            <h2 className="text-6xl md:text-8xl font-semibold tracking-tight leading-[0.95]">
              {top.career.name}
            </h2>
            <p className="mt-6 max-w-2xl text-xl text-muted-foreground leading-relaxed">
              {top.career.description}
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="surface-2 hairline border rounded-3xl p-8 min-w-[240px] glow-ring">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Match score</div>
              <div className="mt-3 font-display text-7xl">{animatedScore}<span className="text-3xl text-muted-foreground">%</span></div>
              <div className="mt-4 text-sm text-muted-foreground">{top.career.demand} demand · Growth {top.career.growth}</div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.3}>
          <div className="mt-12 surface hairline border rounded-2xl p-8 max-w-3xl">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Why this fits you</div>
            <p className="mt-4 text-foreground/85 leading-relaxed">
              {whyItFits(profile, top.career)}
            </p>
          </div>
        </Reveal>

        {/* Other matches */}
        <Reveal delay={0.4}>
          <div className="mt-20 grid md:grid-cols-3 gap-4">
            {ranked.slice(1, 4).map(({ career, score }) => (
              <div key={career.name} className="surface hairline border rounded-2xl p-6 hover:border-foreground/30 transition-colors">
                <div className="flex items-start justify-between">
                  <h3 className="font-display text-xl">{career.name}</h3>
                  <span className="text-sm text-muted-foreground">{score}%</span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{career.description}</p>
                <div className="mt-4 text-xs text-foreground/60">{career.category} · {career.demand}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* Readiness + Skill gap */}
      <Section className="border-t hairline">
        <div className="grid lg:grid-cols-2 gap-12">
          <Reveal>
            <Eyebrow>Future readiness</Eyebrow>
            <h3 className="mt-6 text-3xl md:text-4xl font-semibold tracking-tight">How prepared you are for what's next.</h3>
            <div className="mt-10 flex items-end gap-8">
              <Gauge value={animatedReadiness} />
              <div>
                <div className="text-sm text-muted-foreground">Based on your skills, adaptability, learning mindset, and career alignment.</div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <Eyebrow>Skill gap</Eyebrow>
            <h3 className="mt-6 text-3xl md:text-4xl font-semibold tracking-tight">Where to focus next.</h3>
            <div className="mt-8 space-y-5">
              <SkillBlock label="Current strengths" items={profile.traits.slice(0, 4).length ? profile.traits.slice(0, 4) : ["Curiosity", "Adaptability"]} tone="strong" />
              <SkillBlock label="Skills to improve" items={top.career.skills.slice(0, 2)} tone="medium" />
              <SkillBlock label="Skills to learn next" items={top.career.skills.slice(2)} tone="light" />
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Roadmap */}
      <Section className="border-t hairline">
        <Reveal><Eyebrow>Your roadmap</Eyebrow></Reveal>
        <Reveal delay={0.1}>
          <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">Six phases. One direction.</h3>
        </Reveal>
        <div className="mt-16 space-y-4">
          {ROADMAP.map((p, i) => (
            <Reveal key={p.phase} delay={i * 0.04}>
              <button
                onClick={() => {
                  const next = [...milestones];
                  next[i] = !next[i];
                  setMilestones(next);
                }}
                aria-pressed={milestones[i]}
                className={`w-full text-left grid grid-cols-[80px_1fr_auto] items-center gap-6 p-6 rounded-2xl border transition-all ${
                  milestones[i] ? "surface-2 border-accent/40" : "surface hairline hover:border-foreground/30"
                }`}
              >
                <div className="font-display text-xl text-muted-foreground">{p.phase}</div>
                <div>
                  <div className="font-display text-xl">{p.title}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{p.desc}</div>
                </div>
                <div className={`size-8 rounded-full border flex items-center justify-center ${milestones[i] ? "bg-accent border-accent text-accent-foreground" : "hairline"}`}>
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
      <Section className="border-t hairline">
        <Reveal><Eyebrow>Salary insights</Eyebrow></Reveal>
        <Reveal delay={0.1}>
          <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">What earning looks like.</h3>
          <p className="mt-4 text-muted-foreground max-w-2xl">Indicative annual ranges in USD (thousands) across experience levels for your top matches.</p>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="mt-12 surface hairline border rounded-2xl p-6 h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ranked.slice(0, 5).map(({ career }) => ({ name: career.name, Entry: career.salary.entry, Mid: career.salary.mid, Senior: career.salary.senior }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                <Tooltip contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
                <Bar dataKey="Entry" fill="rgba(255,255,255,0.4)" radius={[6,6,0,0]} />
                <Bar dataKey="Mid" fill="rgba(255,255,255,0.7)" radius={[6,6,0,0]} />
                <Bar dataKey="Senior" fill="#8AB4FF" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Reveal>
      </Section>

      {/* Learning */}
      <Section className="border-t hairline">
        <Reveal><Eyebrow>Recommended learning</Eyebrow></Reveal>
        <Reveal delay={0.1}>
          <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">What to study, in order.</h3>
        </Reveal>
        <Learning career={top.career} />
      </Section>

      {/* Dashboard */}
      <Dashboard profile={profile} readiness={readiness} top={top} milestones={milestones} onReset={onReset} />
    </div>
  );
}

function whyItFits(profile: Profile, career: Career) {
  const traits = career.traits.filter(t => profile.traits.includes(t));
  const interests = career.interests.filter(i => profile.interests.includes(i));
  const parts = [
    traits.length ? `Your strengths in ${traits.slice(0, 2).join(" and ")} align with the core demands of this role.` : "",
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
        <circle cx="100" cy="100" r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth="10" fill="none" />
        <motion.circle
          cx="100" cy="100" r={radius} stroke="#8AB4FF" strokeWidth="10" fill="none" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: [0.22,1,0.36,1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-display text-5xl">{value}</div>
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground mt-1">/ 100</div>
      </div>
    </div>
  );
}

function SkillBlock({ label, items, tone }: { label: string; items: string[]; tone: "strong" | "medium" | "light" }) {
  const widths = { strong: "85%", medium: "55%", light: "30%" }[tone];
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-xs text-foreground/50">{items.length} items</span>
      </div>
      <div className="mt-2 h-1 bg-white/8 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} whileInView={{ width: widths }} viewport={{ once: true }} transition={{ duration: 1, ease: [0.22,1,0.36,1] }} className="h-full bg-accent" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map(i => <span key={i} className="px-3 py-1 rounded-full surface-2 hairline border text-xs">{i}</span>)}
      </div>
    </div>
  );
}

function CareerExplorer() {
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");
  const filtered = CAREERS.filter(c =>
    (cat === "All" || c.category === cat) &&
    (q === "" || c.name.toLowerCase().includes(q.toLowerCase()))
  );
  return (
    <Section className="border-t hairline">
      <Reveal><Eyebrow>Career explorer</Eyebrow></Reveal>
      <Reveal delay={0.1}>
        <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">Browse the universe.</h3>
      </Reveal>

      <div className="mt-12 flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search careers…"
          aria-label="Search careers"
          className="surface-2 hairline border rounded-full px-5 py-3 w-full md:w-80 text-sm focus:outline-none focus:border-accent"
        />
        <div className="flex flex-wrap gap-2">
          {["All", ...CATEGORIES].map(c => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-full text-xs border transition ${cat === c ? "bg-foreground text-background border-foreground" : "hairline text-muted-foreground hover:text-foreground"}`}
            >{c}</button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(c => (
          <div key={c.name} className="surface hairline border rounded-2xl p-6 hover:border-foreground/30 transition-colors">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{c.category}</div>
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

function Learning({ career }: { career: Career }) {
  const rec = recommendedLearning(career);
  const groups: [string, string[]][] = [
    ["Books", rec.books],
    ["Courses", rec.courses],
    ["Certifications", rec.certifications],
    ["Projects", rec.projects],
  ];
  return (
    <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
      {groups.map(([label, items]) => (
        <div key={label} className="surface hairline border rounded-2xl p-6">
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
          <ul className="mt-4 space-y-3">
            {items.map(i => <li key={i} className="text-sm text-foreground/85 leading-snug">{i}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Dashboard({
  profile, readiness, top, milestones, onReset,
}: {
  profile: Profile; readiness: number; top: { career: Career; score: number };
  milestones: boolean[]; onReset: () => void;
}) {
  const done = milestones.filter(Boolean).length;
  return (
    <Section id="dashboard" className="border-t hairline">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow>Personal dashboard</Eyebrow>
          <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">Welcome back, {profile.name || "explorer"}.</h3>
        </div>
        <div className="flex gap-2 no-print">
          <Button onClick={() => window.print()}>Download report</Button>
          <Button variant="outline" onClick={onReset}>Restart</Button>
        </div>
      </div>

      <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="Future readiness" value={`${readiness}`} sub="/ 100" />
        <Card label="Top match" value={top.career.name} sub={`${top.score}% fit`} />
        <Card label="Roadmap progress" value={`${done}`} sub={`of ${milestones.length} phases`} />
        <Card label="Stream" value={profile.stream || "—"} sub={profile.workPref || "—"} />
      </div>

      <div className="mt-6 grid lg:grid-cols-2 gap-4">
        <div className="surface hairline border rounded-2xl p-6">
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Recommended next steps</div>
          <ol className="mt-4 space-y-3 text-sm">
            <li>1 — Block 30 minutes this week to start "{top.career.skills[0]}".</li>
            <li>2 — Join one online community focused on {top.career.category}.</li>
            <li>3 — Ship one tiny public artifact in the next 14 days.</li>
          </ol>
        </div>
        <div className="surface hairline border rounded-2xl p-6">
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Recent activity</div>
          <ul className="mt-4 space-y-3 text-sm text-foreground/85">
            <li>Assessment completed</li>
            <li>{done > 0 ? `Marked ${done} roadmap phase${done > 1 ? "s" : ""} complete` : "No roadmap phases marked yet"}</li>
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
