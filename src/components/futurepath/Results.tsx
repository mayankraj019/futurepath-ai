import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CAREERS,
  CATEGORIES,
  COUNTRIES,
  LOCATIONS,
  POPULAR_COUNTRIES,
  type Career,
  type Profile,
  type CareerMatchResult,
  rankCareers,
  ROADMAP,
  generatePersonalizedRoadmap,
  getPersonalizedLearningRecommendations,
  type RankedLearningResource,
  type PersonalizedLearningRecommendations,
} from "@/lib/futurepath/data";
import {
  type DynamicMarketIntelligence,
  type DynamicRecommendation,
  generateLocalMarketIntelligence,
  getLocationDefaults,
} from "@/lib/futurepath/geminiMarketService";
import { evaluateRealWorldPrediction } from "@/lib/futurepath/marketPredictionEngine";
import {
  getDynamicMarketInsights,
  getDynamicRecommendations,
} from "@/lib/futurepath/serverMarketFn";
import { Button, Eyebrow, Reveal, Section } from "./primitives";
import { PrintReport } from "./PrintReport";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/supabase/AuthContext";
import { recordUserActivity, getUserActivities } from "@/lib/supabase/userDataService";
import type { UserActivityRow } from "@/lib/supabase/types";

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

  return <span>{val}</span>;
}

// Client-side in-memory caches to guarantee 0ms transitions on repeat explorations
const clientDynamicRecsCache = new Map<string, DynamicRecommendation[]>();
const clientMarketIntelCache = new Map<string, DynamicMarketIntelligence>();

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
  }, [profile]);

  // Selected active career ID state (defaults to first match)
  const [selectedCareerId, setSelectedCareerId] = useState<string>("");

  // Top active career match based on user selection
  const top = useMemo(() => {
    if (selectedCareerId) {
      const match = ranked.find((r) => r.career.id === selectedCareerId);
      if (match) return match;
    }
    return ranked[0];
  }, [ranked, selectedCareerId]);

  // Location grounding state
  const [selectedLocation, setSelectedLocation] = useState<string>(
    profile.location && profile.location !== "Global / Remote" ? profile.location : "India",
  );

  const clientRecsKey = `${selectedLocation.toLowerCase()}:${profile.education || "std"}:${profile.stream || "std"}:${(profile.interests || []).join(",")}:${(profile.goals || []).join(",")}`;

  // Dynamic recommendations fetched via Gemini API (cached for 0ms transitions)
  const [dynamicRecs, setDynamicRecs] = useState<DynamicRecommendation[] | null>(() => {
    return clientDynamicRecsCache.get(clientRecsKey) || null;
  });

  // Fetch dynamic recommendations via Gemini API on profile/location changes
  useEffect(() => {
    if (clientDynamicRecsCache.has(clientRecsKey)) {
      setDynamicRecs(clientDynamicRecsCache.get(clientRecsKey)!);
      return;
    }

    let mounted = true;
    getDynamicRecommendations({
      data: {
        profile: { ...profile, location: selectedLocation },
        location: selectedLocation,
      },
    })
      .then((res) => {
        if (!mounted || !res || res.length === 0) return;
        clientDynamicRecsCache.set(clientRecsKey, res);
        setDynamicRecs(res);
      })
      .catch((err) => {
        console.warn("[FuturePath Recs] Error fetching dynamic recommendations:", err);
      });

    return () => {
      mounted = false;
    };
  }, [clientRecsKey, selectedLocation, profile]);

  // Step 3: Readiness score directly from top match
  const readiness = top?.readiness ?? 50;

  // Step 4: Memoized roadmap synthesis (cached against milestone clicks)
  const roadmap = useMemo(() => {
    if (!top) return ROADMAP;
    return generatePersonalizedRoadmap(profile, top.career, top);
  }, [profile, top]);

  // Step 5: Memoized learning resource recommendations
  const learningRecs = useMemo(() => {
    if (!top) return undefined;
    return getPersonalizedLearningRecommendations(profile, top.career, top);
  }, [profile, top]);

  const clientMarketKey = `${top?.career.id || "std"}:${selectedLocation.toLowerCase()}:${profile.education || "std"}:${profile.stream || "std"}`;

  const [dynamicMarket, setDynamicMarket] = useState<DynamicMarketIntelligence | null>(() => {
    if (clientMarketIntelCache.has(clientMarketKey)) {
      return clientMarketIntelCache.get(clientMarketKey)!;
    }
    const loc =
      profile.location && profile.location !== "Global / Remote" ? profile.location : "India";
    return top ? generateLocalMarketIntelligence(top.career, loc, profile) : null;
  });
  const [loadingMarket, setLoadingMarket] = useState(false);

  // Sync selected location if profile.location changes
  useEffect(() => {
    if (profile.location) {
      setSelectedLocation(profile.location);
    }
  }, [profile.location]);

  // Synchronously convert currency and intelligence with 0ms lag upon location selection
  const handleLocationChange = (loc: string) => {
    setSelectedLocation(loc);
    const newKey = `${top?.career.id || "std"}:${loc.toLowerCase()}:${profile.education || "std"}:${profile.stream || "std"}`;
    if (clientMarketIntelCache.has(newKey)) {
      setDynamicMarket(clientMarketIntelCache.get(newKey)!);
    } else if (top) {
      const instantIntel = generateLocalMarketIntelligence(top.career, loc, {
        ...profile,
        location: loc,
      });
      setDynamicMarket(instantIntel);
    }
  };

  // Keep dynamic market intelligence aligned when user switches active career or location
  useEffect(() => {
    if (!top) return;
    if (clientMarketIntelCache.has(clientMarketKey)) {
      setDynamicMarket(clientMarketIntelCache.get(clientMarketKey)!);
    } else {
      setDynamicMarket(
        generateLocalMarketIntelligence(top.career, selectedLocation, {
          ...profile,
          location: selectedLocation,
        }),
      );
    }
  }, [top, selectedLocation, clientMarketKey, profile]);

  // Real-world career prediction dynamically calibrated to selectedLocation
  const prediction = useMemo(() => {
    if (!top) return null;
    return evaluateRealWorldPrediction({ ...profile, location: selectedLocation }, top.career);
  }, [profile, selectedLocation, top]);

  // Fetch live market intelligence via TanStack Start Server Function (cached for 0ms transitions)
  useEffect(() => {
    if (!top) return;
    if (clientMarketIntelCache.has(clientMarketKey)) {
      setDynamicMarket(clientMarketIntelCache.get(clientMarketKey)!);
      return;
    }

    let mounted = true;
    setLoadingMarket(true);

    getDynamicMarketInsights({
      data: {
        careerId: top.career.id,
        location: selectedLocation,
        profile: { ...profile, location: selectedLocation },
      },
    })
      .then((res) => {
        if (!mounted || !res) return;
        clientMarketIntelCache.set(clientMarketKey, res);
        setDynamicMarket(res);
      })
      .catch((err) => {
        console.warn("[FuturePath Market] Error loading market intelligence:", err);
      })
      .finally(() => {
        if (mounted) setLoadingMarket(false);
      });

    return () => {
      mounted = false;
    };
  }, [top, selectedLocation, clientMarketKey, profile]);

  // Step 7: Memoized chart salary data calibrated for selected geography
  const chartData = useMemo(() => {
    const loc = getLocationDefaults(selectedLocation);
    const multiplier = loc.currency === "INR" ? 0.12 : loc.rateMultiplier;

    return ranked.slice(0, 5).map(({ career }) => ({
      name: career.name,
      Entry: Math.round(career.salary.entry * multiplier),
      Mid: Math.round(career.salary.mid * multiplier),
      Senior: Math.round(career.salary.senior * multiplier),
    }));
  }, [ranked, selectedLocation]);

  const activeDynamic = dynamicRecs?.find((d) => d.careerId === top.career.id);
  const displayScore = activeDynamic?.matchScore ?? top.score;
  const displayRationale = activeDynamic?.rationale || whyItFits(profile, top.career, top);

  const otherMatches = useMemo(() => {
    return ranked
      .filter((r) => r.career.id !== top.career.id)
      .slice(0, 3)
      .map((r) => {
        const dyn = dynamicRecs?.find((d) => d.careerId === r.career.id);
        return {
          ...r,
          score: dyn?.matchScore ?? r.score,
          dynamicInfo: dyn,
        };
      });
  }, [ranked, top.career.id, dynamicRecs]);

  const enrichedTop = useMemo(() => {
    if (!top) return top;
    return {
      ...top,
      realWorldPrediction: prediction || top.realWorldPrediction,
    };
  }, [top, prediction]);

  return (
    <div id="results">
      <div className="screen-only">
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
                <AnimatedNumber value={displayScore} />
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
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Why this fits you
              </div>
            </div>
            <p className="mt-4 text-foreground/85 leading-relaxed">{displayRationale}</p>
            {dynamicMarket?.aiVerdict && (
              <div className="mt-4 pt-4 border-t hairline">
                <div className="text-[10px] uppercase font-semibold text-accent/90 tracking-wider mb-1.5 flex items-center gap-1.5">
                  <span>✦</span> Live 2026 Market Verdict
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed italic">
                  "{dynamicMarket.aiVerdict}"
                </p>
              </div>
            )}
          </div>
        </Reveal>

        {/* Other matches */}
        <Reveal delay={0.4}>
          <div className="mt-20">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Alternative matching pathways
              </span>
              <span className="text-xs text-muted-foreground hidden sm:inline">
                Click any path to load its dynamic analysis
              </span>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {otherMatches.map(({ career, score, dynamicInfo }) => (
                <button
                  key={career.name}
                  onClick={() => {
                    setSelectedCareerId(career.id);
                    const el = document.getElementById("results");
                    el?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="surface hairline border rounded-2xl p-6 text-left interactive-card group cursor-pointer hover:border-accent/60 transition-all duration-200"
                >
                  <div className="flex items-start justify-between">
                    <h3 className="font-display text-xl group-hover:text-white group-hover:translate-x-1 transition-all duration-200">
                      {career.name}
                    </h3>
                    <span className="text-sm font-semibold text-accent">{score}%</span>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground line-clamp-2 group-hover:text-foreground/90 transition-colors duration-200">
                    {dynamicInfo?.rationale || career.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-foreground/60 border-t hairline pt-3">
                    <span>{career.category}</span>
                    <span className="text-accent font-medium">
                      {dynamicInfo?.salaryMid
                        ? `${dynamicInfo.salaryMid}`
                        : formatCareerSalary(career.salary.mid, "mid", selectedLocation)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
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
                {/* Market Location Selector */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b hairline">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-muted-foreground font-medium">
                      Market Location:
                    </span>
                    <div className="relative inline-block">
                      <select
                        aria-label="Select Country"
                        value={selectedLocation}
                        onChange={(e) => handleLocationChange(e.target.value)}
                        className="text-[11px] font-semibold bg-[#111] text-foreground border hairline rounded-lg pl-2.5 pr-6 py-1 cursor-pointer appearance-none hover:border-accent/50 focus:outline-none focus:border-accent transition shadow-sm max-w-[190px] truncate"
                      >
                        <optgroup
                          label="Popular Markets"
                          className="bg-[#18181b] text-accent font-semibold"
                        >
                          {POPULAR_COUNTRIES.map((c) => (
                            <option key={`pop-${c}`} value={c} className="bg-[#141414] text-white">
                              {c}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup
                          label="All Countries (A–Z)"
                          className="bg-[#18181b] text-accent font-semibold"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c} className="bg-[#141414] text-white">
                              {c}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-muted-foreground text-[8px]">
                        ▼
                      </div>
                    </div>
                  </div>

                  {/* Top Market Quick Switchers */}
                  <div className="flex flex-wrap gap-1 items-center">
                    {["India", "United States", "United Kingdom", "Canada", "European Union"].map(
                      (loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => handleLocationChange(loc)}
                          className={`text-[10px] px-2.5 py-0.5 rounded-full border transition cursor-pointer font-medium ${
                            selectedLocation === loc
                              ? "bg-foreground text-background font-semibold border-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground border-white/10 hover:border-white/25"
                          }`}
                        >
                          {loc}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Real-World Career Prediction
                  </span>
                </div>

                {/* 4 Core Metrics */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="surface-2 hairline border rounded-xl p-3">
                    <div className="text-[11px] text-muted-foreground">Transition Feasibility</div>
                    <div className="mt-1 font-display text-2xl text-foreground">
                      <AnimatedNumber
                        value={
                          prediction?.transitionFeasibility ??
                          top.realWorldPrediction.transitionFeasibility
                        }
                      />
                      %
                    </div>
                    <div className="text-[10px] text-accent mt-0.5">
                      {prediction?.feasibilityTier ?? top.realWorldPrediction.feasibilityTier}
                    </div>
                  </div>
                  <div className="surface-2 hairline border rounded-xl p-3">
                    <div className="text-[11px] text-muted-foreground">Estimated Runway</div>
                    <div className="mt-1 font-display text-2xl text-foreground">
                      {prediction?.estimatedRunwayMonths ??
                        top.realWorldPrediction.estimatedRunwayMonths}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">to job readiness</div>
                  </div>
                  <div className="surface-2 hairline border rounded-xl p-3">
                    <div className="text-[11px] text-muted-foreground">AI Resilience</div>
                    <div className="mt-1 font-display text-2xl text-foreground">
                      {dynamicMarket?.aiDisruptionModel?.humanLeverageScore ??
                        prediction?.aiResilienceScore ??
                        top.realWorldPrediction.aiResilienceScore}
                      %
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {prediction?.aiResilienceTier ?? top.realWorldPrediction.aiResilienceTier}
                    </div>
                  </div>
                  <div className="surface-2 hairline border rounded-xl p-3">
                    <div className="text-[11px] text-muted-foreground">Market Competition</div>
                    <div className="mt-1 font-medium text-sm text-foreground truncate">
                      {dynamicMarket?.marketHiringDemand?.liquidity ||
                        prediction?.competitionDensity ||
                        top.realWorldPrediction.competitionDensity}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {dynamicMarket?.marketHiringDemand?.projectedGrowth5Yr ||
                        prediction?.marketDemandGrowthRate ||
                        top.realWorldPrediction.marketDemandGrowthRate}
                    </div>
                  </div>
                </div>

                {/* Localized Salary Breakdown */}
                {dynamicMarket?.salary && (
                  <div className="surface-2 hairline border rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                        Localized Compensation ({dynamicMarket.location})
                      </span>
                      <span className="text-[10px] text-accent font-mono">
                        {dynamicMarket.currency}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-white/[0.02] p-2 rounded-lg border border-white/5">
                        <div className="text-[10px] text-muted-foreground uppercase">Entry</div>
                        <div className="mt-0.5 font-semibold text-xs text-foreground">
                          {dynamicMarket.salary.entry}
                        </div>
                      </div>
                      <div className="bg-white/[0.04] p-2 rounded-lg border border-primary/20">
                        <div className="text-[10px] text-primary uppercase font-medium">
                          Mid-Level
                        </div>
                        <div className="mt-0.5 font-semibold text-xs text-foreground">
                          {dynamicMarket.salary.mid}
                        </div>
                      </div>
                      <div className="bg-white/[0.02] p-2 rounded-lg border border-white/5">
                        <div className="text-[10px] text-muted-foreground uppercase">
                          Senior / Lead
                        </div>
                        <div className="mt-0.5 font-semibold text-xs text-foreground">
                          {dynamicMarket.salary.senior}
                        </div>
                      </div>
                    </div>
                    <div className="text-[11px] text-muted-foreground/80 leading-relaxed italic">
                      {dynamicMarket.salary.sourceContext}
                    </div>
                  </div>
                )}

                {/* AI Disruption & Transforming Tools */}
                {dynamicMarket?.aiDisruptionModel && (
                  <div className="surface-2 hairline border rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground uppercase tracking-wider font-medium text-[11px]">
                        AI Automation Exposure vs Human Leverage
                      </span>
                      <span className="font-mono text-foreground font-semibold text-[11px]">
                        {dynamicMarket.aiDisruptionModel.humanLeverageScore}% Human Shield
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden flex">
                      <div
                        className="bg-destructive/80 h-full transition-all duration-700"
                        style={{
                          width: `${dynamicMarket.aiDisruptionModel.automationExposureScore}%`,
                        }}
                      />
                      <div
                        className="bg-emerald-500 h-full transition-all duration-700"
                        style={{
                          width: `${dynamicMarket.aiDisruptionModel.humanLeverageScore}%`,
                        }}
                      />
                    </div>
                    {dynamicMarket.aiDisruptionModel.topToolsImpactingRole?.length > 0 && (
                      <div className="pt-1">
                        <div className="text-[11px] text-muted-foreground mb-1.5 font-medium">
                          Tools Reshaping This Role in 2026:
                        </div>
                        <div className="space-y-1.5">
                          {dynamicMarket.aiDisruptionModel.topToolsImpactingRole
                            .slice(0, 3)
                            .map((tool) => (
                              <div
                                key={tool.name}
                                className="text-[11px] flex items-baseline gap-1.5 bg-white/[0.02] p-2 rounded-lg border border-white/5"
                              >
                                <span className="font-semibold text-foreground shrink-0">
                                  {tool.name}
                                </span>
                                <span className="text-muted-foreground/60 text-[10px] shrink-0 font-mono uppercase">
                                  [{tool.category}]
                                </span>
                                <span className="text-muted-foreground leading-tight line-clamp-1">
                                  — {tool.impactDescription}
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Personalized Action Sprint Brief */}
                {dynamicMarket?.personalizedSprintBrief && (
                  <div className="surface-2 hairline border border-primary/30 rounded-xl p-3.5 bg-gradient-to-br from-primary/10 via-transparent to-transparent space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-primary font-semibold">
                        AI-Synthesized Project Sprint
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        Custom for your profile
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-foreground">
                      {dynamicMarket.personalizedSprintBrief.suggestedProjectName}
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {dynamicMarket.personalizedSprintBrief.whyThisUserNeedsIt}
                    </p>
                    <div className="text-[11px] text-foreground/90 pt-1">
                      <span className="text-accent font-medium">Next Action Step: </span>
                      {dynamicMarket.personalizedSprintBrief.firstActionableStep}
                    </div>
                  </div>
                )}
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
              <div className="w-full text-left grid grid-cols-[80px_1fr] items-start sm:items-center gap-6 p-6 rounded-2xl border surface hairline hover:border-accent/40 transition-all duration-300">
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
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Career explorer */}
      <CareerExplorer
        location={selectedLocation}
        onSelectCareer={(id) => {
          setSelectedCareerId(id);
          const el = document.getElementById("results");
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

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
            Indicative annual compensation ({dynamicMarket?.currencySymbol || "$"}{" "}
            {selectedLocation === "India" ? "LPA" : "thousands/yr"}) calibrated for{" "}
            <span className="text-foreground font-medium">{selectedLocation}</span> across
            experience levels.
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

      {/* High-Fidelity Downloadable Print Report with FuturePath Watermark */}
      <PrintReport
        profile={profile}
        top={enrichedTop}
        roadmap={roadmap}
        learningRecs={learningRecs}
        dynamicMarket={dynamicMarket}
        selectedLocation={selectedLocation}
      />
    </div>
  );
}

function whyItFits(profile: Profile, career: Career, match?: CareerMatchResult) {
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

function formatCareerSalary(amount: number, type: "mid" | "senior", location?: string): string {
  const loc = getLocationDefaults(location || "");
  if (loc.currency === "INR") {
    const lpa =
      type === "mid" ? Math.round(amount * 0.12 * 10) / 10 : Math.round(amount * 0.18 * 10) / 10;
    return `₹${lpa}${type === "senior" ? "+" : ""} LPA`;
  }
  if (loc.currency === "JPY") {
    return `¥${Math.round(amount * loc.rateMultiplier)}k`;
  }
  return `${loc.symbol}${Math.round(amount * loc.rateMultiplier)}k`;
}

function CareerExplorer({
  location,
  onSelectCareer,
}: {
  location?: string;
  onSelectCareer?: (careerId: string) => void;
}) {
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

  const currencyLabel =
    location === "India"
      ? "INR (₹ Lakhs Per Annum)"
      : location === "United Kingdom"
        ? "GBP (£ thousands/yr)"
        : location === "European Union"
          ? "EUR (€ thousands/yr)"
          : location === "Canada / ANZ"
            ? "AUD (A$ thousands/yr)"
            : "USD ($ thousands/yr)";

  return (
    <Section>
      <Reveal>
        <Eyebrow>Career explorer</Eyebrow>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h3 className="mt-6 text-4xl md:text-5xl font-semibold tracking-tight">
              Browse the universe.
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Market compensation calibrated for{" "}
              <span className="text-foreground font-medium">{location || "Global"}</span> ·{" "}
              <span className="text-accent">{currencyLabel}</span>
            </p>
          </div>
        </div>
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
          <button
            key={c.name}
            type="button"
            onClick={() => onSelectCareer?.(c.id)}
            className="surface hairline border rounded-2xl p-6 text-left hover:border-accent/60 transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {c.category}
              </div>
              <span className="text-[11px] text-muted-foreground group-hover:text-accent transition-colors">
                Explore →
              </span>
            </div>
            <h4 className="mt-3 font-display text-xl group-hover:text-white transition-colors">
              {c.name}
            </h4>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{c.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <Stat label="Demand" value={c.demand} />
              <Stat label="Growth" value={`${c.growth}/100`} />
              <Stat label="Mid salary" value={formatCareerSalary(c.salary.mid, "mid", location)} />
              <Stat
                label="Senior"
                value={formatCareerSalary(c.salary.senior, "senior", location)}
              />
            </div>
          </button>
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
  matchResult?: CareerMatchResult;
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
  top: CareerMatchResult;
  milestones: boolean[];
  onReset: () => void;
}) {
  const { user } = useAuth();
  const [activities, setActivities] = useState<UserActivityRow[]>([]);

  useEffect(() => {
    getUserActivities(user?.id).then(setActivities);
  }, [user?.id]);

  const done = useMemo(() => milestones.filter(Boolean).length, [milestones]);
  const runway = top.realWorldPrediction?.estimatedRunwayMonths;

  const handleDownload = () => {
    recordUserActivity(user?.id, {
      type: "REPORT_DOWNLOADED",
      title: "Executive Report Downloaded",
      description: `Generated 3-page evaluation PDF for ${top.career.name}`,
    });
    window.print();
  };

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
          <Button onClick={handleDownload}>Download report</Button>
          <Button variant="outline" onClick={onReset}>
            Restart
          </Button>
        </div>
      </div>

      <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="Future readiness" value={`${readiness}`} sub="/ 100" />
        <Card label="Top match" value={top.career.name} sub={`${top.score}% fit`} />
        <Card label="Roadmap Plan" value="6 Phases" sub="Actionable recommendation" />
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
        <div className="surface hairline border rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">
                Recent activity
              </span>
              <span className="text-[10px] text-muted-foreground">
                {user ? "Cloud Synced ✓" : "Local session"}
              </span>
            </div>
            {activities.length > 0 ? (
              <ul className="space-y-2.5 text-xs text-foreground/85">
                {activities.slice(0, 3).map((act) => (
                  <li key={act.id} className="flex items-start gap-2">
                    <span className="text-accent mt-0.5">•</span>
                    <div>
                      <div className="font-medium text-foreground">{act.title}</div>
                      {act.description && (
                        <div className="text-[11px] text-muted-foreground line-clamp-1">
                          {act.description}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-2.5 text-xs text-foreground/85">
                <li>• Assessment completed</li>
                <li>• Personalized career roadmap generated for {top.career.name}</li>
                <li>• Profile saved {user ? "to Supabase cloud" : "locally in browser"}</li>
              </ul>
            )}
          </div>
          <div className="mt-5 pt-3 border-t border-white/10">
            <Link
              to="/profile"
              className="text-xs text-accent hover:underline flex items-center gap-1 font-medium"
            >
              View complete profile & activity log →
            </Link>
          </div>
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
