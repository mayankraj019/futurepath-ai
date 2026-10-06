import logoSrc from "@/assets/logo.png";
import type {
  CareerMatchResult,
  PersonalizedLearningRecommendations,
  PersonalizedRoadmapPhase,
  Profile,
} from "@/lib/futurepath/data";
import type { DynamicMarketIntelligence } from "@/lib/futurepath/geminiMarketService";

interface PrintReportProps {
  profile: Profile;
  top: CareerMatchResult;
  roadmap: PersonalizedRoadmapPhase[];
  learningRecs?: PersonalizedLearningRecommendations;
  dynamicMarket: DynamicMarketIntelligence | null;
  selectedLocation: string;
}

export function PrintReport({
  profile,
  top,
  roadmap,
  learningRecs,
  dynamicMarket,
  selectedLocation,
}: PrintReportProps) {
  const dateStr = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const reportId = `FP-${Math.abs(
    (profile.name || "USER").split("").reduce((acc, c) => acc + c.charCodeAt(0), 1000) * 73,
  )
    .toString(16)
    .toUpperCase()
    .slice(0, 6)}`;

  const candidateName = profile.name?.trim() || "Career Explorer";
  const prediction = top.realWorldPrediction;

  const displayRationale =
    top.positiveSignals && top.positiveSignals.length > 0
      ? top.positiveSignals.slice(0, 2).join(". ") + "."
      : top.career.description;

  return (
    <div className="print-report-container text-slate-900 bg-white font-sans antialiased text-[11pt] leading-normal">
      {/* ============================================================== */}
      {/* PAGE 1: EXECUTIVE CAREER FIT & MARKET ANALYSIS                */}
      {/* ============================================================== */}
      <div className="print-page relative p-8 min-h-[297mm] flex flex-col justify-between">
        {/* Subtle Watermark */}
        <div className="print-watermark" aria-hidden="true">
          FUTUREPATH
        </div>

        <div>
          {/* Document Header */}
          <header className="border-b-2 border-slate-900 pb-4 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <img
                src={logoSrc}
                alt="FuturePath Logo"
                className="w-10 h-10 object-contain rounded-md border border-slate-200"
              />
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 uppercase">
                  FuturePath
                </h1>
                <p className="text-[9pt] font-semibold tracking-wider text-slate-500 uppercase">
                  Personalized Career Assessment & Growth Intelligence Report
                </p>
              </div>
            </div>

            <div className="text-right text-[8.5pt] text-slate-600 font-mono">
              <div>
                <strong>Report ID:</strong> {reportId}
              </div>
              <div>
                <strong>Date:</strong> {dateStr}
              </div>
              <div>
                <strong>Classification:</strong> Confidential / Personal
              </div>
            </div>
          </header>

          {/* Candidate Profile Summary */}
          <section className="mt-5 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h2 className="text-[8.5pt] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Candidate Evaluation Profile
            </h2>
            <div className="grid grid-cols-3 gap-3 text-[9.5pt]">
              <div>
                <span className="text-slate-500 block text-[8pt]">Full Name</span>
                <span className="font-semibold text-slate-900">{candidateName}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[8pt]">Education Level</span>
                <span className="font-semibold text-slate-900">{profile.education || "Undergraduate / Graduate"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[8pt]">Academic Stream</span>
                <span className="font-semibold text-slate-900">{profile.stream || "General / Technology"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[8pt]">Target Market</span>
                <span className="font-semibold text-slate-900">
                  {selectedLocation} ({dynamicMarket?.currency || "Local Currency"})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[8pt]">Work Preference</span>
                <span className="font-semibold text-slate-900">{profile.workPref || "Flexible / Hybrid"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[8pt]">Core Traits</span>
                <span className="font-semibold text-slate-900 truncate block">
                  {profile.traits.slice(0, 3).join(", ") || "Analytical, Driven"}
                </span>
              </div>
            </div>
          </section>

          {/* Primary Matched Career Banner */}
          <section className="mt-5 border-2 border-slate-900 rounded-xl p-5 bg-gradient-to-r from-slate-50 to-white">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[8.5pt] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-white inline-block mb-1.5">
                  Top Recommended Career Match
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {top.career.name}
                </h3>
                <p className="text-[9.5pt] text-slate-600 mt-1 max-w-xl">
                  {top.career.description}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[8pt] text-slate-500 uppercase tracking-wider block">
                  Compatibility Fit
                </span>
                <span className="text-4xl font-extrabold text-slate-900">{top.score}%</span>
                <span className="text-[8pt] font-semibold text-emerald-700 block uppercase">
                  {top.confidence} Confidence
                </span>
              </div>
            </div>

            {/* 4 Core Quantitative Metrics */}
            <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-4 gap-2.5 text-center">
              <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                <span className="text-[7.5pt] uppercase text-slate-500 font-semibold block">
                  Future Readiness
                </span>
                <span className="text-lg font-bold text-slate-900">{top.readiness ?? 50} / 100</span>
                <span className="text-[7.5pt] text-slate-600 block mt-0.5">Scored Index</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                <span className="text-[7.5pt] uppercase text-slate-500 font-semibold block">
                  Transition Feasibility
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {prediction?.transitionFeasibility ?? 75}%
                </span>
                <span className="text-[7.5pt] text-emerald-700 font-medium block mt-0.5">
                  {prediction?.feasibilityTier ?? "Favorable"}
                </span>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                <span className="text-[7.5pt] uppercase text-slate-500 font-semibold block">
                  Estimated Runway
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {prediction?.estimatedRunwayMonths ?? "3–6"} mos
                </span>
                <span className="text-[7.5pt] text-slate-600 block mt-0.5">To Job-Ready</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                <span className="text-[7.5pt] uppercase text-slate-500 font-semibold block">
                  AI Resilience Shield
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {dynamicMarket?.aiDisruptionModel?.humanLeverageScore ??
                    prediction?.aiResilienceScore ??
                    80}
                  %
                </span>
                <span className="text-[7.5pt] text-blue-700 font-medium block mt-0.5">
                  High Human Leverage
                </span>
              </div>
            </div>
          </section>

          {/* Strategic Rationale & Market Verdict */}
          <section className="mt-5 grid grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
              <h4 className="text-[8.5pt] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Why This Role Fits You
              </h4>
              <p className="text-[9pt] text-slate-700 leading-relaxed">
                {displayRationale}
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
              <h4 className="text-[8.5pt] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                2026 Labor Market Analysis
              </h4>
              <p className="text-[9pt] text-slate-700 leading-relaxed italic">
                "{dynamicMarket?.aiVerdict ||
                  `Strong demand in ${selectedLocation} driven by modernization and specialized practitioner requirements.`}"
              </p>
            </div>
          </section>

          {/* Localized Compensation Breakdown */}
          {dynamicMarket?.salary && (
            <section className="mt-5 border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-[8.5pt] font-bold text-slate-700 uppercase tracking-wider">
                  Calibrated Market Compensation ({dynamicMarket.location})
                </h4>
                <span className="text-[8pt] font-mono text-slate-500">
                  Currency: {dynamicMarket.currency} ({dynamicMarket.currencySymbol})
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                  <span className="text-[7.5pt] uppercase text-slate-500 font-semibold block">
                    Entry Level
                  </span>
                  <span className="text-sm font-bold text-slate-900">{dynamicMarket.salary.entry}</span>
                </div>
                <div className="bg-slate-100 border border-slate-300 rounded-lg p-2">
                  <span className="text-[7.5pt] uppercase text-slate-700 font-bold block">
                    Mid-Level Baseline
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {dynamicMarket.salary.mid}
                  </span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                  <span className="text-[7.5pt] uppercase text-slate-500 font-semibold block">
                    Senior / Lead Tier
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {dynamicMarket.salary.senior}
                  </span>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Page Footer */}
        <footer className="border-t border-slate-200 pt-3 flex items-center justify-between text-[8pt] text-slate-500 font-mono">
          <span>FuturePath Assessment Report · {candidateName}</span>
          <span>Page 1 of 3</span>
        </footer>
      </div>

      {/* ============================================================== */}
      {/* PAGE 2: SKILL GAP MATRIX & 6-PHASE STRATEGIC ROADMAP           */}
      {/* ============================================================== */}
      <div className="print-page print-page-break relative p-8 min-h-[297mm] flex flex-col justify-between">
        {/* Subtle Watermark */}
        <div className="print-watermark" aria-hidden="true">
          FUTUREPATH
        </div>

        <div>
          {/* Page Subheader */}
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between text-[8.5pt] text-slate-500 font-mono">
            <span className="uppercase font-semibold text-slate-800">
              FuturePath · Strategic Roadmap & Skill Readiness
            </span>
            <span>Candidate: {candidateName}</span>
          </div>

          {/* Skill Gap Analysis Matrix */}
          <section className="mt-4 border border-slate-200 rounded-xl p-4 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
              Skill Gap & Competency Analysis
            </h3>

            <div className="grid grid-cols-3 gap-3 text-[9pt]">
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <span className="text-[8pt] uppercase font-bold text-emerald-800 block mb-1">
                  Demonstrated Strengths
                </span>
                <ul className="space-y-1 text-slate-700">
                  {(top.strengthsList && top.strengthsList.length > 0
                    ? top.strengthsList.map((s) => s.name)
                    : profile.traits.slice(0, 4)
                  ).slice(0, 4).map((str) => (
                    <li key={str} className="flex items-center gap-1.5">
                      <span className="text-emerald-600 font-bold">✓</span> {str}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <span className="text-[8pt] uppercase font-bold text-amber-800 block mb-1">
                  High-Priority Skill Gaps
                </span>
                <ul className="space-y-1 text-slate-700">
                  {(top.criticalGaps && top.criticalGaps.length > 0
                    ? top.criticalGaps
                    : top.skillGaps
                  ).slice(0, 4).map((gap) => (
                    <li key={gap} className="flex items-center gap-1.5">
                      <span className="text-amber-600 font-bold">▲</span> {gap}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <span className="text-[8pt] uppercase font-bold text-blue-800 block mb-1">
                  Advanced Roadmap Skills
                </span>
                <ul className="space-y-1 text-slate-700">
                  {top.career.skills.slice(2, 6).map((skill) => (
                    <li key={skill} className="flex items-center gap-1.5">
                      <span className="text-blue-600 font-bold">•</span> {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 6-Phase Strategic Execution Roadmap */}
          <section className="mt-5">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                6-Phase Execution Roadmap to Role Readiness
              </h3>
              <span className="text-[8pt] text-slate-500 font-mono">
                Progression: LEARN → PRACTICE → BUILD → PROVE
              </span>
            </div>

            <div className="space-y-2.5">
              {roadmap.slice(0, 6).map((phase) => (
                <div
                  key={phase.phase}
                  className="border border-slate-200 rounded-lg p-3 bg-white print-avoid-break flex items-start gap-3"
                >
                  <div className="w-12 h-12 rounded bg-slate-100 border border-slate-200 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[7.5pt] uppercase font-mono text-slate-500">PHASE</span>
                    <span className="text-sm font-bold text-slate-900">{phase.phase}</span>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-[10pt] font-bold text-slate-900">{phase.title}</h4>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {phase.stage && (
                          <span className="text-[7pt] font-bold uppercase px-1.5 py-0.5 rounded border border-slate-300 text-slate-700">
                            {phase.stage}
                          </span>
                        )}
                        {phase.priority === "Critical" && (
                          <span className="text-[7pt] font-bold uppercase px-1.5 py-0.5 rounded bg-red-100 border border-red-300 text-red-800">
                            Critical
                          </span>
                        )}
                        {phase.estimatedEffort && (
                          <span className="text-[7pt] font-mono text-slate-500">
                            {phase.estimatedEffort}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-[8.5pt] text-slate-600 mt-1 leading-snug">{phase.desc}</p>
                    {phase.reason && (
                      <p className="text-[8pt] text-slate-500 mt-1 italic">
                        <strong>Why:</strong> {phase.reason}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Page Footer */}
        <footer className="border-t border-slate-200 pt-3 flex items-center justify-between text-[8pt] text-slate-500 font-mono">
          <span>FuturePath Assessment Report · {candidateName}</span>
          <span>Page 2 of 3</span>
        </footer>
      </div>

      {/* ============================================================== */}
      {/* PAGE 3: ACTION SPRINT, CURATED CURRICULUM & NEXT STEPS          */}
      {/* ============================================================== */}
      <div className="print-page print-page-break relative p-8 min-h-[297mm] flex flex-col justify-between">
        {/* Subtle Watermark */}
        <div className="print-watermark" aria-hidden="true">
          FUTUREPATH
        </div>

        <div>
          {/* Page Subheader */}
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between text-[8.5pt] text-slate-500 font-mono">
            <span className="uppercase font-semibold text-slate-800">
              FuturePath · Action Sprint & Recommended Curriculum
            </span>
            <span>Candidate: {candidateName}</span>
          </div>

          {/* Project Sprint Brief */}
          {dynamicMarket?.personalizedSprintBrief && (
            <section className="mt-4 border-2 border-slate-300 rounded-xl p-4 bg-slate-50">
              <span className="text-[7.5pt] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-white inline-block mb-1.5">
                AI-Synthesized Capstone Sprint
              </span>
              <h3 className="text-base font-bold text-slate-900">
                {dynamicMarket.personalizedSprintBrief.suggestedProjectName}
              </h3>
              <p className="text-[9pt] text-slate-600 mt-1 leading-snug">
                {dynamicMarket.personalizedSprintBrief.whyThisUserNeedsIt}
              </p>
              <div className="mt-2 text-[8.5pt] text-slate-800 font-medium">
                <strong>Next Immediate Action:</strong>{" "}
                {dynamicMarket.personalizedSprintBrief.firstActionableStep}
              </div>
            </section>
          )}

          {/* Curated Learning Resources */}
          {learningRecs && (
            <section className="mt-5">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                Curated Learning Curriculum for {top.career.name}
              </h3>

              <div className="grid grid-cols-2 gap-3 text-[8.5pt]">
                {/* Courses */}
                <div className="border border-slate-200 rounded-lg p-3 bg-white">
                  <span className="text-[8pt] uppercase font-bold text-slate-700 block mb-1.5 border-b border-slate-100 pb-1">
                    Recommended Courses
                  </span>
                  <ul className="space-y-2">
                    {learningRecs.courses.slice(0, 3).map((item) => (
                      <li key={item.id}>
                        <div className="font-semibold text-slate-900">{item.title}</div>
                        <div className="text-[7.5pt] text-slate-500">
                          {item.difficulty} • {item.estimatedTime} • {item.cost}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Books */}
                <div className="border border-slate-200 rounded-lg p-3 bg-white">
                  <span className="text-[8pt] uppercase font-bold text-slate-700 block mb-1.5 border-b border-slate-100 pb-1">
                    Canonical Literature & Books
                  </span>
                  <ul className="space-y-2">
                    {learningRecs.books.slice(0, 3).map((item) => (
                      <li key={item.id}>
                        <div className="font-semibold text-slate-900">{item.title}</div>
                        <div className="text-[7.5pt] text-slate-500">
                          {item.difficulty} • {item.estimatedTime} • {item.cost}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Certifications */}
                <div className="border border-slate-200 rounded-lg p-3 bg-white">
                  <span className="text-[8pt] uppercase font-bold text-slate-700 block mb-1.5 border-b border-slate-100 pb-1">
                    Industry Certifications
                  </span>
                  <ul className="space-y-2">
                    {learningRecs.certifications.slice(0, 3).map((item) => (
                      <li key={item.id}>
                        <div className="font-semibold text-slate-900">{item.title}</div>
                        <div className="text-[7.5pt] text-slate-500">
                          {item.difficulty} • {item.estimatedTime} • {item.cost}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Projects */}
                <div className="border border-slate-200 rounded-lg p-3 bg-white">
                  <span className="text-[8pt] uppercase font-bold text-slate-700 block mb-1.5 border-b border-slate-100 pb-1">
                    Portfolio Proof Projects
                  </span>
                  <ul className="space-y-2">
                    {learningRecs.projects.slice(0, 3).map((item) => (
                      <li key={item.id}>
                        <div className="font-semibold text-slate-900">{item.title}</div>
                        <div className="text-[7.5pt] text-slate-500">
                          {item.difficulty} • {item.estimatedTime} • {item.cost}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* Immediate 30-Day Next Steps */}
          <section className="mt-5 border border-slate-200 rounded-xl p-4 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
              Recommended 30-Day Action Plan
            </h3>
            <ol className="space-y-1.5 text-[9pt] text-slate-800">
              <li className="flex items-baseline gap-2">
                <span className="font-bold text-slate-900">01.</span>
                <span>
                  <strong>Week 1:</strong> Dedicate 30 minutes to review and kick off Phase 1 curriculum in{" "}
                  <em>{top.career.skills[0]}</em>.
                </span>
              </li>
              <li className="flex items-baseline gap-2">
                <span className="font-bold text-slate-900">02.</span>
                <span>
                  <strong>Week 2–3:</strong> Connect with at least one active practitioner or community in{" "}
                  <em>{top.career.category}</em>.
                </span>
              </li>
              <li className="flex items-baseline gap-2">
                <span className="font-bold text-slate-900">03.</span>
                <span>
                  <strong>Week 4:</strong> Ship and publish one verified public artifact to demonstrate practical proficiency.
                </span>
              </li>
            </ol>
          </section>
        </div>

        {/* Document Certification Footer */}
        <footer className="border-t-2 border-slate-900 pt-3 flex items-center justify-between text-[8pt] text-slate-600 font-mono">
          <div>
            <span>Generated by FuturePath Career Intelligence Engine</span>
            <span className="mx-2">•</span>
            <span>https://futurepath.ai</span>
          </div>
          <span>Page 3 of 3</span>
        </footer>
      </div>
    </div>
  );
}
