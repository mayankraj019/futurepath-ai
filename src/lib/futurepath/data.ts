export {
  type Profile,
  type Career,
  type EducationRequirement,
  type CareerCharacteristics,
  type DimensionScores,
  type CareerMatchResult,
  STREAM_CATEGORY_AFFINITY,
  SCORING_WEIGHTS,
  CAREERS,
  CATEGORIES,
  scoreCareer,
  rankCareers,
  futureReadinessScore,
  evaluateCareerMatch,
  scoreInterests,
  scoreTraits,
  scoreSkills,
  scoreGoals,
  scoreWorkPreference,
  scoreStream,
  scoreEducation,
  scoreCharacteristics,
  detectContradictions,
} from "./recommendationEngine.ts";

export {
  type CareerSkillRequirement,
  type SkillCategory,
  type SkillGapClassification,
  type EvaluatedSkillGap,
  type DemonstratedStrength,
  type ReadinessDimensions,
  type CareerReadinessResult,
  CAREER_SKILL_REQUIREMENTS,
  READINESS_WEIGHTS,
  evaluateCareerReadiness,
  evaluateCareerSkillGaps,
  inferUserProficiency,
} from "./readinessEngine.ts";

import type { Profile, Career } from "./recommendationEngine.ts";

export const EMPTY_PROFILE: Profile = {
  name: "",
  ageRange: "",
  education: "",
  stream: "",
  interests: [],
  traits: [],
  workPref: "",
  goals: [],
  location: "Global / Remote",
};

export const LOCATIONS = [
  "Global / Remote",
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "European Union",
  "Australia",
  "Singapore",
  "Other",
] as const;

export const STREAMS = [
  "Science",
  "Commerce",
  "Arts",
  "Engineering",
  "Medical",
  "Law",
  "Business",
  "Other",
];
export const INTERESTS = [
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
];
export const TRAITS = [
  "Creative",
  "Analytical",
  "Problem Solver",
  "Leader",
  "Communicator",
  "Organized",
  "Innovative",
  "Empathetic",
  "Strategic",
  "Independent",
];
export const WORK_PREFS = ["Remote", "Hybrid", "Office", "Field Work", "Flexible"];
export const GOALS = [
  "High Income",
  "Creativity",
  "Impact",
  "Stability",
  "Leadership",
  "Freedom",
  "Innovation",
  "Work-Life Balance",
];
export const AGE_RANGES = ["Under 18", "18–24", "25–34", "35–44", "45+"];
export const EDU_LEVELS = [
  "High School",
  "Undergraduate",
  "Graduate",
  "Postgraduate",
  "Self-Taught",
];

export function profileCompleteness(p: Profile): number {
  const fields = [p.name, p.ageRange, p.education, p.stream, p.workPref];
  const filled = fields.filter(Boolean).length;
  const lists = [p.interests, p.traits, p.goals].filter((l) => l && l.length > 0).length;
  return Math.round(((filled + lists) / 8) * 100);
}

export {
  generatePersonalizedRoadmap,
  DEFAULT_ROADMAP,
  type RoadmapPhase,
  type RoadmapStage,
  type RoadmapPriority,
} from "./roadmapEngine.ts";

import { DEFAULT_ROADMAP } from "./roadmapEngine.ts";
export const ROADMAP = DEFAULT_ROADMAP;

export {
  getPersonalizedLearningRecommendations,
  recommendedLearning,
  LEARNING_RESOURCE_REPOSITORY,
  type LearningResource,
  type RankedLearningResource,
  type PersonalizedLearningRecommendations,
} from "./learningEngine.ts";

export {
  evaluateRealWorldPrediction,
  type RealWorldPredictionResult,
} from "./marketPredictionEngine.ts";
