import assert from "node:assert";
import {
  generateLocalMarketIntelligence,
  fetchLiveMarketIntelligence,
  fetchDynamicRecommendations,
  type DynamicMarketIntelligence,
} from "../geminiMarketService.ts";
import { CAREERS, type Profile, EMPTY_PROFILE } from "../data.ts";

console.log("=== RUNNING DYNAMIC MARKET INTELLIGENCE & LOCATION TESTS ===");

const testProfile: Profile = {
  ...EMPTY_PROFILE,
  name: "Mayank Raj",
  ageRange: "18–24",
  education: "Undergraduate",
  stream: "Engineering",
  interests: ["Technology"],
  traits: ["Analytical", "Problem Solver"],
  goals: ["High Income", "Innovation"],
  location: "India",
};

const swEng = CAREERS.find((c) => c.id === "software-engineer")!;

// 1. Test Localized Indian Market Intelligence
console.log("\n--- 1. Testing Indian Market Grounding ---");
const indiaMarket = generateLocalMarketIntelligence(swEng, "India", testProfile);
assert(indiaMarket.currency === "INR", "Indian currency should be INR");
assert(indiaMarket.currencySymbol === "₹", "Indian symbol should be ₹");
assert(indiaMarket.salary.entry.includes("LPA"), "Entry salary should be in LPA");
assert(indiaMarket.salary.mid.includes("LPA"), "Mid salary should be in LPA");
assert(indiaMarket.salary.senior.includes("LPA"), "Senior salary should be in LPA");
assert(
  indiaMarket.aiDisruptionModel.automationExposureScore +
    indiaMarket.aiDisruptionModel.humanLeverageScore ===
    100,
  "AI disruption scores must sum to 100%",
);
assert(
  indiaMarket.personalizedSprintBrief.suggestedProjectName.length > 0,
  "Personalized project sprint must have a title",
);
console.log(
  `✓ India Software Engineer: ${indiaMarket.salary.entry} · ${indiaMarket.salary.mid} · ${indiaMarket.salary.senior}`,
);
console.log(
  `✓ AI Automation Exposure: ${indiaMarket.aiDisruptionModel.automationExposureScore}% | Human Shield: ${indiaMarket.aiDisruptionModel.humanLeverageScore}%`,
);

// 2. Test US Market Grounding
console.log("\n--- 2. Testing United States Market Grounding ---");
const usMarket = generateLocalMarketIntelligence(swEng, "United States", testProfile);
assert(usMarket.currency === "USD", "US currency should be USD");
assert(usMarket.currencySymbol === "$", "US symbol should be $");
assert(usMarket.salary.mid.includes("$"), "Salary formatted in USD");
console.log(
  `✓ US Software Engineer: ${usMarket.salary.entry} · ${usMarket.salary.mid} · ${usMarket.salary.senior}`,
);

// 3. Test UK Market Grounding
console.log("\n--- 3. Testing UK Market Grounding ---");
const ukMarket = generateLocalMarketIntelligence(swEng, "United Kingdom", testProfile);
assert(ukMarket.currency === "GBP", "UK currency should be GBP");
assert(ukMarket.currencySymbol === "£", "UK symbol should be £");
console.log(
  `✓ UK Software Engineer: ${ukMarket.salary.entry} · ${ukMarket.salary.mid} · ${ukMarket.salary.senior}`,
);

// 4. Test fetchLiveMarketIntelligence Graceful Offline Fallback
console.log("\n--- 4. Testing Zero-Breakage Offline Fallback ---");
async function runAsyncTests() {
  const result = await fetchLiveMarketIntelligence(swEng.id, "India", testProfile);
  assert(result !== null && typeof result === "object", "Result must be an object");
  assert(result.careerId === swEng.id, "Career ID must match target");
  assert(result.location === "India", "Location must match");
  assert(
    Array.isArray(result.aiDisruptionModel.tasksBeingAutomated),
    "Tasks being automated must be an array",
  );
  assert(
    Array.isArray(result.aiDisruptionModel.highValueHumanSkills),
    "High value skills must be an array",
  );
  assert(
    Array.isArray(result.personalizedSprintBrief.projectDeliverables),
    "Deliverables must be an array",
  );
  console.log(
    "✓ fetchLiveMarketIntelligence produces resilient, schema-compliant output even without remote API key",
  );

  // 5. Test fetchDynamicRecommendations
  console.log("\n--- 5. Testing Dynamic AI Career Recommendations ---");
  const dynamicRecs = await fetchDynamicRecommendations(testProfile, "India");
  assert(Array.isArray(dynamicRecs), "Dynamic recs must return an array");
  assert(dynamicRecs.length >= 1, "Must return at least 1 recommendation");
  assert(
    dynamicRecs[0].matchScore >= 50 && dynamicRecs[0].matchScore <= 100,
    "Match score in valid range",
  );
  assert(dynamicRecs[0].careerName.length > 0, "Career name must be populated");
  assert(dynamicRecs[0].rationale.length > 0, "Rationale must be populated");
  assert(dynamicRecs[0].salaryMid.length > 0, "Salary must be populated");
  console.log(
    `✓ Dynamic recommendation: ${dynamicRecs[0].careerName} (${dynamicRecs[0].matchScore}%)`,
  );
}

runAsyncTests().then(() => {
  console.log("\n=======================================================");
  console.log("ALL DYNAMIC MARKET INTELLIGENCE TESTS PASSED 100%!");
  console.log("=======================================================\n");
});
