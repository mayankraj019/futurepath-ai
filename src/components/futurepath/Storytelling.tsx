import { Reveal, Section, Eyebrow } from "./primitives";

const CHALLENGES = [
  {
    number: "01",
    tag: "Direction",
    title: "Finding the right career fit",
    question: "Which careers genuinely match their unique strengths, traits, and values?",
    detail:
      "Overcoming guesswork and generic tests to uncover deep, multidimensional compatibility.",
  },
  {
    number: "02",
    tag: "Skill Gaps",
    title: "Prioritizing the right capabilities",
    question: "Which high-value skills must they develop to become job-ready?",
    detail:
      "Targeting high-priority deficits instead of getting overwhelmed by endless coursework.",
  },
  {
    number: "03",
    tag: "Market Reality",
    title: "Navigating real-world opportunity",
    question: "Where do genuine market demand and sustainable growth actually exist?",
    detail: "Factoring in AI resilience, automation disruption, and 10-year industry trajectories.",
  },
  {
    number: "04",
    tag: "Execution",
    title: "Structuring the journey forward",
    question: "How should they prepare systematically to achieve their target role?",
    detail:
      "Transforming ambiguous ambitions into a clear Learn → Practice → Build → Prove roadmap.",
  },
];

export function Storytelling() {
  return (
    <Section id="story">
      <Reveal>
        <Eyebrow>The Career Gap</Eyebrow>
      </Reveal>

      <div className="mt-8 max-w-3xl">
        <Reveal delay={0.05}>
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.08] text-balance cursor-default hover:text-white transition-colors duration-300">
            Most people navigate their careers without a clear roadmap.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 text-lg md:text-xl text-muted-foreground leading-relaxed hover:text-foreground/90 transition-colors duration-300 cursor-default">
            When planning for the future, ambitious individuals consistently face four critical
            uncertainties:
          </p>
        </Reveal>
      </div>

      {/* 4 Pillars Card Grid */}
      <div className="mt-14 md:mt-20 grid md:grid-cols-2 gap-5">
        {CHALLENGES.map((c, i) => (
          <Reveal key={c.number} delay={0.08 + i * 0.12} yOffset={60} className="h-full">
            <div className="surface hairline border rounded-2xl p-7 md:p-8 h-full flex flex-col justify-between interactive-card group cursor-default">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground group-hover:text-accent transition-colors duration-300">
                    Phase {c.number}
                  </span>
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border border-white/10 surface-2 text-muted-foreground group-hover:border-accent/40 group-hover:text-foreground transition-all duration-300">
                    {c.tag}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl md:text-2xl font-medium tracking-tight text-foreground group-hover:text-white group-hover:translate-x-1.5 transition-all duration-300">
                  {c.question}
                </h3>
              </div>
              <p className="mt-5 pt-4 border-t hairline text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/90 transition-colors duration-300">
                {c.detail}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
