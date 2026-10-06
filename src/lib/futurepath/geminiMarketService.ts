/**
 * FuturePath AI — Gemini Live Market Synthesis & Intelligence Service
 *
 * Implements:
 * 1. Real-time labor market grounding (compensation in local currency, hiring volume, 2026-2035 outlook)
 * 2. Role-specific AI disruption modeling (automation exposure, high-leverage tools, human shielding factors)
 * 3. Personalized curriculum sprint briefs tailored to user background and location
 * 4. Resilient offline fallback using built-in mathematical models
 * 5. Memory TTL cache for instant sub-second reuse
 */

import type { Profile, Career } from "./recommendationEngine.ts";
import { CAREER_MARKET_PROFILES, evaluateRealWorldPrediction } from "./marketPredictionEngine.ts";
import { CAREERS, rankCareers } from "./recommendationEngine.ts";

export interface DynamicMarketIntelligence {
  isLive: boolean;
  careerId: string;
  careerName: string;
  location: string;
  currency: string;
  currencySymbol: string;
  aiVerdict?: string;
  salary: {
    entry: string;
    mid: string;
    senior: string;
    period: "yearly" | "monthly";
    sourceContext: string;
  };
  marketHiringDemand: {
    liquidity:
      | "Talent Shortage (High Demand)"
      | "Active & Balanced"
      | "Competitive"
      | "Intensely Saturated";
    projectedGrowth5Yr: string;
    keyGrowthDrivers: string[];
    riskFactors: string[];
  };
  aiDisruptionModel: {
    automationExposureScore: number; // 0-100%
    humanLeverageScore: number; // 0-100%
    topToolsImpactingRole: Array<{
      name: string;
      category: string;
      impactDescription: string;
    }>;
    tasksBeingAutomated: string[];
    highValueHumanSkills: string[];
  };
  personalizedSprintBrief: {
    headline: string;
    whyThisUserNeedsIt: string;
    firstActionableStep: string;
    suggestedProjectName: string;
    projectDeliverables: string[];
  };
  generatedAt: string;
}

// In-memory server-side TTL cache (1 hour)
const memoryCache = new Map<string, { data: DynamicMarketIntelligence; expiresAt: number }>();
const recsCache = new Map<string, { data: DynamicRecommendation[]; expiresAt: number }>();

function getEnvVar(key: string): string {
  if (typeof process !== "undefined" && process.env && process.env[key]) {
    return process.env[key] as string;
  }
  if (typeof import.meta !== "undefined" && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key] as string;
  }
  return "";
}

/**
 * Currency and compensation baseline mapping per location
 */
export function getLocationDefaults(location: string): {
  currency: string;
  symbol: string;
  rateMultiplier: number;
} {
  const loc = (location || "").toLowerCase().trim();
  if (loc.includes("india")) {
    return { currency: "INR", symbol: "₹", rateMultiplier: 7.5 }; // in Lakhs per annum
  }
  if (
    loc.includes("uk") ||
    loc.includes("united kingdom") ||
    loc.includes("london") ||
    loc.includes("britain") ||
    loc.includes("scotland") ||
    loc.includes("wales")
  ) {
    return { currency: "GBP", symbol: "£", rateMultiplier: 0.8 };
  }
  if (
    loc.includes("europe") ||
    loc.includes("germany") ||
    loc.includes("france") ||
    loc.includes("netherlands") ||
    loc.includes("ireland") ||
    loc.includes("spain") ||
    loc.includes("italy") ||
    loc.includes("belgium") ||
    loc.includes("austria") ||
    loc.includes("portugal") ||
    loc.includes("greece") ||
    loc.includes("finland") ||
    loc.includes("slovakia") ||
    loc.includes("slovenia") ||
    loc.includes("estonia") ||
    loc.includes("latvia") ||
    loc.includes("lithuania") ||
    loc.includes("cyprus") ||
    loc.includes("malta") ||
    loc.includes("luxembourg")
  ) {
    return { currency: "EUR", symbol: "€", rateMultiplier: 0.92 };
  }
  if (loc.includes("canada") || loc.includes("toronto") || loc.includes("vancouver")) {
    return { currency: "CAD", symbol: "C$", rateMultiplier: 1.35 };
  }
  if (loc.includes("australia") || loc.includes("sydney") || loc.includes("melbourne")) {
    return { currency: "AUD", symbol: "A$", rateMultiplier: 1.5 };
  }
  if (loc.includes("new zealand")) {
    return { currency: "NZD", symbol: "NZ$", rateMultiplier: 1.65 };
  }
  if (loc.includes("singapore")) {
    return { currency: "SGD", symbol: "S$", rateMultiplier: 1.35 };
  }
  if (loc.includes("uae") || loc.includes("emirates") || loc.includes("dubai")) {
    return { currency: "AED", symbol: "AED ", rateMultiplier: 3.67 };
  }
  if (loc.includes("saudi")) {
    return { currency: "SAR", symbol: "SAR ", rateMultiplier: 3.75 };
  }
  if (loc.includes("qatar")) {
    return { currency: "QAR", symbol: "QAR ", rateMultiplier: 3.64 };
  }
  if (loc.includes("kuwait")) {
    return { currency: "KWD", symbol: "KWD ", rateMultiplier: 0.31 };
  }
  if (loc.includes("japan") || loc.includes("tokyo")) {
    return { currency: "JPY", symbol: "¥", rateMultiplier: 155 };
  }
  if (loc.includes("china")) {
    return { currency: "CNY", symbol: "¥", rateMultiplier: 7.2 };
  }
  if (loc.includes("hong kong")) {
    return { currency: "HKD", symbol: "HK$", rateMultiplier: 7.8 };
  }
  if (loc.includes("taiwan")) {
    return { currency: "TWD", symbol: "NT$", rateMultiplier: 32 };
  }
  if (loc.includes("korea")) {
    return { currency: "KRW", symbol: "₩", rateMultiplier: 1350 };
  }
  if (loc.includes("switzerland") || loc.includes("swiss")) {
    return { currency: "CHF", symbol: "CHF ", rateMultiplier: 0.88 };
  }
  if (loc.includes("sweden")) {
    return { currency: "SEK", symbol: "kr ", rateMultiplier: 10.5 };
  }
  if (loc.includes("norway")) {
    return { currency: "NOK", symbol: "kr ", rateMultiplier: 10.8 };
  }
  if (loc.includes("denmark")) {
    return { currency: "DKK", symbol: "kr ", rateMultiplier: 6.9 };
  }
  if (loc.includes("poland")) {
    return { currency: "PLN", symbol: "zł ", rateMultiplier: 4.0 };
  }
  if (loc.includes("czech")) {
    return { currency: "CZK", symbol: "Kč ", rateMultiplier: 23 };
  }
  if (loc.includes("hungary")) {
    return { currency: "HUF", symbol: "Ft ", rateMultiplier: 360 };
  }
  if (loc.includes("turkey") || loc.includes("türkiye")) {
    return { currency: "TRY", symbol: "₺", rateMultiplier: 34 };
  }
  if (loc.includes("israel")) {
    return { currency: "ILS", symbol: "₪", rateMultiplier: 3.7 };
  }
  if (loc.includes("brazil")) {
    return { currency: "BRL", symbol: "R$", rateMultiplier: 5.4 };
  }
  if (loc.includes("mexico")) {
    return { currency: "MXN", symbol: "Mex$", rateMultiplier: 19 };
  }
  if (loc.includes("south africa")) {
    return { currency: "ZAR", symbol: "R ", rateMultiplier: 18 };
  }
  if (loc.includes("nigeria")) {
    return { currency: "NGN", symbol: "₦", rateMultiplier: 1600 };
  }
  if (loc.includes("kenya")) {
    return { currency: "KES", symbol: "KSh ", rateMultiplier: 130 };
  }
  if (loc.includes("egypt")) {
    return { currency: "EGP", symbol: "E£", rateMultiplier: 48 };
  }
  if (loc.includes("pakistan")) {
    return { currency: "PKR", symbol: "Rs ", rateMultiplier: 278 };
  }
  if (loc.includes("bangladesh")) {
    return { currency: "BDT", symbol: "৳", rateMultiplier: 118 };
  }
  if (loc.includes("sri lanka")) {
    return { currency: "LKR", symbol: "Rs ", rateMultiplier: 300 };
  }
  if (loc.includes("indonesia")) {
    return { currency: "IDR", symbol: "Rp ", rateMultiplier: 15800 };
  }
  if (loc.includes("malaysia")) {
    return { currency: "MYR", symbol: "RM ", rateMultiplier: 4.4 };
  }
  if (loc.includes("philippines")) {
    return { currency: "PHP", symbol: "₱", rateMultiplier: 56 };
  }
  if (loc.includes("thailand")) {
    return { currency: "THB", symbol: "฿", rateMultiplier: 35 };
  }
  if (loc.includes("vietnam")) {
    return { currency: "VND", symbol: "₫", rateMultiplier: 24500 };
  }
  if (loc.includes("russia")) {
    return { currency: "RUB", symbol: "₽", rateMultiplier: 90 };
  }
  return { currency: "USD", symbol: "$", rateMultiplier: 1.0 };
}

/**
 * High-performance deterministic fallback generator when API key is missing or offline
 */
export function generateLocalMarketIntelligence(
  career: Career,
  location: string,
  profile: Profile,
): DynamicMarketIntelligence {
  const loc = getLocationDefaults(location);
  const marketProfile = CAREER_MARKET_PROFILES[career.id];
  const prediction = evaluateRealWorldPrediction(profile, career);

  let entryFormatted = `$${career.salary.entry}k / yr`;
  let midFormatted = `$${career.salary.mid}k / yr`;
  let seniorFormatted = `$${career.salary.senior}k / yr`;

  if (location === "India") {
    const entryLPA = Math.round(career.salary.entry * 0.08 * 10) / 10;
    const midLPA = Math.round(career.salary.mid * 0.12 * 10) / 10;
    const seniorLPA = Math.round(career.salary.senior * 0.18 * 10) / 10;
    entryFormatted = `₹${entryLPA} LPA`;
    midFormatted = `₹${midLPA} LPA`;
    seniorFormatted = `₹${seniorLPA}+ LPA`;
  } else if (loc.currency !== "USD") {
    entryFormatted = `${loc.symbol}${Math.round(career.salary.entry * loc.rateMultiplier)}k / yr`;
    midFormatted = `${loc.symbol}${Math.round(career.salary.mid * loc.rateMultiplier)}k / yr`;
    seniorFormatted = `${loc.symbol}${Math.round(career.salary.senior * loc.rateMultiplier)}k / yr`;
  }

  return {
    isLive: false,
    careerId: career.id,
    careerName: career.name,
    location: location || "Global / Remote",
    currency: loc.currency,
    currencySymbol: loc.symbol,
    aiVerdict: `High domain synergy between your ${profile.education || "current"} credentials in ${profile.stream || "your discipline"} and industry demand for ${career.name} across ${location || "Global"} markets.`,
    salary: {
      entry: entryFormatted,
      mid: midFormatted,
      senior: seniorFormatted,
      period: "yearly",
      sourceContext: `Calibrated for ${location || "Global"} market based on standard industry benchmarks.`,
    },
    marketHiringDemand: {
      liquidity:
        career.demand === "Very High"
          ? "Talent Shortage (High Demand)"
          : career.demand === "High"
            ? "Active & Balanced"
            : "Competitive",
      projectedGrowth5Yr: marketProfile?.growthRate || `+${career.growth}% 10-yr forecast`,
      keyGrowthDrivers: [
        "Rapid enterprise digital modernization",
        "Demand for specialized domain practitioners",
        "Increased focus on reliability and security",
      ],
      riskFactors: [
        "Entry-level credential inflation",
        "Expectation of fluency with AI-augmented workflows",
      ],
    },
    aiDisruptionModel: {
      automationExposureScore: 100 - (prediction.aiResilienceScore ?? 80),
      humanLeverageScore: prediction.aiResilienceScore ?? 80,
      topToolsImpactingRole: [
        {
          name: "Frontier Foundation Models",
          category: "Generative AI",
          impactDescription: "Automates boilerplate drafting and standard synthesis.",
        },
        {
          name: "Domain Copilots & Agents",
          category: "Autonomous Workflow",
          impactDescription: "Increases single-person output by automating multi-step execution.",
        },
      ],
      tasksBeingAutomated: [
        "Repetitive boilerplate creation",
        "First-draft exploratory querying and summarization",
        "Basic syntactic error isolation",
      ],
      highValueHumanSkills: [
        "High-stakes contextual decision making",
        "Complex multi-stakeholder systems architecture",
        "Empathetic translation of business objectives into implementation",
      ],
    },
    personalizedSprintBrief: {
      headline: `Targeted Mastery Sprint: ${career.name} for ${profile.name || "Explorer"}`,
      whyThisUserNeedsIt: `Custom tailored for your ${profile.education || "current"} background in ${profile.stream || "your discipline"}.`,
      firstActionableStep:
        "Construct an end-to-end reference project showcasing verified competency in your core skill gap.",
      suggestedProjectName: `Production-Grade ${career.name} Showcase Portfolio Datamart`,
      projectDeliverables: [
        "Full technical architecture specification document",
        "Publicly reviewable GitHub repository with automated test coverage",
        "Interactive live demonstration deployment with verifiable documentation",
      ],
    },
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Fetches real-time dynamic market intelligence using Google Gemini API with strict structured JSON schema
 */
export async function fetchLiveMarketIntelligence(
  careerId: string,
  location: string,
  profile: Profile,
): Promise<DynamicMarketIntelligence> {
  const targetLocation = location || profile.location || "Global / Remote";
  const career = CAREERS.find((c) => c.id === careerId) || CAREERS[0];
  const cacheKey = `${career.id}:${targetLocation.toLowerCase()}:${profile.education || "std"}:${profile.stream || "std"}`;

  // Check cache
  const cached = memoryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const apiKey = getEnvVar("GEMINI_API_KEY") || getEnvVar("VITE_GEMINI_API_KEY");

  // If no Gemini API key configured, use our local calibrated model
  if (!apiKey) {
    const fallback = generateLocalMarketIntelligence(career, targetLocation, profile);
    memoryCache.set(cacheKey, { data: fallback, expiresAt: Date.now() + 1000 * 60 * 30 });
    return fallback;
  }

  try {
    const loc = getLocationDefaults(targetLocation);
    const prompt = `You are the chief labor economist and career strategist for FuturePath AI in 2026.
Analyze the target career "${career.name}" (Industry: ${career.category}) in the market region "${targetLocation}".
Target Country Currency: ${loc.currency} (${loc.symbol}).
User Profile:
- Education: ${profile.education || "Not specified"}
- Academic Stream: ${profile.stream || "Not specified"}
- Interests: ${(profile.interests || []).join(", ") || "General"}
- Personality Traits: ${(profile.traits || []).join(", ") || "Analytical"}
- Career Goals: ${(profile.goals || []).join(", ") || "Growth"}

CRITICAL REQUIREMENT:
Provide accurate, grounded 2026 labor market intelligence in structured JSON format with:
1. Real-world compensation ranges strictly converted into the target currency ${loc.currency} (${loc.symbol}):
   - If India: format in INR ₹ (e.g. ₹12,00,000 or ₹12 LPA)
   - If United States / Global: format in USD $ (e.g. $85,000 or $85k / yr)
   - If United Kingdom: format in GBP £ (e.g. £65,000 or £65k / yr)
   - If Canada: format in CAD C$ (e.g. C$110,000 or C$110k / yr)
   - If European Union: format in EUR € (e.g. €75,000 or €75k / yr)
   - If Australia: format in AUD A$ (e.g. A$120,000 or A$120k / yr)
   - If Singapore: format in SGD S$ (e.g. S$110,000 or S$110k / yr)
   Do NOT return USD when the target country is India, United Kingdom, Canada, European Union, Australia, or Singapore.
2. Market liquidity and 5-year growth drivers.
3. AI Disruption and automation exposure analysis, detailing real AI tools transforming this job, tasks being automated, and high-leverage human skills.
4. A personalized 3-part project sprint brief tailored directly to bridging this user's specific background into this role.
5. A concise 2-sentence AI strategic verdict on why this specific user is primed to excel in this role given their background and the 2026 market dynamics.`;

    const requestBody = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        response_mime_type: "application/json",
        thinking_config: { thinking_budget: 0 },
        response_schema: {
          type: "OBJECT",
          properties: {
            currency: { type: "STRING" },
            currencySymbol: { type: "STRING" },
            salaryEntry: { type: "STRING" },
            salaryMid: { type: "STRING" },
            salarySenior: { type: "STRING" },
            salaryContext: { type: "STRING" },
            aiVerdict: { type: "STRING" },
            liquidityTier: {
              type: "STRING",
              enum: [
                "Talent Shortage (High Demand)",
                "Active & Balanced",
                "Competitive",
                "Intensely Saturated",
              ],
            },
            projectedGrowth: { type: "STRING" },
            growthDrivers: { type: "ARRAY", items: { type: "STRING" } },
            riskFactors: { type: "ARRAY", items: { type: "STRING" } },
            automationExposureScore: { type: "INTEGER" },
            humanLeverageScore: { type: "INTEGER" },
            topTools: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  name: { type: "STRING" },
                  category: { type: "STRING" },
                  impactDescription: { type: "STRING" },
                },
                required: ["name", "category", "impactDescription"],
              },
            },
            tasksAutomated: { type: "ARRAY", items: { type: "STRING" } },
            humanSkills: { type: "ARRAY", items: { type: "STRING" } },
            sprintHeadline: { type: "STRING" },
            whyNeeded: { type: "STRING" },
            firstStep: { type: "STRING" },
            projectName: { type: "STRING" },
            deliverables: { type: "ARRAY", items: { type: "STRING" } },
          },
          required: [
            "currency",
            "currencySymbol",
            "salaryEntry",
            "salaryMid",
            "salarySenior",
            "aiVerdict",
            "liquidityTier",
            "projectedGrowth",
            "growthDrivers",
            "automationExposureScore",
            "humanLeverageScore",
            "topTools",
            "tasksAutomated",
            "humanSkills",
            "sprintHeadline",
            "whyNeeded",
            "firstStep",
            "projectName",
            "deliverables",
          ],
        },
      },
    };

    // Use ultra-fast gemini-3.5-flash-lite with strict 8s timeout for low latency
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    let response: Response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
          signal: controller.signal,
        },
      );

      // If gemini-3.5-flash-lite is not available or rejected, fallback to gemini-3.6-flash
      if (!response.ok && (response.status === 404 || response.status === 400)) {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody),
            signal: controller.signal,
          },
        );
      }
    } catch {
      clearTimeout(timeoutId);
      return generateLocalMarketIntelligence(career, targetLocation, profile);
    }

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.warn(
        `[FuturePath Gemini] API returned status ${response.status}: ${errText}. Using instant calibrated fallback.`,
      );
      return generateLocalMarketIntelligence(career, targetLocation, profile);
    }

    const json = await response.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return generateLocalMarketIntelligence(career, targetLocation, profile);
    }

    const parsed = JSON.parse(rawText);
    const locDefaults = getLocationDefaults(targetLocation);
    const sym = parsed.currencySymbol || locDefaults.symbol;
    const curr = parsed.currency || locDefaults.currency;
    const fallbackIntel = generateLocalMarketIntelligence(career, targetLocation, profile);

    const formatSal = (val: string | undefined, fallback: string) => {
      if (!val) return fallback;
      const trimmed = String(val).trim();
      if (
        trimmed.startsWith(sym) ||
        trimmed.startsWith("$") ||
        trimmed.startsWith("£") ||
        trimmed.startsWith("€") ||
        trimmed.startsWith("₹") ||
        trimmed.startsWith("C$") ||
        trimmed.startsWith("A$") ||
        trimmed.startsWith("S$")
      ) {
        return trimmed;
      }
      return `${sym}${trimmed}`;
    };

    const liveResult: DynamicMarketIntelligence = {
      isLive: true,
      careerId: career.id,
      careerName: career.name,
      location: targetLocation,
      currency: curr,
      currencySymbol: sym,
      aiVerdict: parsed.aiVerdict,
      salary: {
        entry: formatSal(parsed.salaryEntry, fallbackIntel.salary.entry),
        mid: formatSal(parsed.salaryMid, fallbackIntel.salary.mid),
        senior: formatSal(parsed.salarySenior, fallbackIntel.salary.senior),
        period: "yearly",
        sourceContext:
          parsed.salaryContext ||
          `Live market calibrated for ${targetLocation} in ${curr} (${sym}) via Gemini Intelligence.`,
      },
      marketHiringDemand: {
        liquidity: parsed.liquidityTier || "Active & Balanced",
        projectedGrowth5Yr: parsed.projectedGrowth || "+20%",
        keyGrowthDrivers: parsed.growthDrivers || [],
        riskFactors: parsed.riskFactors || [],
      },
      aiDisruptionModel: {
        automationExposureScore: parsed.automationExposureScore ?? 25,
        humanLeverageScore: parsed.humanLeverageScore ?? 75,
        topToolsImpactingRole: parsed.topTools || [],
        tasksBeingAutomated: parsed.tasksAutomated || [],
        highValueHumanSkills: parsed.humanSkills || [],
      },
      personalizedSprintBrief: {
        headline: parsed.sprintHeadline,
        whyThisUserNeedsIt: parsed.whyNeeded,
        firstActionableStep: parsed.firstStep,
        suggestedProjectName: parsed.projectName,
        projectDeliverables: parsed.deliverables || [],
      },
      generatedAt: new Date().toISOString(),
    };

    // Cache result for 1 hour
    memoryCache.set(cacheKey, { data: liveResult, expiresAt: Date.now() + 1000 * 60 * 60 });
    return liveResult;
  } catch (err) {
    console.warn(
      "[FuturePath Gemini] Error during live synthesis. Falling back to local model:",
      err,
    );
    return generateLocalMarketIntelligence(career, targetLocation, profile);
  }
}

export interface DynamicRecommendation {
  careerId: string;
  careerName: string;
  matchScore: number;
  rationale: string;
  salaryEntry: string;
  salaryMid: string;
  salarySenior: string;
  isLive: boolean;
}

/**
 * Fetches completely dynamic, AI-synthesized career recommendations tailored directly
 * to the user's specific answers, background, and target geographic market.
 */
export async function fetchDynamicRecommendations(
  profile: Profile,
  location?: string,
): Promise<DynamicRecommendation[]> {
  const targetLocation = location || profile.location || "Global / Remote";
  const cacheKey = `recs:${targetLocation.toLowerCase()}:${profile.education || "std"}:${profile.stream || "std"}:${(profile.interests || []).join(",")}:${(profile.goals || []).join(",")}`;

  const cached = recsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now() && cached.data) {
    return cached.data;
  }

  const apiKey = getEnvVar("GEMINI_API_KEY") || getEnvVar("VITE_GEMINI_API_KEY");

  // Fallback function using deterministic engine
  const getFallback = (): DynamicRecommendation[] => {
    const localRanked = rankCareers({ ...profile, location: targetLocation });
    return localRanked.slice(0, 4).map((r) => {
      const locSalary = generateLocalMarketIntelligence(r.career, targetLocation, profile);
      return {
        careerId: r.career.id,
        careerName: r.career.name,
        matchScore: r.score,
        rationale: r.positiveSignals.slice(0, 2).join(". ") || r.career.description,
        salaryEntry: locSalary.salary.entry,
        salaryMid: locSalary.salary.mid,
        salarySenior: locSalary.salary.senior,
        isLive: false,
      };
    });
  };

  if (!apiKey) {
    return getFallback();
  }

  try {
    const careerCatalog = CAREERS.map((c) => c.name).join(", ");
    const prompt = `You are the lead AI career match strategist in 2026 for FuturePath AI.
Target Market / Geography: "${targetLocation}".
User Profile:
- Education: ${profile.education || "Not specified"}
- Academic Stream: ${profile.stream || "Not specified"}
- Interests: ${(profile.interests || []).join(", ") || "General"}
- Personality Traits: ${(profile.traits || []).join(", ") || "Analytical"}
- Career Goals: ${(profile.goals || []).join(", ") || "High Income, Growth"}
- Work Preference: ${profile.workPref || "Hybrid"}

From ONLY this catalog of careers: [${careerCatalog}], select the TOP 4 absolute best matching careers for this specific user.
For each career, provide:
1. Exact careerName from the catalog.
2. An accurate matchScore integer between 50 and 99 reflecting how strongly their background and traits fit this career.
3. A personalized 2-sentence rationale explicitly explaining why their specific education, traits, and goals make this role ideal in the ${targetLocation} market.
4. Realistic entry, mid, and senior salary ranges in the local currency of ${targetLocation} (e.g. ₹ LPA for India, USD $ for US/Global, GBP £ for UK, EUR € for EU).`;

    const requestBody = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        response_mime_type: "application/json",
        thinking_config: { thinking_budget: 0 },
        response_schema: {
          type: "OBJECT",
          properties: {
            recommendations: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  careerName: { type: "STRING" },
                  matchScore: { type: "INTEGER" },
                  rationale: { type: "STRING" },
                  salaryEntry: { type: "STRING" },
                  salaryMid: { type: "STRING" },
                  salarySenior: { type: "STRING" },
                },
                required: [
                  "careerName",
                  "matchScore",
                  "rationale",
                  "salaryEntry",
                  "salaryMid",
                  "salarySenior",
                ],
              },
            },
          },
          required: ["recommendations"],
        },
      },
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    let response: Response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
          signal: controller.signal,
        },
      );

      if (!response.ok && (response.status === 404 || response.status === 400)) {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody),
            signal: controller.signal,
          },
        );
      }
    } catch {
      clearTimeout(timeoutId);
      return getFallback();
    }

    clearTimeout(timeoutId);

    if (!response.ok) {
      return getFallback();
    }

    const json = await response.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return getFallback();

    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
      return getFallback();
    }

    const dynamicList: DynamicRecommendation[] = [];
    for (const rec of parsed.recommendations) {
      const matchCareer =
        CAREERS.find(
          (c) =>
            c.name.toLowerCase() === rec.careerName.toLowerCase() ||
            c.name.toLowerCase().includes(rec.careerName.toLowerCase()) ||
            rec.careerName.toLowerCase().includes(c.name.toLowerCase()),
        ) || CAREERS[0];

      dynamicList.push({
        careerId: matchCareer.id,
        careerName: matchCareer.name,
        matchScore: typeof rec.matchScore === "number" ? rec.matchScore : 85,
        rationale: rec.rationale,
        salaryEntry: rec.salaryEntry,
        salaryMid: rec.salaryMid,
        salarySenior: rec.salarySenior,
        isLive: true,
      });
    }

    recsCache.set(cacheKey, {
      data: dynamicList,
      expiresAt: Date.now() + 1000 * 60 * 60,
    });

    return dynamicList;
  } catch (err) {
    console.warn("[FuturePath Gemini] Dynamic recommendations fallback:", err);
    return getFallback();
  }
}
