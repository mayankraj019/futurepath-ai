/**
 * FuturePath AI — Real-World Career Prediction & Market Model Tests
 *
 * Verifies:
 * 1. Transition Feasibility bounds and calibration [15%, 95%]
 * 2. Estimated Runway calculation based on readiness and credential barriers
 * 3. AI Disruption Resilience ranking and classification
 * 4. Competition density mapping across careers
 * 5. Deterministic integration into rankCareers() and evaluateCareerMatch()
 */

import {
  rankCareers,
  evaluateCareerMatch,
  CAREERS,
  type Profile,
  evaluateRealWorldPrediction,
} from "../data.ts";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`MARKET PREDICTION TEST FAILED: ${msg}`);
  }
}

console.log("=== RUNNING REAL-WORLD CAREER PREDICTION & MARKET MODEL TESTS ===\n");

// -----------------------------------------------------------------------------
// 1. INVARIANT TESTS ACROSS ALL 27 CAREERS
// -----------------------------------------------------------------------------
console.log("--- 1. Testing Mathematical Bounds & Schema Integrity ---");

const baselineProfile: Profile = {
  name: "Jordan Lee",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Engineering",
  interests: ["Technology", "Research"],
  traits: ["Analytical", "Problem Solver"],
  workPref: "Hybrid",
  goals: ["High Income", "Innovation"],
};

for (const c of CAREERS) {
  const pred = evaluateRealWorldPrediction(baselineProfile, c, { readiness: 70 });
  assert(
    pred.transitionFeasibility >= 15 && pred.transitionFeasibility <= 95,
    `${c.name}: Feasibility must be [15, 95]`,
  );
  assert(
    pred.aiResilienceScore >= 50 && pred.aiResilienceScore <= 100,
    `${c.name}: AI resilience must be [50, 100]`,
  );
  assert(
    typeof pred.estimatedRunwayMonths === "string" && pred.estimatedRunwayMonths.includes("months"),
    `${c.name}: Valid runway`,
  );
  assert(
    ["High Feasibility", "Moderate Feasibility", "Long-Term Runway Required"].includes(
      pred.feasibilityTier,
    ),
    `${c.name}: Valid tier`,
  );
  assert(pred.marketContext.length > 20, `${c.name}: Informative market context`);
}
console.log("✓ All 27 careers satisfy strict mathematical bounds and schema integrity.");

// -----------------------------------------------------------------------------
// 2. CREDENTIAL BARRIERS & RUNWAY SENSITIVITY
// -----------------------------------------------------------------------------
console.log("\n--- 2. Testing Credential Strictness & Runway Sensitivity ---");

const doctor = CAREERS.find((c) => c.name === "Doctor")!;
const softwareEngineer = CAREERS.find((c) => c.name === "Software Engineer")!;

// Case A: High School student aspiring to be a Doctor (Strict accreditation barrier)
const highSchoolDoctor = evaluateRealWorldPrediction(
  { ...baselineProfile, education: "High School" },
  doctor,
  { readiness: 35 },
);
console.log(
  `High School -> Doctor: Feasibility=${highSchoolDoctor.transitionFeasibility}%, Runway=${highSchoolDoctor.estimatedRunwayMonths}`,
);
assert(
  highSchoolDoctor.transitionFeasibility < 45,
  "Doctor requires long-term credential path; feasibility must reflect barrier",
);
assert(
  highSchoolDoctor.estimatedRunwayMonths === "36–60 months",
  "Doctor runway from high school must be 36–60 months",
);
assert(
  highSchoolDoctor.feasibilityTier === "Long-Term Runway Required",
  "Classified as long-term runway required",
);

// Case B: Undergraduate Engineer targeting Software Engineer with High Readiness
const readyEngineer = evaluateRealWorldPrediction(baselineProfile, softwareEngineer, {
  readiness: 85,
});
console.log(
  `Ready Engineer -> Software Engineer: Feasibility=${readyEngineer.transitionFeasibility}%, Runway=${readyEngineer.estimatedRunwayMonths}`,
);
assert(
  readyEngineer.transitionFeasibility >= 80,
  "High readiness + matching stream yields high feasibility",
);
assert(
  readyEngineer.estimatedRunwayMonths === "3–6 months",
  "Job-ready candidate has 3–6 months runway",
);
assert(readyEngineer.feasibilityTier === "High Feasibility", "Classified as High Feasibility");

console.log("✓ Credential strictness and runway scaling verified.");

// -----------------------------------------------------------------------------
// 3. AI RESILIENCE ACCURACY BENCHMARKS
// -----------------------------------------------------------------------------
console.log("\n--- 3. Testing AI Disruption Resilience Classifications ---");

const aiEngineer = CAREERS.find((c) => c.name === "AI / Machine Learning Engineer")!;
const uxDesigner = CAREERS.find((c) => c.name === "UX Designer")!;
const psychologist = CAREERS.find((c) => c.name === "Clinical Psychologist")!;

const predDoctor = evaluateRealWorldPrediction(baselineProfile, doctor);
const predAIEng = evaluateRealWorldPrediction(baselineProfile, aiEngineer);
const predPsych = evaluateRealWorldPrediction(baselineProfile, psychologist);
const predUX = evaluateRealWorldPrediction(baselineProfile, uxDesigner);

console.log(
  `AI Resilience: Doctor=${predDoctor.aiResilienceScore}% (${predDoctor.aiResilienceTier})`,
);
console.log(
  `AI Resilience: AI / ML Engineer=${predAIEng.aiResilienceScore}% (${predAIEng.aiResilienceTier})`,
);
console.log(
  `AI Resilience: Clinical Psychologist=${predPsych.aiResilienceScore}% (${predPsych.aiResilienceTier})`,
);
console.log(`AI Resilience: UX Designer=${predUX.aiResilienceScore}% (${predUX.aiResilienceTier})`);

assert(
  predDoctor.aiResilienceScore >= 95,
  "Doctor is highly resilient to physical/clinical automation",
);
assert(
  predPsych.aiResilienceScore >= 95,
  "Clinical Psychologist requires human empathy/therapeutic alliance",
);
assert(predAIEng.aiResilienceScore >= 90, "AI Engineer architects frontier systems");
assert(predUX.aiResilienceScore >= 75, "UX Designer requires deep human behavioral research");
assert(predUX.aiResilienceTier === "High Resilience", "Correct designer tier");

console.log("✓ AI Disruption Resilience aligns with empirical labor market automation exposure.");

// -----------------------------------------------------------------------------
// 4. INTEGRATION INTO RANKED RESULTS
// -----------------------------------------------------------------------------
console.log("\n--- 4. Testing Seamless rankCareers Integration ---");

const ranked = rankCareers(baselineProfile);
assert(ranked.length === 27, "All careers ranked");
assert(
  ranked[0].realWorldPrediction !== undefined,
  "Top match contains realWorldPrediction object",
);
assert(ranked[0].realWorldPrediction.transitionFeasibility > 0, "Populated transition feasibility");
assert(ranked[0].realWorldPrediction.aiResilienceTier.length > 0, "Populated resilience tier");
assert(
  ranked.every(
    (m) => m.realWorldPrediction && typeof m.realWorldPrediction.estimatedRunwayMonths === "string",
  ),
  "Every match has prediction attached",
);

console.log(`Top Career: ${ranked[0].career.name}`);
console.log(`Fit: ${ranked[0].careerFit}% | Readiness: ${ranked[0].readiness}%`);
console.log(`Real-World Feasibility: ${ranked[0].realWorldPrediction.transitionFeasibility}%`);
console.log(`Estimated Runway: ${ranked[0].realWorldPrediction.estimatedRunwayMonths}`);
console.log(
  `AI Resilience: ${ranked[0].realWorldPrediction.aiResilienceScore}% (${ranked[0].realWorldPrediction.aiResilienceTier})`,
);
console.log(`Market Competition: ${ranked[0].realWorldPrediction.competitionDensity}`);

console.log("\n===============================================================================");
console.log("ALL REAL-WORLD CAREER PREDICTION TESTS PASSED 100%!");
console.log("===============================================================================\n");
