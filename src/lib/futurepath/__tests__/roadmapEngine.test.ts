/**
 * FuturePath AI — Personalized Roadmap Engine Test Suite
 *
 * Validates:
 * 1. Roadmap progression follows LEARN -> PRACTICE -> BUILD -> PROVE
 * 2. Personalization: Two users targeting the same career get distinct roadmaps
 * 3. Readiness adaptation: Low readiness focuses on foundations; High readiness skips basics to focus on proof & specialization
 * 4. Task Quality: Every task has objective, reason, expected outcome, relevant skill, priority, and estimated effort
 * 5. Prohibition of vague generic statements ("Keep learning", "Build your network", "Specialize")
 * 6. Phase count consistency (exactly 6 phases)
 */

import { CAREERS, type Profile, evaluateCareerMatch } from "../recommendationEngine.ts";

import {
  generatePersonalizedRoadmap,
  DEFAULT_ROADMAP,
  type RoadmapPhase,
} from "../roadmapEngine.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    throw new Error(`TEST FAILED: ${message}`);
  }
}

console.log("=======================================================");
console.log("=== RUNNING FUTUREPATH ROADMAP ENGINE VALIDATION ======");
console.log("=======================================================\n");

const dataAnalystCareer = CAREERS.find((c) => c.name === "Data Analyst")!;
const softwareEngineerCareer = CAREERS.find((c) => c.name === "Software Engineer")!;

// -------------------------------------------------------------------------
// TEST 1: PERSONALIZATION — DISTINCT PROFILES TARGETING THE SAME CAREER
// -------------------------------------------------------------------------
console.log("--- 1. Testing Personalization: Distinct Profiles Targeting the Same Career ---");

// User A: Engineering student with analytical strengths, low business domain knowledge
const userA_eng: Profile = {
  name: "Devon Clark",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Engineering",
  interests: ["Technology", "Research"],
  traits: ["Analytical", "Problem Solver"],
  workPref: "Remote",
  goals: ["High Income", "Innovation"],
};

// User B: Arts student with creative communication strengths, no technical background
const userB_arts: Profile = {
  name: "Robin Arts",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Arts",
  interests: ["Design", "Writing"],
  traits: ["Creative", "Communicator"],
  workPref: "Remote",
  goals: ["Creativity", "Freedom"],
};

const matchA = evaluateCareerMatch(userA_eng, dataAnalystCareer);
const matchB = evaluateCareerMatch(userB_arts, dataAnalystCareer);

const roadmapA = generatePersonalizedRoadmap(userA_eng, dataAnalystCareer, matchA);
const roadmapB = generatePersonalizedRoadmap(userB_arts, dataAnalystCareer, matchB);

assert(roadmapA.length === 6, `Roadmap A must have 6 phases, got ${roadmapA.length}`);
assert(roadmapB.length === 6, `Roadmap B must have 6 phases, got ${roadmapB.length}`);

// Ensure the two roadmaps are not identical
const titlesA = roadmapA.map((p) => p.title).join(" | ");
const titlesB = roadmapB.map((p) => p.title).join(" | ");
const reasonsA = roadmapA.map((p) => p.reason).join(" | ");
const reasonsB = roadmapB.map((p) => p.reason).join(" | ");

assert(
  titlesA !== titlesB,
  "Users with different backgrounds must not receive identical roadmap titles",
);
assert(
  reasonsA !== reasonsB,
  "Users with different backgrounds must receive tailored 'Why' justifications",
);

// Verify academic background reflected in reasoning
const hasStreamRefB = roadmapB.some((p) => p.reason.includes("Arts") || p.desc.includes("Arts"));
assert(
  hasStreamRefB,
  "Robin's Arts background should be explicitly contextualized in roadmap reasons",
);

console.log("✓ User A (Engineering -> Data Analyst) Phase 1 Title:", roadmapA[0].title);
console.log("  Why:", roadmapA[0].reason);
console.log("✓ User B (Arts -> Data Analyst) Phase 1 Title:", roadmapB[0].title);
console.log("  Why:", roadmapB[0].reason);
console.log("✓ Roadmaps for the same career are individually personalized based on background.\n");

// -------------------------------------------------------------------------
// TEST 2: READINESS ADAPTATION — LOW VS HIGH READINESS
// -------------------------------------------------------------------------
console.log("--- 2. Testing Readiness Adaptation: Low vs High Readiness ---");

// Low readiness novice aspiring to Software Engineer
const lowReadinessNovice: Profile = {
  name: "Alex Novice",
  ageRange: "18–24",
  education: "High School",
  stream: "Arts",
  interests: ["Design"],
  traits: ["Creative"],
  workPref: "Remote",
  goals: ["Freedom"],
};

// High readiness senior engineer
const highReadinessSenior: Profile = {
  name: "Morgan Senior",
  ageRange: "25–34",
  education: "Postgraduate",
  stream: "Engineering",
  interests: ["Technology", "Research"],
  traits: ["Analytical", "Problem Solver", "Independent"],
  workPref: "Remote",
  goals: ["High Income", "Innovation"],
};

const matchLow = evaluateCareerMatch(lowReadinessNovice, softwareEngineerCareer);
const matchHigh = evaluateCareerMatch(highReadinessSenior, softwareEngineerCareer);

assert(matchLow.readiness < 55, `Novice readiness should be < 55, got ${matchLow.readiness}`);
assert(matchHigh.readiness >= 75, `Senior readiness should be >= 75, got ${matchHigh.readiness}`);

const roadmapLow = generatePersonalizedRoadmap(
  lowReadinessNovice,
  softwareEngineerCareer,
  matchLow,
);
const roadmapHigh = generatePersonalizedRoadmap(
  highReadinessSenior,
  softwareEngineerCareer,
  matchHigh,
);

// Low readiness should start with foundational LEARN
assert(roadmapLow[0].stage === "LEARN", "Low readiness roadmap Phase 1 must be in LEARN stage");
assert(
  roadmapLow[0].title.toLowerCase().includes("foundational") ||
    roadmapLow[0].desc.toLowerCase().includes("foundational"),
  "Low readiness must emphasize foundations in early phases",
);

// High readiness should skip beginner theory and start directly with PRACTICE or advanced problem-solving
assert(
  roadmapHigh[0].stage === "PRACTICE",
  "High readiness roadmap Phase 1 must skip basic LEARN and start at PRACTICE",
);
assert(
  roadmapHigh[0].desc.toLowerCase().includes("skip beginner") ||
    roadmapHigh[0].desc.toLowerCase().includes("edge cases") ||
    roadmapHigh[0].title.toLowerCase().includes("stress-test"),
  "High readiness must explicitly skip introductory material",
);

console.log(
  `✓ Low Readiness (${matchLow.readiness}%): Phase 1 Stage = ${roadmapLow[0].stage} ("${roadmapLow[0].title}")`,
);
console.log(
  `✓ High Readiness (${matchHigh.readiness}%): Phase 1 Stage = ${roadmapHigh[0].stage} ("${roadmapHigh[0].title}")`,
);
console.log(
  "✓ Readiness adaptation verified: Low readiness grounds in foundations, High readiness skips to edge cases and proof.\n",
);

// -------------------------------------------------------------------------
// TEST 3: LEARN -> PRACTICE -> BUILD -> PROVE METHODOLOGY
// -------------------------------------------------------------------------
console.log("--- 3. Testing LEARN -> PRACTICE -> BUILD -> PROVE Progression ---");

const stagesInLow = roadmapLow.map((p) => p.stage);
assert(stagesInLow.includes("LEARN"), "Roadmap must include LEARN stage");
assert(stagesInLow.includes("PRACTICE"), "Roadmap must include PRACTICE stage");
assert(stagesInLow.includes("BUILD"), "Roadmap must include BUILD stage");
assert(stagesInLow.includes("PROVE"), "Roadmap must include PROVE stage");

// Verify sequential order of first occurrences
const firstLearn = stagesInLow.indexOf("LEARN");
const firstPractice = stagesInLow.indexOf("PRACTICE");
const firstBuild = stagesInLow.indexOf("BUILD");
const firstProve = stagesInLow.indexOf("PROVE");

assert(firstLearn < firstPractice, "LEARN must precede PRACTICE");
assert(firstPractice < firstBuild, "PRACTICE must precede BUILD");
assert(firstBuild < firstProve, "BUILD must precede PROVE");

console.log("✓ Progression order confirmed: LEARN -> PRACTICE -> BUILD -> PROVE\n");

// -------------------------------------------------------------------------
// TEST 4: ROADMAP TASK QUALITY AND SCHEMA COMPLETENESS
// -------------------------------------------------------------------------
console.log("--- 4. Testing Task Quality & Mandatory Fields ---");

const testRoadmaps = [roadmapA, roadmapB, roadmapLow, roadmapHigh, DEFAULT_ROADMAP];

const VAGUE_PHRASES = [
  "keep learning",
  "build your network",
  "specialize.",
  "just practice",
  "work hard",
  "read books",
];

for (const rm of testRoadmaps) {
  assert(rm.length === 6, "Each roadmap must have exactly 6 phases");

  for (const phase of rm) {
    // Phase identifier
    assert(
      typeof phase.phase === "string" && phase.phase.startsWith("Phase "),
      `Invalid phase identifier: ${phase.phase}`,
    );

    // Stage
    assert(
      ["LEARN", "PRACTICE", "BUILD", "PROVE"].includes(phase.stage),
      `Invalid stage: ${phase.stage}`,
    );

    // Title
    assert(
      typeof phase.title === "string" && phase.title.length >= 15,
      `Phase title too short: "${phase.title}"`,
    );

    // Description
    assert(
      typeof phase.desc === "string" && phase.desc.length >= 25,
      `Phase desc too short: "${phase.desc}"`,
    );

    // Objective
    assert(
      typeof phase.objective === "string" && phase.objective.length >= 20,
      `Phase objective too short: "${phase.objective}"`,
    );

    // Reason (Why)
    assert(
      typeof phase.reason === "string" && phase.reason.length >= 20,
      `Phase reason too short: "${phase.reason}"`,
    );

    // Expected Outcome
    assert(
      typeof phase.expectedOutcome === "string" && phase.expectedOutcome.length >= 20,
      `Phase outcome too short: "${phase.expectedOutcome}"`,
    );

    // Relevant Skill
    assert(
      typeof phase.relevantSkill === "string" && phase.relevantSkill.length >= 3,
      `Phase relevantSkill missing or too short`,
    );

    // Priority
    assert(
      ["Critical", "High", "Medium"].includes(phase.priority),
      `Invalid priority: ${phase.priority}`,
    );

    // Estimated Effort
    assert(
      typeof phase.estimatedEffort === "string" &&
        (phase.estimatedEffort.includes("week") || phase.estimatedEffort.includes("hr")),
      `Effort must specify weeks/hours: "${phase.estimatedEffort}"`,
    );

    // Check absence of vague clichés
    const combinedText = `${phase.title} ${phase.desc} ${phase.objective}`.toLowerCase();
    for (const vague of VAGUE_PHRASES) {
      assert(
        !combinedText.includes(vague),
        `Vague generic statement detected in phase: "${vague}" in "${phase.title}"`,
      );
    }
  }
}
console.log(
  "✓ All phases strictly contain objective, reason, expected outcome, relevant skill, priority, and effort.",
);
console.log(
  "✓ Vague generic statements ('Keep learning', 'Build your network', etc.) are completely absent.\n",
);

// -------------------------------------------------------------------------
// TEST 5: TIME & EFFORT ALLOCATION SENSITIVITY TO USER ARCHETYPE
// -------------------------------------------------------------------------
console.log("--- 5. Testing Effort Capacity Calibration ---");

// Career Switcher (Age 35-44, Self-Taught)
const switcherProfile: Profile = {
  name: "Chris Switcher",
  ageRange: "35–44",
  education: "Self-Taught",
  stream: "Other",
  interests: ["Technology", "Design"],
  traits: ["Problem Solver", "Independent"],
  workPref: "Remote",
  goals: ["Freedom", "Work-Life Balance"],
};

const matchSwitcher = evaluateCareerMatch(switcherProfile, softwareEngineerCareer);
const roadmapSwitcher = generatePersonalizedRoadmap(
  switcherProfile,
  softwareEngineerCareer,
  matchSwitcher,
);

const hasEveningTrack = roadmapSwitcher.some(
  (p) => p.estimatedEffort.includes("Evening") || p.estimatedEffort.includes("12 hrs/wk"),
);
assert(hasEveningTrack, "Career switcher profile should have evening/part-time pace calibration");

console.log("✓ Switcher effort pacing verified:", roadmapSwitcher[0].estimatedEffort);

console.log("\n=======================================================");
console.log("ALL PERSONALIZED ROADMAP ENGINE TESTS PASSED 100%!");
console.log("=======================================================");
