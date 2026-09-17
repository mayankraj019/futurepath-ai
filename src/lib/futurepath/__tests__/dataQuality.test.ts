/**
 * FuturePath AI — Data Quality and Integrity Validation Suite
 *
 * Validates:
 * 1. Schema completeness and presence of all required fields
 * 2. Strict numerical boundaries [0.0 - 1.0] and [0 - 100]
 * 3. Uniqueness of Career IDs and Names (zero duplicates)
 * 4. Synchronization between CAREERS and CAREER_SKILL_REQUIREMENTS
 * 5. Valid categories and balanced distribution across sectors
 * 6. Valid education requirements and absence of impossible constraints
 * 7. Stream coverage ensuring every educational stream has meaningful career matches
 */

import {
  CAREERS,
  CATEGORIES,
  rankCareers,
  type Career,
  type Profile,
} from "../recommendationEngine.ts";

import {
  CAREER_SKILL_REQUIREMENTS,
  STREAM_CATEGORY_AFFINITY,
  type SkillCategory,
} from "../readinessEngine.ts";

import { STREAMS, INTERESTS, TRAITS, WORK_PREFS, GOALS } from "../data.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    throw new Error(`TEST FAILED: ${message}`);
  }
}

console.log("=======================================================");
console.log("=== RUNNING FUTUREPATH CAREER DATA QUALITY VALIDATION ===");
console.log("=======================================================\n");

const VALID_CATEGORIES = new Set([
  "Technology",
  "Design",
  "Business",
  "Finance",
  "Healthcare",
  "Research",
  "Media",
  "Law",
  "Education",
  "Sustainability",
]);

const VALID_DEMANDS = new Set(["High", "Very High", "Moderate"]);
const VALID_EDU_LEVELS = new Set([
  "High School",
  "Self-Taught",
  "Undergraduate",
  "Graduate",
  "Postgraduate",
]);
const VALID_STRICTNESS = new Set(["strict", "preferred", "flexible"]);
const VALID_SKILL_CATEGORIES = new Set<SkillCategory>([
  "Technical",
  "Analytical",
  "Domain",
  "Communication",
  "Leadership",
  "Operational",
]);

// -------------------------------------------------------------------------
// TEST 1: UNIQUENESS OF CAREER IDS AND NAMES
// -------------------------------------------------------------------------
console.log("--- 1. Testing Uniqueness of Career IDs and Names ---");
const seenIds = new Set<string>();
const seenNames = new Set<string>();

for (const career of CAREERS) {
  assert(!seenIds.has(career.id), `Duplicate career ID detected: "${career.id}"`);
  assert(!seenNames.has(career.name), `Duplicate career name detected: "${career.name}"`);
  seenIds.add(career.id);
  seenNames.add(career.name);
}
assert(
  seenIds.size === CAREERS.length,
  `ID set size (${seenIds.size}) matches career count (${CAREERS.length})`,
);
assert(
  seenNames.size === CAREERS.length,
  `Name set size (${seenNames.size}) matches career count (${CAREERS.length})`,
);
console.log(`✓ All ${CAREERS.length} careers have unique, standardized IDs and unique names.\n`);

// -------------------------------------------------------------------------
// TEST 2: SCHEMA COMPLETENESS & RANGE BOUNDS
// -------------------------------------------------------------------------
console.log("--- 2. Testing Schema Completeness & Attribute Range Bounds ---");

const CHARACTERISTIC_KEYS: (keyof Career)[] = [
  "analyticalLevel",
  "creativityLevel",
  "communicationLevel",
  "leadershipLevel",
  "problemSolvingLevel",
  "technicalDepth",
  "collaborationLevel",
  "independenceLevel",
  "adaptabilityLevel",
  "entrepreneurshipLevel",
  "stabilityScore",
  "remoteFriendliness",
  "workLifeBalance",
  "impactScore",
  "incomeOrientation",
  "entryDifficulty",
  "learningDifficulty",
];

for (const career of CAREERS) {
  // Required string & descriptive fields
  assert(
    typeof career.id === "string" && /^[a-z0-9-]+$/.test(career.id),
    `Career "${career.name}" has invalid kebab-case id "${career.id}"`,
  );
  assert(
    typeof career.name === "string" && career.name.trim().length > 0,
    `Career has empty or missing name`,
  );
  assert(
    VALID_CATEGORIES.has(career.category),
    `Career "${career.name}" has invalid category "${career.category}"`,
  );
  assert(
    typeof career.description === "string" && career.description.length >= 20,
    `Career "${career.name}" description too short (${career.description.length} chars)`,
  );
  assert(
    typeof career.outlook === "string" && career.outlook.length >= 20,
    `Career "${career.name}" outlook too short (${career.outlook.length} chars)`,
  );

  // Demand & Growth
  assert(
    VALID_DEMANDS.has(career.demand),
    `Career "${career.name}" has invalid demand level "${career.demand}"`,
  );
  assert(
    typeof career.growth === "number" && career.growth >= 0 && career.growth <= 100,
    `Career "${career.name}" growth out of range: ${career.growth}`,
  );

  // Salary verification
  assert(
    typeof career.salary === "object" && career.salary !== null,
    `Career "${career.name}" missing salary object`,
  );
  assert(
    career.salary.entry >= 0,
    `Career "${career.name}" entry salary negative: ${career.salary.entry}`,
  );
  assert(
    career.salary.mid >= career.salary.entry,
    `Career "${career.name}" mid salary (${career.salary.mid}) < entry salary (${career.salary.entry})`,
  );
  assert(
    career.salary.senior >= career.salary.mid,
    `Career "${career.name}" senior salary (${career.salary.senior}) < mid salary (${career.salary.mid})`,
  );

  // Taxonomy memberships
  assert(
    Array.isArray(career.traits) && career.traits.length >= 2,
    `Career "${career.name}" needs at least 2 traits`,
  );
  for (const trait of career.traits) {
    assert(
      TRAITS.includes(trait),
      `Career "${career.name}" contains unrecognized trait: "${trait}"`,
    );
  }

  assert(
    Array.isArray(career.interests) && career.interests.length >= 1,
    `Career "${career.name}" needs at least 1 interest`,
  );
  for (const interest of career.interests) {
    assert(
      INTERESTS.includes(interest),
      `Career "${career.name}" contains unrecognized interest: "${interest}"`,
    );
  }

  assert(
    Array.isArray(career.preferredWorkStyles) && career.preferredWorkStyles.length >= 1,
    `Career "${career.name}" needs at least 1 work style`,
  );
  for (const style of career.preferredWorkStyles) {
    assert(
      WORK_PREFS.includes(style),
      `Career "${career.name}" contains unrecognized work preference: "${style}"`,
    );
  }

  assert(
    Array.isArray(career.goals) && career.goals.length >= 1,
    `Career "${career.name}" needs at least 1 goal`,
  );
  for (const goal of career.goals) {
    assert(GOALS.includes(goal), `Career "${career.name}" contains unrecognized goal: "${goal}"`);
  }

  // Education requirements
  assert(
    VALID_EDU_LEVELS.has(career.educationRequirements.minLevel),
    `Career "${career.name}" has invalid minLevel "${career.educationRequirements.minLevel}"`,
  );
  assert(
    VALID_STRICTNESS.has(career.educationRequirements.strictness),
    `Career "${career.name}" has invalid strictness "${career.educationRequirements.strictness}"`,
  );
  assert(
    Array.isArray(career.educationRequirements.typicalLevels) &&
      career.educationRequirements.typicalLevels.length > 0,
    `Career "${career.name}" missing typicalLevels`,
  );

  // Characteristics [0.0 - 1.0]
  for (const key of CHARACTERISTIC_KEYS) {
    const val = career[key] as number;
    assert(
      typeof val === "number" && !isNaN(val),
      `Career "${career.name}" characteristic "${key}" is NaN or missing`,
    );
    assert(
      val >= 0.0 && val <= 1.0,
      `Career "${career.name}" characteristic "${key}" = ${val} is outside [0.0, 1.0]`,
    );
  }
}
console.log(
  `✓ All ${CAREERS.length} careers strictly satisfy the complete standardized schema and range bounds.\n`,
);

// -------------------------------------------------------------------------
// TEST 3: SKILLS REPOSITORY SYNCHRONIZATION
// -------------------------------------------------------------------------
console.log("--- 3. Testing Skill Repository Synchronization ---");

for (const career of CAREERS) {
  const reqs = CAREER_SKILL_REQUIREMENTS[career.name];
  assert(
    Array.isArray(reqs) && reqs.length >= 4,
    `Career "${career.name}" missing from CAREER_SKILL_REQUIREMENTS`,
  );

  const reqNames = new Set(reqs.map((r) => r.name));
  for (const skill of career.skills) {
    assert(
      reqNames.has(skill),
      `Career "${career.name}" skill "${skill}" not found in CAREER_SKILL_REQUIREMENTS`,
    );
  }

  for (const req of reqs) {
    assert(
      typeof req.name === "string" && req.name.length > 0,
      `Skill in "${career.name}" has invalid name`,
    );
    assert(
      VALID_SKILL_CATEGORIES.has(req.category),
      `Skill "${req.name}" in "${career.name}" has invalid category "${req.category}"`,
    );
    assert(
      req.importance >= 0 && req.importance <= 1,
      `Skill "${req.name}" importance (${req.importance}) out of bounds`,
    );
    assert(
      req.requiredProficiency >= 0 && req.requiredProficiency <= 1,
      `Skill "${req.name}" requiredProficiency (${req.requiredProficiency}) out of bounds`,
    );
    assert(
      req.careerRelevance >= 0 && req.careerRelevance <= 1,
      `Skill "${req.name}" careerRelevance (${req.careerRelevance}) out of bounds`,
    );
    assert(
      typeof req.isFoundational === "boolean",
      `Skill "${req.name}" isFoundational must be boolean`,
    );
  }
}
console.log(
  `✓ All ${CAREERS.length} careers and their skills are 100% synchronized with CAREER_SKILL_REQUIREMENTS.\n`,
);

// -------------------------------------------------------------------------
// TEST 4: CATEGORY COVERAGE & DATASET BALANCE
// -------------------------------------------------------------------------
console.log("--- 4. Testing Category Distribution & Balance ---");

const categoryCounts: Record<string, number> = {};
for (const cat of VALID_CATEGORIES) {
  categoryCounts[cat] = 0;
}
for (const career of CAREERS) {
  categoryCounts[career.category] = (categoryCounts[career.category] || 0) + 1;
}

console.log("Category counts:", categoryCounts);

for (const [cat, count] of Object.entries(categoryCounts)) {
  assert(count >= 1, `Category "${cat}" must have at least 1 career (got ${count})`);
  assert(count <= 8, `Category "${cat}" has too many careers (${count}), dominating dataset`);
}

const techShare = (categoryCounts["Technology"] || 0) / CAREERS.length;
assert(
  techShare <= 0.3,
  `Technology should not dominate the dataset (share: ${(techShare * 100).toFixed(1)}%)`,
);
console.log(
  `✓ Dataset is balanced across all 10 categories. Technology accounts for ${(techShare * 100).toFixed(1)}% of careers.\n`,
);

// -------------------------------------------------------------------------
// TEST 5: STREAM COVERAGE AND REASONABLE MATCHES
// -------------------------------------------------------------------------
console.log("--- 5. Testing Stream Coverage Across All 8 Streams ---");

const streamProfiles: Record<string, Profile> = {
  Science: {
    name: "Dr. Science",
    ageRange: "25–34",
    education: "Graduate",
    stream: "Science",
    interests: ["Research", "Healthcare"],
    traits: ["Analytical", "Problem Solver"],
    workPref: "Field Work",
    goals: ["Impact", "Stability"],
  },
  Commerce: {
    name: "Alex Commerce",
    ageRange: "18–24",
    education: "Undergraduate",
    stream: "Commerce",
    interests: ["Finance", "Business"],
    traits: ["Analytical", "Organized"],
    workPref: "Office",
    goals: ["High Income", "Stability"],
  },
  Arts: {
    name: "Robin Arts",
    ageRange: "18–24",
    education: "Undergraduate",
    stream: "Arts",
    interests: ["Design", "Writing"],
    traits: ["Creative", "Communicator"],
    workPref: "Remote",
    goals: ["Creativity", "Freedom"],
  },
  Engineering: {
    name: "Pat Engineering",
    ageRange: "18–24",
    education: "Undergraduate",
    stream: "Engineering",
    interests: ["Technology", "Research"],
    traits: ["Problem Solver", "Analytical"],
    workPref: "Hybrid",
    goals: ["Innovation", "High Income"],
  },
  Medical: {
    name: "Jordan Medical",
    ageRange: "25–34",
    education: "Postgraduate",
    stream: "Medical",
    interests: ["Healthcare", "Research"],
    traits: ["Empathetic", "Analytical"],
    workPref: "Office",
    goals: ["Impact", "Stability"],
  },
  Law: {
    name: "Morgan Law",
    ageRange: "25–34",
    education: "Postgraduate",
    stream: "Law",
    interests: ["Law", "Leadership"],
    traits: ["Analytical", "Communicator"],
    workPref: "Office",
    goals: ["High Income", "Leadership"],
  },
  Business: {
    name: "Riley Business",
    ageRange: "25–34",
    education: "Graduate",
    stream: "Business",
    interests: ["Business", "Leadership"],
    traits: ["Leader", "Strategic"],
    workPref: "Hybrid",
    goals: ["Leadership", "Impact"],
  },
  Other: {
    name: "Casey Other",
    ageRange: "18–24",
    education: "High School",
    stream: "Other",
    interests: ["Technology", "Design"],
    traits: ["Problem Solver", "Creative"],
    workPref: "Remote",
    goals: ["Freedom", "Innovation"],
  },
};

for (const stream of STREAMS) {
  assert(
    STREAM_CATEGORY_AFFINITY[stream] !== undefined,
    `STREAM_CATEGORY_AFFINITY missing stream "${stream}"`,
  );

  // Verify affinities
  for (const cat of VALID_CATEGORIES) {
    const affinity = STREAM_CATEGORY_AFFINITY[stream][cat];
    assert(
      typeof affinity === "number",
      `Affinity for stream "${stream}" and category "${cat}" is undefined`,
    );
    assert(
      affinity >= 0.0 && affinity <= 1.0,
      `Affinity for stream "${stream}" and category "${cat}" (${affinity}) is outside [0.0, 1.0]`,
    );
  }

  // Run evaluation with sample profile
  const testProfile = streamProfiles[stream];
  assert(testProfile !== undefined, `Missing test profile for stream "${stream}"`);

  const results = rankCareers(testProfile);
  assert(
    results.length === CAREERS.length,
    `Results count (${results.length}) should match total careers (${CAREERS.length})`,
  );

  const topMatch = results[0];
  assert(
    topMatch.careerFit >= 70,
    `Stream "${stream}" top match (${topMatch.career.name}) fit is too low: ${topMatch.careerFit}%`,
  );

  const viableMatches = results.filter((r) => r.careerFit >= 65);
  assert(
    viableMatches.length >= 3,
    `Stream "${stream}" has too few viable career options (${viableMatches.length} matches >= 65%)`,
  );

  console.log(
    `✓ Stream "${stream}": Top = ${topMatch.career.name} (${topMatch.careerFit}%), Viable paths = ${viableMatches.length}`,
  );
}

console.log("\n=======================================================");
console.log("ALL DATA QUALITY & INTEGRITY VALIDATIONS PASSED 100%!");
console.log("=======================================================");
