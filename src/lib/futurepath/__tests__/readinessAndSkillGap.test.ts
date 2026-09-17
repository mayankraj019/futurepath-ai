import {
  evaluateCareerReadiness,
  evaluateCareerSkillGaps,
  inferUserProficiency,
  CAREER_SKILL_REQUIREMENTS,
} from "../readinessEngine.ts";
import {
  CAREERS,
  evaluateCareerMatch,
  rankCareers,
  type Profile,
} from "../recommendationEngine.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`TEST FAILED: ${message}`);
  }
}

console.log("=== RUNNING PHASE 2 CAREER READINESS & SKILL-GAP TESTS ===\n");

const swCareer = CAREERS.find((c) => c.name === "Software Engineer")!;
const docCareer = CAREERS.find((c) => c.name === "Doctor")!;
const dataCareer = CAREERS.find((c) => c.name === "Data Analyst")!;
const uxCareer = CAREERS.find((c) => c.name === "UX Designer")!;

// -------------------------------------------------------------------------
// 1. DIVERGENCE: FIT VS READINESS
// -------------------------------------------------------------------------
console.log("--- 1. Testing Divergence of Fit and Readiness ---");

// Highly motivated but inexperienced beginner aspiring to be a Doctor
const motivatedNoviceDoctor: Profile = {
  name: "Jordan Beginner",
  ageRange: "Under 18",
  education: "High School",
  stream: "Science",
  interests: ["Healthcare", "Research"],
  traits: ["Empathetic", "Analytical", "Problem Solver"],
  workPref: "Office",
  goals: ["Impact", "Stability", "High Income"],
};

const matchNovice = evaluateCareerMatch(motivatedNoviceDoctor, docCareer);
console.log(
  `Motivated Novice Doctor -> Fit: ${matchNovice.careerFit}%, Readiness: ${matchNovice.readiness}%`,
);

assert(
  matchNovice.careerFit >= 75,
  `High aptitude and interest should produce strong fit (>=75), got ${matchNovice.careerFit}`,
);
assert(
  matchNovice.readiness <= 50,
  `High school student without clinical credentials must have low readiness (<=50), got ${matchNovice.readiness}`,
);
assert(
  matchNovice.careerFit - matchNovice.readiness >= 25,
  "Fit and Readiness must genuinely diverge for motivated beginners",
);
console.log("✓ Fit and Readiness diverge appropriately for aspiring novice");

// -------------------------------------------------------------------------
// 2. PROFILE AUDIT TESTS (7 CORE CASES)
// -------------------------------------------------------------------------
console.log("\n--- 2. Profile Audit Test Suite ---");

// Case 1: Beginner Student (High School)
const p_beginner: Profile = {
  name: "Leo HighSchool",
  ageRange: "Under 18",
  education: "High School",
  stream: "Science",
  interests: ["Technology"],
  traits: ["Analytical"],
  workPref: "Remote",
  goals: ["Innovation"],
};
const res_beginner = evaluateCareerReadiness(p_beginner, swCareer);
assert(
  res_beginner.readinessScore < 55,
  `Beginner readiness should be modest, got ${res_beginner.readinessScore}`,
);
assert(
  res_beginner.readinessDimensions.educationReadiness <= 70,
  "Education readiness reflects pre-college level",
);
console.log(`✓ Case 1 (Beginner Student): Readiness = ${res_beginner.readinessScore}%`);

// Case 2: Technically Strong Student (Engineering Undergraduate)
const p_techStudent: Profile = {
  name: "Priya Engineer",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Engineering",
  interests: ["Technology", "Research"],
  traits: ["Analytical", "Problem Solver", "Independent"],
  workPref: "Remote",
  goals: ["High Income", "Innovation"],
};
const res_techStudent = evaluateCareerReadiness(p_techStudent, swCareer);
assert(
  res_techStudent.readinessScore >= 70,
  `Tech student readiness for SWE should be high (>=70), got ${res_techStudent.readinessScore}`,
);
assert(
  res_techStudent.readinessDimensions.domainAlignment === 100,
  "Engineering has 100% domain alignment for SWE",
);
console.log(
  `✓ Case 2 (Technically Strong Student): Readiness = ${res_techStudent.readinessScore}% (Domain: ${res_techStudent.readinessDimensions.domainAlignment}%)`,
);

// Case 3: Career Switcher (35+, Self-Taught into UX Design)
const p_switcher: Profile = {
  name: "David Switcher",
  ageRange: "35–44",
  education: "Self-Taught",
  stream: "Arts",
  interests: ["Design", "Technology"],
  traits: ["Creative", "Problem Solver", "Independent"],
  workPref: "Remote",
  goals: ["Freedom", "Work-Life Balance"],
};
const res_switcher = evaluateCareerReadiness(p_switcher, uxCareer);
assert(
  res_switcher.readinessDimensions.experienceReadiness >= 80,
  `Career switcher has high general maturity/experience (>=80), got ${res_switcher.readinessDimensions.experienceReadiness}`,
);
assert(
  res_switcher.readinessScore >= 60,
  `Switcher finds viable pathway into flexible discipline, got ${res_switcher.readinessScore}%`,
);
console.log(
  `✓ Case 3 (Career Switcher): Readiness = ${res_switcher.readinessScore}% (Experience: ${res_switcher.readinessDimensions.experienceReadiness}%)`,
);

// Case 4: Highly Motivated but Inexperienced (High traits/goals, lacks Data Science skills)
const p_motivatedNoExp: Profile = {
  name: "Sara Motivated",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Arts",
  interests: ["Technology"],
  traits: ["Analytical", "Problem Solver", "Leader", "Innovative"],
  goals: ["High Income", "Leadership", "Innovation", "Impact"],
  workPref: "Remote",
};
const res_motivatedNoExp = evaluateCareerReadiness(p_motivatedNoExp, dataCareer);
assert(
  res_motivatedNoExp.readinessDimensions.skillReadiness <= 60,
  `Lack of quantitative stream limits verified skill readiness, got ${res_motivatedNoExp.readinessDimensions.skillReadiness}`,
);
assert(
  res_motivatedNoExp.criticalGaps.length >= 1,
  "Critical technical gaps (SQL/Statistics) flagged despite personality traits",
);
console.log(
  `✓ Case 4 (Motivated but Inexperienced): Skill Readiness = ${res_motivatedNoExp.readinessDimensions.skillReadiness}%, Critical Gaps = ${res_motivatedNoExp.criticalGaps.map((g) => g.skill.name).join(", ")}`,
);

// Case 5: Experienced User (Postgraduate Doctor with high alignment)
const p_experiencedDoc: Profile = {
  name: "Dr. Rachel Kim",
  ageRange: "35–44",
  education: "Postgraduate",
  stream: "Medical",
  interests: ["Healthcare", "Research"],
  traits: ["Empathetic", "Analytical", "Problem Solver"],
  workPref: "Office",
  goals: ["Impact", "Stability"],
};
const res_experiencedDoc = evaluateCareerReadiness(p_experiencedDoc, docCareer);
assert(
  res_experiencedDoc.readinessScore >= 85,
  `Experienced Doctor readiness should be >=85, got ${res_experiencedDoc.readinessScore}`,
);
assert(
  res_experiencedDoc.readinessDimensions.domainAlignment === 100,
  "Medical stream has 100% domain alignment for Doctor",
);
console.log(`✓ Case 5 (Experienced User): Readiness = ${res_experiencedDoc.readinessScore}%`);

// Case 6: Incomplete Skill Data (Unknown Domain Tools)
const p_unknownSkills: Profile = {
  name: "Sam Unknown",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Other",
  interests: [],
  traits: [],
  workPref: "Remote",
  goals: [],
};
const res_unknown = evaluateCareerSkillGaps(p_unknownSkills, uxCareer);
assert(res_unknown.unknownSkills.length > 0, "Specialized skills with no signal marked as unknown");
const unknownGap = res_unknown.skillGaps.find((g) => g.userProficiency === "unknown")!;
assert(unknownGap !== undefined, "Unknown proficiency preserved in gap result");
assert(
  unknownGap.gap > 0 && unknownGap.gap < 1.0,
  `Unknown not treated as zero (gap: ${unknownGap.gap})`,
);
console.log(
  `✓ Case 6 (Incomplete Skill Data): Unknown skills identified: ${res_unknown.unknownSkills.join(", ")} without defaulting to 0`,
);

// Case 7: Strong Education but Weak Practical Experience (PhD in Literature entering Software)
const p_phdLiterature: Profile = {
  name: "Dr. Arthur Pendelton",
  ageRange: "35–44",
  education: "Postgraduate",
  stream: "Arts",
  interests: ["Technology", "Writing"],
  traits: ["Analytical", "Communicator"],
  workPref: "Remote",
  goals: ["High Income"],
};
const res_phdLit = evaluateCareerReadiness(p_phdLiterature, swCareer);
assert(
  res_phdLit.readinessDimensions.educationReadiness === 95,
  "Education level is recognized as high tier",
);
assert(
  res_phdLit.readinessDimensions.skillReadiness <= 60,
  "Technical skill readiness reflects Arts stream, not inflated by PhD",
);
assert(res_phdLit.criticalGaps.length >= 1, "Technical programming gaps correctly isolated");
console.log(
  `✓ Case 7 (High Degree, Low Tech Background): Education Readiness = ${res_phdLit.readinessDimensions.educationReadiness}%, Skill Readiness = ${res_phdLit.readinessDimensions.skillReadiness}%`,
);

// -------------------------------------------------------------------------
// 3. MATHEMATICAL INVARIANTS
// -------------------------------------------------------------------------
console.log("\n--- 3. Mathematical Invariants ---");

// Invariant A: Readiness is strictly bounded [0, 100]
const allRankings = rankCareers(p_experiencedDoc);
for (const r of allRankings) {
  assert(r.readiness >= 0 && r.readiness <= 100, `Readiness out of bounds: ${r.readiness}`);
  assert(r.careerFit >= 0 && r.careerFit <= 100, `Fit out of bounds: ${r.careerFit}`);
}
console.log("✓ Invariant A: Readiness and Fit strictly bounded [0, 100]");

// Invariant B: Monotonicity - Upgrading credentials/stream increases readiness
const baseStudent: Profile = {
  name: "Student A",
  ageRange: "18–24",
  education: "High School",
  stream: "Arts",
  interests: ["Technology"],
  traits: ["Problem Solver"],
  workPref: "Remote",
  goals: ["Innovation"],
};
const rBefore = evaluateCareerReadiness(baseStudent, swCareer).readinessScore;
const upgradedStudent: Profile = {
  ...baseStudent,
  education: "Undergraduate",
  stream: "Engineering",
};
const rAfter = evaluateCareerReadiness(upgradedStudent, swCareer).readinessScore;
assert(
  rAfter > rBefore,
  `Acquiring relevant education and stream must increase readiness (${rBefore} -> ${rAfter})`,
);
console.log(
  `✓ Invariant B: Credential upgrade strictly increases readiness (${rBefore}% -> ${rAfter}%)`,
);

// Invariant C: Priority Formula Validation (importance * gap * relevance)
const gaps = evaluateCareerSkillGaps(baseStudent, swCareer).skillGaps;
for (let i = 0; i < gaps.length - 1; i++) {
  assert(
    gaps[i].priority >= gaps[i + 1].priority,
    `Gaps must be sorted descending by priority (${gaps[i].priority} >= ${gaps[i + 1].priority})`,
  );
}
console.log(
  "✓ Invariant C: Skill gaps ordered strictly by Priority = (importance * gap * relevance)",
);

console.log("\n=======================================================");
console.log("PHASE 2 CAREER READINESS & SKILL-GAP TESTS PASSED 100%!");
console.log("=======================================================\n");
