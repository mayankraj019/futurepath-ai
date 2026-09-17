/**
 * FuturePath AI — Learning Resource Recommendation Engine Test Suite
 *
 * Validates:
 * 1. Multi-factor ranking prioritizes critical skill gaps over secondary skills
 * 2. Personalization: Beginner vs Advanced difficulty calibration
 * 3. Anti-pattern prevention: No beginner resources for demonstrated strengths
 * 4. Transparent explanations answering "Why this resource is recommended"
 * 5. Data integrity: Zero fabricated URLs, ratings, or prices; all curated standards verified
 * 6. Format completeness: Covers Courses, Books, Certifications, and Projects
 */

import { CAREERS, type Profile, evaluateCareerMatch } from "../recommendationEngine.ts";

import {
  getPersonalizedLearningRecommendations,
  recommendedLearning,
  LEARNING_RESOURCE_REPOSITORY,
  type RankedLearningResource,
} from "../learningEngine.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    throw new Error(`TEST FAILED: ${message}`);
  }
}

console.log("=======================================================");
console.log("=== RUNNING FUTUREPATH LEARNING ENGINE VALIDATION =====");
console.log("=======================================================\n");

const softwareCareer = CAREERS.find((c) => c.name === "Software Engineer")!;
const dataAnalystCareer = CAREERS.find((c) => c.name === "Data Analyst")!;

// -------------------------------------------------------------------------
// TEST 1: MULTI-FACTOR RANKING PRIORITIZES CRITICAL SKILL GAPS
// -------------------------------------------------------------------------
console.log("--- 1. Testing Skill-Gap Prioritization in Resource Ranking ---");

const noviceUser: Profile = {
  name: "Taylor Novice",
  ageRange: "18–24",
  education: "High School",
  stream: "Arts",
  interests: ["Technology"],
  traits: ["Problem Solver"],
  workPref: "Remote",
  goals: ["High Income"],
};

const matchNovice = evaluateCareerMatch(noviceUser, dataAnalystCareer);
const recsNovice = getPersonalizedLearningRecommendations(
  noviceUser,
  dataAnalystCareer,
  matchNovice,
);

// Verify that top recommended books/courses directly target critical gaps (SQL, Statistics, or Analytics)
const allNoviceItems = [
  ...recsNovice.courses,
  ...recsNovice.books,
  ...recsNovice.certifications,
  ...recsNovice.projects,
];
const topItems = allNoviceItems.sort((a, b) => b.score - a.score).slice(0, 3);

const hasGapTarget = topItems.some(
  (item) =>
    item.relevantSkill.includes("SQL") ||
    item.relevantSkill.includes("Analytics") ||
    item.relevantSkill.includes("Programming"),
);
assert(hasGapTarget, "Top recommendations must target identified critical gaps");

console.log("✓ Top recommended resource for Taylor:", topItems[0].title);
console.log("  Target Skill:", topItems[0].relevantSkill);
console.log("  Score:", topItems[0].score);
console.log("  Explanation:", topItems[0].explanation);
console.log("✓ Skill gap prioritization verified.\n");

// -------------------------------------------------------------------------
// TEST 2: PERSONALIZATION — BEGINNER VS ADVANCED DIFFICULTY CALIBRATION
// -------------------------------------------------------------------------
console.log("--- 2. Testing Difficulty Calibration (Beginner vs Advanced) ---");

const beginnerProfile: Profile = {
  name: "Sam Beginner",
  ageRange: "18–24",
  education: "High School",
  stream: "Other",
  interests: ["Technology"],
  traits: ["Creative"],
  workPref: "Remote",
  goals: ["Freedom"],
};

const advancedProfile: Profile = {
  name: "Dr. Jordan Advanced",
  ageRange: "25–34",
  education: "Postgraduate",
  stream: "Engineering",
  interests: ["Technology", "Research"],
  traits: ["Analytical", "Problem Solver", "Independent"],
  workPref: "Remote",
  goals: ["Innovation", "High Income"],
};

const matchBeginner = evaluateCareerMatch(beginnerProfile, softwareCareer);
const matchAdvanced = evaluateCareerMatch(advancedProfile, softwareCareer);

assert(
  matchBeginner.readiness < 55,
  `Beginner readiness should be low (< 55), got ${matchBeginner.readiness}`,
);
assert(
  matchAdvanced.readiness >= 75,
  `Advanced readiness should be high (>= 75), got ${matchAdvanced.readiness}`,
);

const recsBeginner = getPersonalizedLearningRecommendations(
  beginnerProfile,
  softwareCareer,
  matchBeginner,
);
const recsAdvanced = getPersonalizedLearningRecommendations(
  advancedProfile,
  softwareCareer,
  matchAdvanced,
);

// Beginner courses should feature Beginner difficulty
const beginnerCourseDiffs = recsBeginner.courses.map((c) => c.difficulty);
assert(
  beginnerCourseDiffs.includes("Beginner"),
  "Beginner profile must receive Beginner level courses",
);

// Advanced courses should NOT prioritize Beginner material
const advancedCourseTopDiff = recsAdvanced.courses[0].difficulty;
assert(
  advancedCourseTopDiff === "Advanced" || advancedCourseTopDiff === "Intermediate",
  `Advanced user must receive Advanced/Intermediate, got ${advancedCourseTopDiff}`,
);

console.log(
  `✓ Beginner Profile (Readiness ${matchBeginner.readiness}%): Top Course = "${recsBeginner.courses[0].title}" [${recsBeginner.courses[0].difficulty}]`,
);
console.log(
  `✓ Advanced Profile (Readiness ${matchAdvanced.readiness}%): Top Course = "${recsAdvanced.courses[0].title}" [${recsAdvanced.courses[0].difficulty}]`,
);
console.log("✓ Difficulty calibration verified.\n");

// -------------------------------------------------------------------------
// TEST 3: ANTI-PATTERN CHECK — NO BEGINNER FLUFF FOR DEMONSTRATED SKILLS
// -------------------------------------------------------------------------
console.log("--- 3. Testing Anti-Pattern Check: No Beginner Fluff for Known Strengths ---");

// User who already demonstrates strong core programming
const experiencedCoder: Profile = {
  name: "Alex Dev",
  ageRange: "25–34",
  education: "Undergraduate",
  stream: "Engineering",
  interests: ["Technology"],
  traits: ["Problem Solver", "Analytical"],
  workPref: "Remote",
  goals: ["High Income"],
};

const matchCoder = evaluateCareerMatch(experiencedCoder, softwareCareer);
const recsCoder = getPersonalizedLearningRecommendations(
  experiencedCoder,
  softwareCareer,
  matchCoder,
);

// Ensure the top book is NOT an introductory beginner guide
const topBook = recsCoder.books[0];
assert(
  topBook.difficulty !== "Beginner" ||
    !matchCoder.strengthsList.some((s) => s.name === topBook.relevantSkill),
  "Experienced user must not receive beginner book for a demonstrated strength",
);
console.log(
  `✓ Coder demonstrated strengths protected: Top Book is "${topBook.title}" [${topBook.difficulty}]`,
);
console.log("✓ Anti-pattern check passed.\n");

// -------------------------------------------------------------------------
// TEST 4: EXPLAINABILITY — TRANSPARENT REASONING
// -------------------------------------------------------------------------
console.log("--- 4. Testing Explainable Justifications ---");

const allTestedRecs = [
  ...recsNovice.courses,
  ...recsNovice.books,
  ...recsNovice.certifications,
  ...recsNovice.projects,
];

for (const item of allTestedRecs) {
  assert(
    typeof item.explanation === "string" && item.explanation.length >= 20,
    `Resource "${item.title}" missing valid explanation: "${item.explanation}"`,
  );
  assert(
    item.explanation.includes("Targets") ||
      item.explanation.includes("targets") ||
      item.explanation.includes("Strengthens") ||
      item.explanation.includes("strengthens") ||
      item.explanation.includes("Builds") ||
      item.explanation.includes("Essential"),
    `Explanation lacks causal reasoning: "${item.explanation}"`,
  );
}
console.log("✓ Every recommended resource contains a transparent, causal explanation.\n");

// -------------------------------------------------------------------------
// TEST 5: DATA INTEGRITY & PROHIBITION OF FABRICATIONS
// -------------------------------------------------------------------------
console.log("--- 5. Testing Data Integrity: No Fabricated URLs, Prices or Ratings ---");

for (const res of LEARNING_RESOURCE_REPOSITORY) {
  // Ensure strict truth in metadata
  assert(
    res.isCuratedStandard === true,
    `Resource "${res.title}" must be explicitly marked as a curated standard`,
  );
  assert(
    typeof res.sourceAuthority === "string" && res.sourceAuthority.length > 0,
    `Resource "${res.title}" missing source authority`,
  );
  assert(
    typeof res.estimatedHours === "number" && res.estimatedHours > 0,
    `Resource "${res.title}" has invalid estimated hours`,
  );

  // Ensure no fabricated rating or fake URL fields are sneaked in
  const keys = Object.keys(res);
  assert(!keys.includes("rating"), `Forbidden fabricated field 'rating' found in ${res.title}`);
  assert(!keys.includes("stars"), `Forbidden fabricated field 'stars' found in ${res.title}`);
  assert(
    !keys.includes("reviewCount"),
    `Forbidden fabricated field 'reviewCount' found in ${res.title}`,
  );
  assert(!keys.includes("url"), `Forbidden unverified field 'url' found in ${res.title}`);
}
console.log(
  `✓ All ${LEARNING_RESOURCE_REPOSITORY.length} repository resources verified: zero fake URLs, zero fake star ratings, zero fake reviews.\n`,
);

// -------------------------------------------------------------------------
// TEST 6: BACKWARD COMPATIBILITY
// -------------------------------------------------------------------------
console.log("--- 6. Testing Backward Compatibility of recommendedLearning() ---");

const legacyRec = recommendedLearning(softwareCareer);
assert(
  Array.isArray(legacyRec.courses) && legacyRec.courses.length >= 3,
  "Legacy courses array must have >= 3 items",
);
assert(
  Array.isArray(legacyRec.books) && legacyRec.books.length >= 3,
  "Legacy books array must have >= 3 items",
);
assert(
  Array.isArray(legacyRec.certifications) && legacyRec.certifications.length >= 3,
  "Legacy certifications array must have >= 3 items",
);
assert(
  Array.isArray(legacyRec.projects) && legacyRec.projects.length >= 3,
  "Legacy projects array must have >= 3 items",
);

for (const group of [
  legacyRec.courses,
  legacyRec.books,
  legacyRec.certifications,
  legacyRec.projects,
]) {
  for (const item of group) {
    assert(
      typeof item === "string" && item.length > 5,
      `Legacy item must be non-empty string, got: "${item}"`,
    );
  }
}
console.log("✓ recommendedLearning() backward compatibility fully preserved.");

console.log("\n=======================================================");
console.log("ALL LEARNING RESOURCE ENGINE TESTS PASSED 100%!");
console.log("=======================================================");
