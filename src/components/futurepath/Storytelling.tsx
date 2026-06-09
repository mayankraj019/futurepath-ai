import { Reveal, Section, Eyebrow } from "./primitives";

const lines = [
  "What careers suit them.",
  "What skills they should develop.",
  "What opportunities exist.",
  "How to prepare for the future.",
];

export function Storytelling() {
  return (
    <Section id="story">
      <Reveal><Eyebrow>The gap</Eyebrow></Reveal>
      <Reveal delay={0.05}>
        <h2 className="mt-6 text-4xl md:text-6xl font-semibold tracking-tight max-w-3xl text-balance">
          Many people don't know
        </h2>
      </Reveal>

      <div className="mt-16 md:mt-24 space-y-10 md:space-y-14 max-w-3xl">
        {lines.map((l, i) => (
          <Reveal key={l} delay={i * 0.08}>
            <p className="text-3xl md:text-5xl font-semibold tracking-tight gradient-text">
              {l}
            </p>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.2}>
        <p className="mt-24 text-xl md:text-2xl text-muted-foreground max-w-2xl leading-relaxed">
          FuturePath AI helps bridge that gap — turning self-knowledge into a real, actionable plan for the years ahead.
        </p>
      </Reveal>
    </Section>
  );
}
