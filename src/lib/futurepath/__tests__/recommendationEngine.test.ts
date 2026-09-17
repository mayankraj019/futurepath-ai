import {
  rankCareers,
  evaluateCareerMatch,
  futureReadinessScore,
  CAREERS,
  type Profile,
} from "../recommendationEngine.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`TEST FAILED: ${message}`);
  }
}

console.log("=== RUNNING FUTUREPATH RECOMMENDATION ENGINE AUDIT TESTS ===\n");

// -------------------------------------------------------------------------
// 1. TEST PROFILES EVALUATION (ALL 12 PROFILES)
// -------------------------------------------------------------------------

// 1. Engineering + Technical + Analytical
const p1_engineering: Profile = {
  name: "Devon Clark",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Engineering",
  interests: ["Technology", "Research"],
  traits: ["Analytical", "Problem Solver", "Independent"],
  workPref: "Remote",
  goals: ["High Income", "Innovation"],
};
const r1 = rankCareers(p1_engineering);
assert(r1.length === CAREERS.length, "All careers evaluated");
assert(
  r1[0].career.name === "Software Engineer" || r1[0].career.name === "Data Analyst",
  `P1 top career should be tech/data, got ${r1[0].career.name}`,
);
assert(r1[0].careerFit >= 80, `P1 fit should be strong (>= 80), got ${r1[0].careerFit}`);
assert(r1[0].confidence === "High", "P1 confidence should be High");
console.log(
  "✓ Profile 1 (Engineering + Technical + Analytical): Top =",
  r1[0].career.name,
  `(${r1[0].careerFit}%)`,
);

// 2. Commerce + Finance
const p2_commerce: Profile = {
  name: "Marcus Vance",
  ageRange: "25–34",
  education: "Undergraduate",
  stream: "Commerce",
  interests: ["Finance", "Business"],
  traits: ["Analytical", "Strategic", "Organized"],
  workPref: "Hybrid",
  goals: ["High Income", "Stability"],
};
const r2 = rankCareers(p2_commerce);
assert(
  r2[0].career.name === "Financial Analyst",
  `P2 top match should be Financial Analyst, got ${r2[0].career.name}`,
);
assert(r2[0].careerFit >= 80, `P2 Financial Analyst fit should be >= 80, got ${r2[0].careerFit}`);
console.log("✓ Profile 2 (Commerce + Finance): Top =", r2[0].career.name, `(${r2[0].careerFit}%)`);

// 3. Arts + Creative
const p3_arts: Profile = {
  name: "Sasha Lee",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Arts",
  interests: ["Design", "Writing", "Media"],
  traits: ["Creative", "Communicator", "Empathetic"],
  workPref: "Remote",
  goals: ["Creativity", "Freedom"],
};
const r3 = rankCareers(p3_arts);
assert(
  r3[0].career.category === "Design" || r3[0].career.category === "Media",
  `P3 top should be Design or Media, got ${r3[0].career.name}`,
);
console.log("✓ Profile 3 (Arts + Creative): Top =", r3[0].career.name, `(${r3[0].careerFit}%)`);

// 4. Medical + Healthcare
const p4_medical: Profile = {
  name: "Aria Chen",
  ageRange: "25–34",
  education: "Postgraduate",
  stream: "Medical",
  interests: ["Healthcare", "Research"],
  traits: ["Empathetic", "Analytical", "Problem Solver"],
  workPref: "Office",
  goals: ["Impact", "Stability"],
};
const r4 = rankCareers(p4_medical);
assert(r4[0].career.name === "Doctor", `P4 top match should be Doctor, got ${r4[0].career.name}`);
assert(r4[0].readiness >= 80, `P4 readiness for Doctor should be >= 80, got ${r4[0].readiness}`);
console.log(
  "✓ Profile 4 (Medical + Healthcare): Top =",
  r4[0].career.name,
  `(${r4[0].careerFit}%, Readiness: ${r4[0].readiness}%)`,
);

// 5. Business + Leadership
const p5_leadership: Profile = {
  name: "Jordan Taylor",
  ageRange: "25–34",
  education: "Graduate",
  stream: "Business",
  interests: ["Leadership", "Business", "Technology"],
  traits: ["Leader", "Strategic", "Communicator"],
  workPref: "Hybrid",
  goals: ["Leadership", "High Income", "Impact"],
};
const r5 = rankCareers(p5_leadership);
assert(
  r5[0].career.name === "Product Manager" || r5[0].career.name === "Entrepreneur",
  `P5 top match should be Product Manager or Entrepreneur, got ${r5[0].career.name}`,
);
console.log(
  "✓ Profile 5 (Business + Leadership): Top =",
  r5[0].career.name,
  `(${r5[0].careerFit}%)`,
);

// 6. Research-Oriented
const p6_research: Profile = {
  name: "Elena Rostova",
  ageRange: "25–34",
  education: "Postgraduate",
  stream: "Science",
  interests: ["Research", "Healthcare", "Technology"],
  traits: ["Analytical", "Independent", "Innovative"],
  workPref: "Field Work",
  goals: ["Impact", "Innovation", "Stability"],
};
const r6 = rankCareers(p6_research);
assert(
  r6[0].career.name === "Research Scientist",
  `P6 top match should be Research Scientist, got ${r6[0].career.name}`,
);
console.log("✓ Profile 6 (Research-Oriented): Top =", r6[0].career.name, `(${r6[0].careerFit}%)`);

// 7. UX / Design-Oriented
const p7_ux: Profile = {
  name: "Maya Lin",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Arts",
  interests: ["Design", "Technology"],
  traits: ["Creative", "Empathetic", "Problem Solver"],
  workPref: "Remote",
  goals: ["Creativity", "Innovation", "Work-Life Balance"],
};
const r7 = rankCareers(p7_ux);
assert(
  r7[0].career.name === "UX Designer",
  `P7 top match should be UX Designer, got ${r7[0].career.name}`,
);
console.log("✓ Profile 7 (UX/Design-Oriented): Top =", r7[0].career.name, `(${r7[0].careerFit}%)`);

// 8. Entrepreneurial
const p8_entrepreneur: Profile = {
  name: "Zack Rivera",
  ageRange: "25–34",
  education: "Self-Taught",
  stream: "Business",
  interests: ["Entrepreneurship", "Leadership", "Business"],
  traits: ["Leader", "Innovative", "Independent"],
  workPref: "Flexible",
  goals: ["Freedom", "High Income", "Leadership", "Innovation"],
};
const r8 = rankCareers(p8_entrepreneur);
assert(
  r8[0].career.name === "Entrepreneur",
  `P8 top match should be Entrepreneur, got ${r8[0].career.name}`,
);
console.log("✓ Profile 8 (Entrepreneurial): Top =", r8[0].career.name, `(${r8[0].careerFit}%)`);

// 9. Career Switcher (Self-Taught moving into tech)
const p9_switcher: Profile = {
  name: "Chris Evans",
  ageRange: "35–44",
  education: "Self-Taught",
  stream: "Other",
  interests: ["Technology", "Design"],
  traits: ["Problem Solver", "Creative", "Independent"],
  workPref: "Remote",
  goals: ["Freedom", "Work-Life Balance"],
};
const r9 = rankCareers(p9_switcher);
assert(r9[0].careerFit > 60, "Career switcher should find viable options");
assert(
  r9[0].career.educationRequirements.strictness === "flexible",
  "Career switcher top match should have flexible education requirements",
);
console.log(
  "✓ Profile 9 (Career Switcher): Top =",
  r9[0].career.name,
  `(${r9[0].careerFit}%, Education strictness: ${r9[0].career.educationRequirements.strictness})`,
);

// 10. Minimal / Incomplete Profile (No stream, no workPref)
const p10_minimal: Profile = {
  name: "Sam",
  ageRange: "",
  education: "",
  stream: "",
  interests: ["Technology"],
  traits: ["Analytical"],
  workPref: "",
  goals: [],
};
const r10 = rankCareers(p10_minimal);
assert(
  r10[0].careerFit > 0 && r10[0].careerFit <= 100,
  "Minimal profile produces valid bounded score",
);
assert(r10[0].confidence === "Low", "Minimal profile confidence should be Low");
console.log(
  "✓ Profile 10 (Minimal Profile): Confidence =",
  r10[0].confidence,
  `(Score: ${r10[0].careerFit}%)`,
);

// 11. Contradictory Profile (Wants extreme stability + entrepreneurship + remote doctor)
const p11_contradictory: Profile = {
  name: "Taylor",
  ageRange: "18–24",
  education: "High School",
  stream: "Arts",
  interests: ["Entrepreneurship", "Healthcare"],
  traits: ["Independent", "Innovative"],
  workPref: "Remote",
  goals: ["Stability", "High Income", "Work-Life Balance"],
};
const r11 = rankCareers(p11_contradictory);
assert(r11[0].contradictions.length > 0, "Contradictions should be detected");
assert(r11[0].confidence !== "High", "Contradictory profile should not have High confidence");
console.log(
  "✓ Profile 11 (Contradictory Profile): Contradictions =",
  r11[0].contradictions.length,
  "Confidence =",
  r11[0].confidence,
);

// 12. Generalist Profile (selects many interests and traits)
const p12_generalist: Profile = {
  name: "Alex",
  ageRange: "25–34",
  education: "Undergraduate",
  stream: "Other",
  interests: ["Technology", "Healthcare", "Business", "Finance", "Design", "Media"],
  traits: ["Creative", "Analytical", "Leader", "Problem Solver", "Communicator"],
  workPref: "Hybrid",
  goals: ["High Income", "Impact", "Creativity"],
};
const r12 = rankCareers(p12_generalist);
const topScores = r12.slice(0, 5).map((m) => m.careerFit);
const allAre99 = topScores.every((s) => s === 99);
assert(!allAre99, `Scores must not all be 99 for generalists, got ${topScores.join(", ")}`);
console.log(
  "✓ Profile 12 (Generalist Profile): Top 3 scores =",
  r12
    .slice(0, 3)
    .map((m) => `${m.career.name}: ${m.careerFit}%`)
    .join(", "),
);

// -------------------------------------------------------------------------
// 2. BEHAVIORAL INVARIANT TESTS
// -------------------------------------------------------------------------
console.log("\n--- Testing Behavioral Invariants ---");

// Invariant 1: Adding a relevant interest should not decrease career fit
const baseProfile: Profile = {
  name: "Invar User",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Engineering",
  interests: ["Technology"],
  traits: ["Analytical"],
  workPref: "Remote",
  goals: ["Innovation"],
};
const swCareer = CAREERS.find((c) => c.name === "Software Engineer")!;
const scoreBeforeInterest = evaluateCareerMatch(baseProfile, swCareer).careerFit;
const profileWithInterest: Profile = {
  ...baseProfile,
  interests: ["Technology", "Research"],
};
const scoreAfterInterest = evaluateCareerMatch(profileWithInterest, swCareer).careerFit;
assert(
  scoreAfterInterest >= scoreBeforeInterest,
  `Adding relevant interest should not decrease fit (${scoreBeforeInterest} -> ${scoreAfterInterest})`,
);
console.log(
  `✓ Invariant 1: Relevant interest addition monotonic (${scoreBeforeInterest}% -> ${scoreAfterInterest}%)`,
);

// Invariant 2: Removing a critical matching trait should not increase fit
const profileWithTrait: Profile = {
  ...baseProfile,
  traits: ["Analytical", "Problem Solver"],
};
const scoreWithTrait = evaluateCareerMatch(profileWithTrait, swCareer).careerFit;
const profileWithoutTrait: Profile = {
  ...baseProfile,
  traits: ["Independent"],
};
const scoreWithoutTrait = evaluateCareerMatch(profileWithoutTrait, swCareer).careerFit;
assert(
  scoreWithTrait >= scoreWithoutTrait,
  `Removing core trait should not increase fit (${scoreWithTrait} vs ${scoreWithoutTrait})`,
);
console.log(`✓ Invariant 2: Trait removal monotonic (${scoreWithTrait}% vs ${scoreWithoutTrait}%)`);

// Invariant 3: Adding unrelated interests does not massively inflate score
const profileUnrelated: Profile = {
  ...baseProfile,
  interests: ["Technology", "Sports", "Law", "Media", "Education"],
};
const scoreUnrelated = evaluateCareerMatch(profileUnrelated, swCareer).careerFit;
assert(
  scoreUnrelated <= scoreBeforeInterest + 10,
  `Unrelated interests must not inflate score drastically (${scoreBeforeInterest} -> ${scoreUnrelated})`,
);
console.log(
  `✓ Invariant 3: Unrelated interests disciplined (${scoreBeforeInterest}% vs ${scoreUnrelated}%)`,
);

// Invariant 4: Selecting every interest does not saturate every career to 99
const profileAllInterests: Profile = {
  ...baseProfile,
  interests: [
    "Technology",
    "Healthcare",
    "Business",
    "Finance",
    "Education",
    "Research",
    "Writing",
    "Design",
    "Marketing",
    "Law",
    "Media",
    "Sports",
    "Leadership",
    "Entrepreneurship",
  ],
};
const allRankings = rankCareers(profileAllInterests);
const saturatedCount = allRankings.filter((r) => r.careerFit >= 99).length;
assert(
  saturatedCount < CAREERS.length,
  `Not all careers should be >= 99 when selecting all interests (saturated: ${saturatedCount}/${CAREERS.length})`,
);
console.log(`✓ Invariant 4: Anti-saturation confirmed (${saturatedCount} careers >= 99%)`);

// Invariant 5: Missing work preference does not destroy fit (graceful degradation)
const profileNoWorkPref: Profile = { ...baseProfile, workPref: "" };
const profileWithWorkPref: Profile = { ...baseProfile, workPref: "Remote" };
const scoreNoWorkPref = evaluateCareerMatch(profileNoWorkPref, swCareer).careerFit;
const scoreWithWorkPref = evaluateCareerMatch(profileWithWorkPref, swCareer).careerFit;
assert(
  Math.abs(scoreNoWorkPref - scoreWithWorkPref) <= 15,
  `Missing work preference gracefully redistributed weight (${scoreNoWorkPref}% vs ${scoreWithWorkPref}%)`,
);
console.log(
  `✓ Invariant 5: Graceful weight redistribution (${scoreNoWorkPref}% vs ${scoreWithWorkPref}%)`,
);

// Invariant 6: Missing skill creates skill gap rather than catastrophic rejection
const docCareer = CAREERS.find((c) => c.name === "Doctor")!;
const matchDoc = evaluateCareerMatch(baseProfile, docCareer);
assert(matchDoc.skillGaps.length > 0, "Missing skills documented as gaps");
assert(
  matchDoc.careerFit > 20,
  `Learnable skills do not cause zero score, got ${matchDoc.careerFit}%`,
);
console.log(
  `✓ Invariant 6: Learnable skill gaps detected (${matchDoc.skillGaps.join(", ")}) without zeroing fit (${matchDoc.careerFit}%)`,
);

// Invariant 7: Ranking is strictly deterministic
const rankA = rankCareers(p1_engineering).map((r) => r.career.name);
const rankB = rankCareers(p1_engineering).map((r) => r.career.name);
assert(
  JSON.stringify(rankA) === JSON.stringify(rankB),
  "Ranking must be strictly deterministic across calls",
);
console.log("✓ Invariant 7: Ranking determinism verified across repeated runs");

// Invariant 8: Readiness is distinct from Fit
assert(
  r4[0].careerFit !== r4[0].readiness || r9[0].careerFit !== r9[0].readiness,
  "Readiness must be decoupled from intrinsic fit",
);
console.log(
  `✓ Invariant 8: Readiness vs Fit decoupled (P9 Fit: ${r9[0].careerFit}%, Readiness: ${r9[0].readiness}%)`,
);

console.log("\n=======================================================");
console.log("ALL 12 PROFILES AND BEHAVIORAL INVARIANTS PASSED 100%!");
console.log("=======================================================\n");
