/**
 * FuturePath AI — Deterministic, Multidimensional Recommendation Engine
 *
 * Implements normalized dimension scoring, semantic affinity matrices,
 * dynamic weight redistribution, signal attribution, and contradiction detection.
 */

export interface EducationRequirement {
  minLevel: "High School" | "Undergraduate" | "Graduate" | "Postgraduate" | "Self-Taught";
  typicalLevels: string[];
  strictness: "strict" | "preferred" | "flexible";
}

export interface CareerCharacteristics {
  analyticalLevel: number; // 0.0 - 1.0
  creativityLevel: number; // 0.0 - 1.0
  communicationLevel: number; // 0.0 - 1.0
  leadershipLevel: number; // 0.0 - 1.0
  problemSolvingLevel: number; // 0.0 - 1.0
  technicalDepth: number; // 0.0 - 1.0
  collaborationLevel: number; // 0.0 - 1.0
  independenceLevel: number; // 0.0 - 1.0
  adaptabilityLevel: number; // 0.0 - 1.0
  entrepreneurshipLevel: number; // 0.0 - 1.0
  stabilityScore: number; // 0.0 - 1.0
  remoteFriendliness: number; // 0.0 - 1.0
  workLifeBalance: number; // 0.0 - 1.0
  impactScore: number; // 0.0 - 1.0
  incomeOrientation: number; // 0.0 - 1.0
  entryDifficulty: number; // 0.0 - 1.0
  learningDifficulty: number; // 0.0 - 1.0
}

export interface Career extends CareerCharacteristics {
  id: string;
  name: string;
  category: string;
  description: string;
  skills: string[];
  salary: { entry: number; mid: number; senior: number };
  growth: number; // 0-100
  demand: "High" | "Very High" | "Moderate";
  outlook: string;
  traits: string[];
  interests: string[];
  preferredWorkStyles: string[];
  educationRequirements: EducationRequirement;
  goals: string[];
}

export type Profile = {
  name: string;
  ageRange: string;
  education: string;
  stream: string;
  interests: string[];
  traits: string[];
  workPref: string;
  goals: string[];
  location?: string;
};

export interface DimensionScores {
  interestFit: number;
  traitFit: number;
  skillFit: number;
  goalFit: number;
  workPreferenceFit: number;
  streamFit: number;
  educationFit: number;
  careerCharacteristicFit: number;
}

import {
  evaluateCareerReadiness,
  STREAM_CATEGORY_AFFINITY,
  type CareerReadinessResult,
  type DemonstratedStrength,
  type EvaluatedSkillGap,
} from "./readinessEngine.ts";

import {
  evaluateRealWorldPrediction,
  type RealWorldPredictionResult,
} from "./marketPredictionEngine.ts";

export { STREAM_CATEGORY_AFFINITY };

export interface CareerMatchResult {
  career: Career;
  score: number;
  careerFit: number;
  readiness: number;
  confidence: "High" | "Medium" | "Low";
  confidenceScore: number;
  dimensionScores: DimensionScores;
  activeWeights: Record<keyof DimensionScores, number>;
  positiveSignals: string[];
  skillGaps: string[];
  criticalGaps: string[];
  strengthsList: DemonstratedStrength[];
  evaluatedSkillGaps: EvaluatedSkillGap[];
  readinessResult: CareerReadinessResult;
  preferenceConflicts: string[];
  educationAlignment: string;
  strongestFactors: string[];
  weakestFactors: string[];
  contradictions: string[];
  realWorldPrediction: RealWorldPredictionResult;
}

// -------------------------------------------------------------------------
// 2. CONFIGURABLE WEIGHTS
// -------------------------------------------------------------------------
// Baseline dimension weights summing to 1.0 (100%)
export const SCORING_WEIGHTS = {
  interests: 0.15,
  skills: 0.2,
  traits: 0.15,
  goals: 0.15,
  workPreferences: 0.1,
  education: 0.1,
  experienceReadiness: 0.05,
  careerCharacteristics: 0.1,
} as const;

// -------------------------------------------------------------------------
// 3. EDUCATION HIERARCHY & COMPATIBILITY
// -------------------------------------------------------------------------
const EDUCATION_RANKS: Record<string, number> = {
  "High School": 1,
  "Self-Taught": 2,
  Undergraduate: 3,
  Graduate: 4,
  Postgraduate: 5,
};

// -------------------------------------------------------------------------
// 4. CAREER DATABASE (STANDARDIZED BALANCED PROFILES ACROSS 10 SECTORS)
// -------------------------------------------------------------------------
export const CAREERS: Career[] = [
  // =========================================================================
  // Technology (6 Careers)
  // =========================================================================
  {
    id: "software-engineer",
    name: "Software Engineer",
    category: "Technology",
    description:
      "Architect, build, and maintain robust software systems and cloud-scale platforms.",
    skills: [
      "Core Programming & Data Structures",
      "Systems Design & Architecture",
      "Git & Version Control Workflows",
      "Automated Testing & Code Quality",
      "Debugging & Problem Isolation",
    ],
    salary: { entry: 80, mid: 140, senior: 230 },
    growth: 92,
    demand: "Very High",
    outlook: "Sustained high demand across cloud computing, SaaS, mobile, and intelligent systems.",
    traits: ["Analytical", "Problem Solver", "Independent"],
    interests: ["Technology", "Research"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible", "Office"],
    educationRequirements: {
      minLevel: "Self-Taught",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "flexible",
    },
    goals: ["High Income", "Innovation", "Freedom", "Work-Life Balance"],
    analyticalLevel: 0.92,
    creativityLevel: 0.72,
    communicationLevel: 0.66,
    leadershipLevel: 0.56,
    problemSolvingLevel: 0.96,
    technicalDepth: 0.96,
    collaborationLevel: 0.72,
    independenceLevel: 0.88,
    adaptabilityLevel: 0.82,
    entrepreneurshipLevel: 0.56,
    stabilityScore: 0.82,
    remoteFriendliness: 0.96,
    workLifeBalance: 0.76,
    impactScore: 0.82,
    incomeOrientation: 0.9,
    entryDifficulty: 0.66,
    learningDifficulty: 0.78,
  },
  {
    id: "data-analyst",
    name: "Data Analyst",
    category: "Technology",
    description:
      "Transform raw organizational data into actionable business intelligence and statistical narratives.",
    skills: [
      "Advanced SQL Querying",
      "Python / Data Wrangling",
      "Applied Statistics & Inference",
      "BI Dashboards & Data Storytelling",
      "Business KPI Formulation",
    ],
    salary: { entry: 60, mid: 100, senior: 160 },
    growth: 90,
    demand: "Very High",
    outlook:
      "Essential across corporate, financial, and tech sectors to guide data-driven decisions.",
    traits: ["Analytical", "Problem Solver", "Organized"],
    interests: ["Technology", "Research", "Finance"],
    preferredWorkStyles: ["Remote", "Hybrid", "Office", "Flexible"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "preferred",
    },
    goals: ["High Income", "Stability", "Innovation"],
    analyticalLevel: 0.96,
    creativityLevel: 0.52,
    communicationLevel: 0.74,
    leadershipLevel: 0.52,
    problemSolvingLevel: 0.92,
    technicalDepth: 0.84,
    collaborationLevel: 0.68,
    independenceLevel: 0.82,
    adaptabilityLevel: 0.72,
    entrepreneurshipLevel: 0.42,
    stabilityScore: 0.86,
    remoteFriendliness: 0.92,
    workLifeBalance: 0.8,
    impactScore: 0.72,
    incomeOrientation: 0.76,
    entryDifficulty: 0.6,
    learningDifficulty: 0.65,
  },
  {
    id: "ai-ml-engineer",
    name: "AI / Machine Learning Engineer",
    category: "Technology",
    description:
      "Design, train, and deploy foundational machine learning models and intelligent autonomous systems.",
    skills: [
      "Machine Learning Algorithms & Math",
      "Deep Learning Frameworks (PyTorch/TF)",
      "MLOps & Model Deployment",
      "Python Systems & Numerical Computing",
      "Data Pipeline Engineering",
    ],
    salary: { entry: 95, mid: 165, senior: 270 },
    growth: 98,
    demand: "Very High",
    outlook:
      "Rapid expansion driven by generative models, neural synthesis, and automated inference.",
    traits: ["Analytical", "Innovative", "Problem Solver"],
    interests: ["Technology", "Research"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible", "Office"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Graduate", "Undergraduate", "Postgraduate"],
      strictness: "preferred",
    },
    goals: ["High Income", "Innovation", "Impact", "Freedom"],
    analyticalLevel: 0.98,
    creativityLevel: 0.82,
    communicationLevel: 0.64,
    leadershipLevel: 0.6,
    problemSolvingLevel: 0.98,
    technicalDepth: 0.98,
    collaborationLevel: 0.7,
    independenceLevel: 0.86,
    adaptabilityLevel: 0.92,
    entrepreneurshipLevel: 0.68,
    stabilityScore: 0.8,
    remoteFriendliness: 0.92,
    workLifeBalance: 0.7,
    impactScore: 0.92,
    incomeOrientation: 0.95,
    entryDifficulty: 0.88,
    learningDifficulty: 0.92,
  },
  {
    id: "cybersecurity-analyst",
    name: "Cybersecurity Analyst",
    category: "Technology",
    description:
      "Safeguard digital infrastructure, monitor cyber threats, and orchestrate defensive security operations.",
    skills: [
      "Network Security & Protocols",
      "Threat Analysis & Vulnerability Assessment",
      "Security Operations & SIEM Tools",
      "Incident Response & Forensics",
      "Security Compliance & Frameworks",
    ],
    salary: { entry: 70, mid: 115, senior: 185 },
    growth: 94,
    demand: "Very High",
    outlook:
      "Geopolitical and enterprise digital risks guarantee perennial mission-critical demand.",
    traits: ["Analytical", "Problem Solver", "Organized"],
    interests: ["Technology", "Law"],
    preferredWorkStyles: ["Remote", "Hybrid", "Office"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "preferred",
    },
    goals: ["Stability", "High Income", "Impact"],
    analyticalLevel: 0.94,
    creativityLevel: 0.58,
    communicationLevel: 0.68,
    leadershipLevel: 0.58,
    problemSolvingLevel: 0.94,
    technicalDepth: 0.9,
    collaborationLevel: 0.72,
    independenceLevel: 0.82,
    adaptabilityLevel: 0.84,
    entrepreneurshipLevel: 0.44,
    stabilityScore: 0.9,
    remoteFriendliness: 0.86,
    workLifeBalance: 0.72,
    impactScore: 0.86,
    incomeOrientation: 0.84,
    entryDifficulty: 0.72,
    learningDifficulty: 0.78,
  },
  {
    id: "cloud-solutions-architect",
    name: "Cloud Solutions Architect",
    category: "Technology",
    description:
      "Design resilient, distributed multi-cloud architectures ensuring elasticity, security, and uptime.",
    skills: [
      "Cloud Infrastructure (AWS/GCP/Azure)",
      "Distributed Systems & High Availability",
      "Infrastructure as Code & DevOps",
      "Cloud Cost Optimization & FinOps",
      "Enterprise Architecture Consulting",
    ],
    salary: { entry: 85, mid: 155, senior: 245 },
    growth: 89,
    demand: "Very High",
    outlook:
      "Core cloud infrastructure migration and multi-cloud governance accelerate enterprise value.",
    traits: ["Strategic", "Problem Solver", "Organized"],
    interests: ["Technology", "Business"],
    preferredWorkStyles: ["Remote", "Hybrid", "Office", "Flexible"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "preferred",
    },
    goals: ["High Income", "Leadership", "Innovation", "Stability"],
    analyticalLevel: 0.9,
    creativityLevel: 0.68,
    communicationLevel: 0.8,
    leadershipLevel: 0.78,
    problemSolvingLevel: 0.92,
    technicalDepth: 0.94,
    collaborationLevel: 0.82,
    independenceLevel: 0.8,
    adaptabilityLevel: 0.86,
    entrepreneurshipLevel: 0.6,
    stabilityScore: 0.84,
    remoteFriendliness: 0.9,
    workLifeBalance: 0.74,
    impactScore: 0.8,
    incomeOrientation: 0.92,
    entryDifficulty: 0.82,
    learningDifficulty: 0.84,
  },
  {
    id: "data-scientist",
    name: "Data Scientist",
    category: "Technology",
    description:
      "Formulate statistical hypotheses and build predictive algorithms solving high-stakes enterprise problems.",
    skills: [
      "Statistical Modeling & Experimentation",
      "Predictive Analytics & Scikit-Learn",
      "SQL & Big Data Tools",
      "Business Problem Framing & Impact",
      "Data Storytelling & Executive Synthesis",
    ],
    salary: { entry: 85, mid: 145, senior: 235 },
    growth: 93,
    demand: "Very High",
    outlook:
      "Crucial link between advanced quantitative algorithms and executive strategic execution.",
    traits: ["Analytical", "Innovative", "Problem Solver"],
    interests: ["Technology", "Research", "Business"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible", "Office"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Graduate", "Undergraduate", "Postgraduate"],
      strictness: "preferred",
    },
    goals: ["High Income", "Innovation", "Impact", "Freedom"],
    analyticalLevel: 0.96,
    creativityLevel: 0.75,
    communicationLevel: 0.78,
    leadershipLevel: 0.64,
    problemSolvingLevel: 0.94,
    technicalDepth: 0.92,
    collaborationLevel: 0.75,
    independenceLevel: 0.84,
    adaptabilityLevel: 0.82,
    entrepreneurshipLevel: 0.54,
    stabilityScore: 0.82,
    remoteFriendliness: 0.92,
    workLifeBalance: 0.76,
    impactScore: 0.84,
    incomeOrientation: 0.88,
    entryDifficulty: 0.78,
    learningDifficulty: 0.82,
  },

  // =========================================================================
  // Design (3 Careers)
  // =========================================================================
  {
    id: "ux-designer",
    name: "UX Designer",
    category: "Design",
    description:
      "Design human-centered digital experiences synthesizing user empathy, wireframing, and interaction models.",
    skills: [
      "Figma & UI Prototyping",
      "User Research & Usability Testing",
      "Visual Design & Typography",
      "Information Architecture",
      "Design System Governance",
    ],
    salary: { entry: 55, mid: 95, senior: 155 },
    growth: 82,
    demand: "High",
    outlook:
      "Digital experience quality remains the primary differentiator for SaaS and mobile software.",
    traits: ["Creative", "Empathetic", "Problem Solver"],
    interests: ["Design", "Technology"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible", "Office"],
    educationRequirements: {
      minLevel: "Self-Taught",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "flexible",
    },
    goals: ["Creativity", "Innovation", "Work-Life Balance", "Freedom"],
    analyticalLevel: 0.68,
    creativityLevel: 0.92,
    communicationLevel: 0.82,
    leadershipLevel: 0.6,
    problemSolvingLevel: 0.86,
    technicalDepth: 0.62,
    collaborationLevel: 0.86,
    independenceLevel: 0.74,
    adaptabilityLevel: 0.82,
    entrepreneurshipLevel: 0.52,
    stabilityScore: 0.75,
    remoteFriendliness: 0.92,
    workLifeBalance: 0.78,
    impactScore: 0.76,
    incomeOrientation: 0.7,
    entryDifficulty: 0.55,
    learningDifficulty: 0.6,
  },
  {
    id: "brand-designer",
    name: "Brand Designer",
    category: "Design",
    description:
      "Craft memorable visual identities, brand guidelines, and distinctive graphic design languages.",
    skills: [
      "Typography & Layout Systems",
      "Brand Positioning & Visual Strategy",
      "Vector Identity & Mark Creation",
      "Adobe Creative Suite Mastery",
      "Design Critique & Rationale",
    ],
    salary: { entry: 50, mid: 90, senior: 140 },
    growth: 72,
    demand: "High",
    outlook:
      "Consistent identity and creative storytelling protect companies in commoditized markets.",
    traits: ["Creative", "Strategic", "Communicator"],
    interests: ["Design", "Marketing"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible"],
    educationRequirements: {
      minLevel: "Self-Taught",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "flexible",
    },
    goals: ["Creativity", "Freedom", "Work-Life Balance"],
    analyticalLevel: 0.56,
    creativityLevel: 0.98,
    communicationLevel: 0.86,
    leadershipLevel: 0.62,
    problemSolvingLevel: 0.76,
    technicalDepth: 0.56,
    collaborationLevel: 0.76,
    independenceLevel: 0.86,
    adaptabilityLevel: 0.82,
    entrepreneurshipLevel: 0.62,
    stabilityScore: 0.66,
    remoteFriendliness: 0.92,
    workLifeBalance: 0.76,
    impactScore: 0.66,
    incomeOrientation: 0.66,
    entryDifficulty: 0.56,
    learningDifficulty: 0.58,
  },
  {
    id: "product-designer",
    name: "Product Designer",
    category: "Design",
    description:
      "Bridge UX research, visual interface craftsmanship, and business strategy across full product lifecycles.",
    skills: [
      "End-to-End Product UX/UI",
      "Interaction Design & Micro-animations",
      "Design Systems & Token Architecture",
      "Product Strategy & Metrics Alignment",
      "User Research Synthesis",
    ],
    salary: { entry: 65, mid: 115, senior: 180 },
    growth: 86,
    demand: "Very High",
    outlook:
      "Deeply embedded in product teams to directly connect aesthetics with retention and conversion.",
    traits: ["Creative", "Strategic", "Problem Solver"],
    interests: ["Design", "Technology", "Business"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible", "Office"],
    educationRequirements: {
      minLevel: "Self-Taught",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "flexible",
    },
    goals: ["Creativity", "High Income", "Innovation", "Freedom"],
    analyticalLevel: 0.75,
    creativityLevel: 0.94,
    communicationLevel: 0.84,
    leadershipLevel: 0.68,
    problemSolvingLevel: 0.88,
    technicalDepth: 0.7,
    collaborationLevel: 0.88,
    independenceLevel: 0.78,
    adaptabilityLevel: 0.85,
    entrepreneurshipLevel: 0.6,
    stabilityScore: 0.76,
    remoteFriendliness: 0.9,
    workLifeBalance: 0.75,
    impactScore: 0.8,
    incomeOrientation: 0.8,
    entryDifficulty: 0.65,
    learningDifficulty: 0.7,
  },

  // =========================================================================
  // Business (4 Careers)
  // =========================================================================
  {
    id: "product-manager",
    name: "Product Manager",
    category: "Business",
    description:
      "Align engineering, design, and executive leadership to ship high-impact products with market fit.",
    skills: [
      "Product Strategy & Roadmapping",
      "Cross-functional Communication",
      "Product Analytics & A/B Testing",
      "Customer Discovery & Scoping",
      "Technical Feasibility Assessment",
    ],
    salary: { entry: 75, mid: 130, senior: 215 },
    growth: 88,
    demand: "Very High",
    outlook:
      "Orchestration role pivotal to tech ventures, scale-ups, and legacy enterprise digitization.",
    traits: ["Leader", "Strategic", "Communicator"],
    interests: ["Leadership", "Business", "Technology"],
    preferredWorkStyles: ["Hybrid", "Remote", "Office", "Flexible"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "preferred",
    },
    goals: ["Leadership", "Impact", "High Income", "Innovation"],
    analyticalLevel: 0.82,
    creativityLevel: 0.74,
    communicationLevel: 0.95,
    leadershipLevel: 0.96,
    problemSolvingLevel: 0.88,
    technicalDepth: 0.68,
    collaborationLevel: 0.95,
    independenceLevel: 0.66,
    adaptabilityLevel: 0.88,
    entrepreneurshipLevel: 0.76,
    stabilityScore: 0.72,
    remoteFriendliness: 0.82,
    workLifeBalance: 0.62,
    impactScore: 0.86,
    incomeOrientation: 0.85,
    entryDifficulty: 0.72,
    learningDifficulty: 0.74,
  },
  {
    id: "entrepreneur",
    name: "Entrepreneur",
    category: "Business",
    description:
      "Bootstrap or scale commercial ventures by assembling capital, developing products, and navigating risk.",
    skills: [
      "Product-Market Fit & Discovery",
      "Sales, Pitching & Negotiation",
      "Financial Runway & Cash Flow",
      "Lean Operational Execution",
      "Resilience & Risk Management",
    ],
    salary: { entry: 0, mid: 100, senior: 500 },
    growth: 85,
    demand: "High",
    outlook: "Democratization of software tools and global markets expands founder leverage.",
    traits: ["Leader", "Innovative", "Independent"],
    interests: ["Entrepreneurship", "Leadership", "Business"],
    preferredWorkStyles: ["Flexible", "Remote", "Field Work", "Office", "Hybrid"],
    educationRequirements: {
      minLevel: "Self-Taught",
      typicalLevels: ["Self-Taught", "Undergraduate", "Graduate"],
      strictness: "flexible",
    },
    goals: ["High Income", "Freedom", "Leadership", "Innovation", "Impact"],
    analyticalLevel: 0.76,
    creativityLevel: 0.86,
    communicationLevel: 0.92,
    leadershipLevel: 0.98,
    problemSolvingLevel: 0.92,
    technicalDepth: 0.56,
    collaborationLevel: 0.86,
    independenceLevel: 0.96,
    adaptabilityLevel: 0.98,
    entrepreneurshipLevel: 1.0,
    stabilityScore: 0.32,
    remoteFriendliness: 0.76,
    workLifeBalance: 0.42,
    impactScore: 0.92,
    incomeOrientation: 0.96,
    entryDifficulty: 0.82,
    learningDifficulty: 0.86,
  },
  {
    id: "management-consultant",
    name: "Management Consultant",
    category: "Business",
    description:
      "Advise senior corporate leaders on organizational restructuring, mergers, cost optimization, and growth.",
    skills: [
      "Structured Problem Solving & MECE",
      "Executive Presentation & Storylining",
      "Market Sizing & Financial Modeling",
      "Organizational Strategy & Transformation",
      "Client Stakeholder Management",
    ],
    salary: { entry: 90, mid: 160, senior: 290 },
    growth: 82,
    demand: "High",
    outlook:
      "Global macro volatility and transformation programs drive continuous consulting engagements.",
    traits: ["Strategic", "Analytical", "Leader"],
    interests: ["Business", "Leadership", "Finance"],
    preferredWorkStyles: ["Office", "Hybrid", "Field Work"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["High Income", "Leadership", "Impact"],
    analyticalLevel: 0.94,
    creativityLevel: 0.65,
    communicationLevel: 0.95,
    leadershipLevel: 0.9,
    problemSolvingLevel: 0.95,
    technicalDepth: 0.6,
    collaborationLevel: 0.88,
    independenceLevel: 0.72,
    adaptabilityLevel: 0.86,
    entrepreneurshipLevel: 0.72,
    stabilityScore: 0.78,
    remoteFriendliness: 0.55,
    workLifeBalance: 0.45,
    impactScore: 0.84,
    incomeOrientation: 0.94,
    entryDifficulty: 0.88,
    learningDifficulty: 0.82,
  },
  {
    id: "growth-marketer",
    name: "Growth Marketer",
    category: "Business",
    description:
      "Execute performance acquisition, conversion rate optimization, and systematic growth experiments.",
    skills: [
      "Conversion Funnel Optimization",
      "Performance Marketing & Ad Channels",
      "Marketing Analytics & Attribution",
      "Copywriting & Value Proposition",
      "A/B Testing & Rapid Experimentation",
    ],
    salary: { entry: 55, mid: 95, senior: 165 },
    growth: 84,
    demand: "High",
    outlook:
      "Shift towards quantified CAC/LTV unit economics keeps performance growth experts indispensable.",
    traits: ["Innovative", "Analytical", "Communicator"],
    interests: ["Marketing", "Business", "Technology"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible"],
    educationRequirements: {
      minLevel: "Self-Taught",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "flexible",
    },
    goals: ["High Income", "Innovation", "Freedom", "Creativity"],
    analyticalLevel: 0.84,
    creativityLevel: 0.85,
    communicationLevel: 0.88,
    leadershipLevel: 0.66,
    problemSolvingLevel: 0.84,
    technicalDepth: 0.64,
    collaborationLevel: 0.8,
    independenceLevel: 0.84,
    adaptabilityLevel: 0.9,
    entrepreneurshipLevel: 0.78,
    stabilityScore: 0.68,
    remoteFriendliness: 0.92,
    workLifeBalance: 0.7,
    impactScore: 0.74,
    incomeOrientation: 0.82,
    entryDifficulty: 0.58,
    learningDifficulty: 0.64,
  },

  // =========================================================================
  // Finance (2 Careers)
  // =========================================================================
  {
    id: "financial-analyst",
    name: "Financial Analyst",
    category: "Finance",
    description:
      "Construct financial models, project corporate earnings, evaluate capital investments, and mitigate risks.",
    skills: [
      "Financial Modeling in Excel",
      "Corporate Financial Accounting",
      "Valuation Methods (DCF & Multiples)",
      "Financial Forecasting & Sensitivity",
      "Executive Presentation of Insights",
    ],
    salary: { entry: 65, mid: 110, senior: 180 },
    growth: 75,
    demand: "High",
    outlook:
      "Stable, resilient demand across commercial banking, corporate treasury, and asset management.",
    traits: ["Analytical", "Strategic", "Organized"],
    interests: ["Finance", "Business"],
    preferredWorkStyles: ["Hybrid", "Office"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["High Income", "Stability", "Leadership"],
    analyticalLevel: 0.96,
    creativityLevel: 0.42,
    communicationLevel: 0.76,
    leadershipLevel: 0.72,
    problemSolvingLevel: 0.86,
    technicalDepth: 0.76,
    collaborationLevel: 0.72,
    independenceLevel: 0.76,
    adaptabilityLevel: 0.66,
    entrepreneurshipLevel: 0.52,
    stabilityScore: 0.86,
    remoteFriendliness: 0.66,
    workLifeBalance: 0.56,
    impactScore: 0.66,
    incomeOrientation: 0.86,
    entryDifficulty: 0.72,
    learningDifficulty: 0.75,
  },
  {
    id: "investment-banker",
    name: "Investment Banker",
    category: "Finance",
    description:
      "Structure mergers, acquisitions, debt restructuring, and institutional capital market transactions.",
    skills: [
      "Advanced M&A and LBO Modeling",
      "Pitchbook Preparation & Deal Marketing",
      "Due Diligence & Valuation Rigor",
      "Capital Markets & Security Issuance",
      "High-Pressure Deal Execution",
    ],
    salary: { entry: 110, mid: 220, senior: 450 },
    growth: 76,
    demand: "High",
    outlook: "High compensation tier with competitive entry tied directly to global deal volume.",
    traits: ["Analytical", "Strategic", "Leader"],
    interests: ["Finance", "Business", "Leadership"],
    preferredWorkStyles: ["Office", "Hybrid"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["High Income", "Leadership", "Stability"],
    analyticalLevel: 0.98,
    creativityLevel: 0.45,
    communicationLevel: 0.9,
    leadershipLevel: 0.88,
    problemSolvingLevel: 0.92,
    technicalDepth: 0.82,
    collaborationLevel: 0.84,
    independenceLevel: 0.7,
    adaptabilityLevel: 0.78,
    entrepreneurshipLevel: 0.65,
    stabilityScore: 0.82,
    remoteFriendliness: 0.4,
    workLifeBalance: 0.32,
    impactScore: 0.76,
    incomeOrientation: 1.0,
    entryDifficulty: 0.94,
    learningDifficulty: 0.86,
  },

  // =========================================================================
  // Healthcare (3 Careers)
  // =========================================================================
  {
    id: "doctor",
    name: "Doctor",
    category: "Healthcare",
    description:
      "Diagnose pathologies, administer treatments, and preserve human life through evidence-based medicine.",
    skills: [
      "Clinical Diagnostics & Reasoning",
      "Human Anatomy & Pathophysiology",
      "Patient Bedside Communication",
      "Pharmacology & Therapeutics",
      "Medical Ethics & Protocol",
    ],
    salary: { entry: 70, mid: 180, senior: 320 },
    growth: 80,
    demand: "Very High",
    outlook:
      "Demographic aging and global healthcare expansion create absolute long-term employment security.",
    traits: ["Empathetic", "Analytical", "Problem Solver"],
    interests: ["Healthcare", "Research"],
    preferredWorkStyles: ["Office", "Field Work"],
    educationRequirements: {
      minLevel: "Postgraduate",
      typicalLevels: ["Postgraduate"],
      strictness: "strict",
    },
    goals: ["Impact", "Stability", "High Income"],
    analyticalLevel: 0.96,
    creativityLevel: 0.52,
    communicationLevel: 0.92,
    leadershipLevel: 0.76,
    problemSolvingLevel: 0.96,
    technicalDepth: 0.96,
    collaborationLevel: 0.86,
    independenceLevel: 0.72,
    adaptabilityLevel: 0.82,
    entrepreneurshipLevel: 0.42,
    stabilityScore: 0.96,
    remoteFriendliness: 0.16,
    workLifeBalance: 0.46,
    impactScore: 1.0,
    incomeOrientation: 0.92,
    entryDifficulty: 0.98,
    learningDifficulty: 0.98,
  },
  {
    id: "healthcare-administrator",
    name: "Healthcare Administrator",
    category: "Healthcare",
    description:
      "Manage healthcare facilities, hospital budgets, clinical operations, and health regulatory compliance.",
    skills: [
      "Healthcare Operations & Hospital Systems",
      "Health Policy & Regulatory Compliance",
      "Medical Billing & Healthcare Finance",
      "Clinical Staff Leadership",
      "Health Informatics & EHR Workflows",
    ],
    salary: { entry: 60, mid: 105, senior: 175 },
    growth: 88,
    demand: "Very High",
    outlook:
      "Regulatory complexity and hospital network consolidation increase administrative demand.",
    traits: ["Organized", "Leader", "Strategic"],
    interests: ["Healthcare", "Business", "Leadership"],
    preferredWorkStyles: ["Office", "Hybrid"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["Stability", "Impact", "Leadership", "High Income"],
    analyticalLevel: 0.82,
    creativityLevel: 0.5,
    communicationLevel: 0.92,
    leadershipLevel: 0.9,
    problemSolvingLevel: 0.84,
    technicalDepth: 0.62,
    collaborationLevel: 0.92,
    independenceLevel: 0.68,
    adaptabilityLevel: 0.78,
    entrepreneurshipLevel: 0.55,
    stabilityScore: 0.92,
    remoteFriendliness: 0.45,
    workLifeBalance: 0.68,
    impactScore: 0.88,
    incomeOrientation: 0.8,
    entryDifficulty: 0.7,
    learningDifficulty: 0.72,
  },
  {
    id: "clinical-psychologist",
    name: "Clinical Psychologist",
    category: "Healthcare",
    description:
      "Conduct psychological evaluations and evidence-based psychotherapy for mental health conditions.",
    skills: [
      "Psychological Assessment & Diagnosis",
      "Psychotherapeutic Modalities (CBT/DBT)",
      "Empathic Active Listening & Rapport",
      "Clinical Ethics & Confidentiality",
      "Behavioral Science Research Literacy",
    ],
    salary: { entry: 65, mid: 105, senior: 165 },
    growth: 84,
    demand: "High",
    outlook:
      "Rising mental health awareness and telehealth integration support robust clinical careers.",
    traits: ["Empathetic", "Communicator", "Analytical"],
    interests: ["Healthcare", "Research", "Education"],
    preferredWorkStyles: ["Office", "Hybrid", "Remote"],
    educationRequirements: {
      minLevel: "Postgraduate",
      typicalLevels: ["Postgraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["Impact", "Work-Life Balance", "Stability", "Freedom"],
    analyticalLevel: 0.88,
    creativityLevel: 0.65,
    communicationLevel: 0.98,
    leadershipLevel: 0.62,
    problemSolvingLevel: 0.9,
    technicalDepth: 0.8,
    collaborationLevel: 0.74,
    independenceLevel: 0.88,
    adaptabilityLevel: 0.82,
    entrepreneurshipLevel: 0.5,
    stabilityScore: 0.88,
    remoteFriendliness: 0.75,
    workLifeBalance: 0.78,
    impactScore: 0.95,
    incomeOrientation: 0.72,
    entryDifficulty: 0.9,
    learningDifficulty: 0.88,
  },

  // =========================================================================
  // Research (1 Career)
  // =========================================================================
  {
    id: "research-scientist",
    name: "Research Scientist",
    category: "Research",
    description:
      "Direct experimental and theoretical scientific inquiries pushing boundaries in specialized domains.",
    skills: [
      "Scientific Research Methodology",
      "Advanced Experimental Statistics",
      "Academic Writing & Peer Review",
      "Quantitative / Computational Modeling",
      "Hypothesis Formulation & Testing",
    ],
    salary: { entry: 70, mid: 120, senior: 195 },
    growth: 78,
    demand: "High",
    outlook: "Vital to biotechnology, quantum, materials science, and pharmaceutical pipelines.",
    traits: ["Analytical", "Independent", "Innovative"],
    interests: ["Research", "Healthcare", "Technology"],
    preferredWorkStyles: ["Hybrid", "Office", "Field Work"],
    educationRequirements: {
      minLevel: "Postgraduate",
      typicalLevels: ["Postgraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["Impact", "Innovation", "Stability"],
    analyticalLevel: 0.98,
    creativityLevel: 0.76,
    communicationLevel: 0.76,
    leadershipLevel: 0.56,
    problemSolvingLevel: 0.96,
    technicalDepth: 0.92,
    collaborationLevel: 0.68,
    independenceLevel: 0.92,
    adaptabilityLevel: 0.76,
    entrepreneurshipLevel: 0.42,
    stabilityScore: 0.82,
    remoteFriendliness: 0.52,
    workLifeBalance: 0.72,
    impactScore: 0.96,
    incomeOrientation: 0.72,
    entryDifficulty: 0.92,
    learningDifficulty: 0.94,
  },

  // =========================================================================
  // Media (2 Careers)
  // =========================================================================
  {
    id: "content-strategist",
    name: "Content Strategist",
    category: "Media",
    description:
      "Formulate omnichannel editorial narratives, content distribution architectures, and brand publications.",
    skills: [
      "Editorial Writing & Storytelling",
      "SEO & Content Performance Analytics",
      "Content Architecture & Taxonomy",
      "Audience Segmentation & Research",
      "Brand Voice & Style Guidelines",
    ],
    salary: { entry: 50, mid: 85, senior: 135 },
    growth: 70,
    demand: "High",
    outlook:
      "Clear editorial positioning cuts through synthetic noise in media and corporate communications.",
    traits: ["Creative", "Communicator", "Strategic"],
    interests: ["Writing", "Marketing", "Media"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible"],
    educationRequirements: {
      minLevel: "Self-Taught",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "flexible",
    },
    goals: ["Creativity", "Freedom", "Work-Life Balance"],
    analyticalLevel: 0.62,
    creativityLevel: 0.92,
    communicationLevel: 0.96,
    leadershipLevel: 0.62,
    problemSolvingLevel: 0.68,
    technicalDepth: 0.48,
    collaborationLevel: 0.76,
    independenceLevel: 0.86,
    adaptabilityLevel: 0.76,
    entrepreneurshipLevel: 0.62,
    stabilityScore: 0.66,
    remoteFriendliness: 0.94,
    workLifeBalance: 0.82,
    impactScore: 0.66,
    incomeOrientation: 0.56,
    entryDifficulty: 0.46,
    learningDifficulty: 0.52,
  },
  {
    id: "technical-writer",
    name: "Technical Writer",
    category: "Media",
    description:
      "Translate complex engineering architectures, SDKs, and protocols into developer guides and system documentation.",
    skills: [
      "Technical Documentation & API Specs",
      "Developer Communication & Editing",
      "Information Architecture & Docs-as-Code",
      "Markdown / Git / Static Site Generators",
      "User Guide & Tutorial Design",
    ],
    salary: { entry: 55, mid: 92, senior: 145 },
    growth: 76,
    demand: "High",
    outlook:
      "Developer-led tooling and open-source ecosystems require authoritative documentation.",
    traits: ["Communicator", "Organized", "Analytical"],
    interests: ["Writing", "Technology", "Education"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Self-Taught"],
      strictness: "preferred",
    },
    goals: ["Work-Life Balance", "Freedom", "Stability"],
    analyticalLevel: 0.78,
    creativityLevel: 0.68,
    communicationLevel: 0.94,
    leadershipLevel: 0.5,
    problemSolvingLevel: 0.78,
    technicalDepth: 0.72,
    collaborationLevel: 0.78,
    independenceLevel: 0.88,
    adaptabilityLevel: 0.74,
    entrepreneurshipLevel: 0.45,
    stabilityScore: 0.8,
    remoteFriendliness: 0.96,
    workLifeBalance: 0.85,
    impactScore: 0.72,
    incomeOrientation: 0.68,
    entryDifficulty: 0.54,
    learningDifficulty: 0.62,
  },

  // =========================================================================
  // Law (2 Careers)
  // =========================================================================
  {
    id: "lawyer",
    name: "Lawyer",
    category: "Law",
    description:
      "Provide counsel on statutory rights, draft binding contracts, and represent parties in litigation.",
    skills: [
      "Legal Research & Precedent Analysis",
      "Legal Drafting & Brief Writing",
      "Oral Argumentation & Advocacy",
      "Statutory Interpretation",
      "Dispute Negotiation & Resolution",
    ],
    salary: { entry: 70, mid: 140, senior: 260 },
    growth: 65,
    demand: "High",
    outlook:
      "Regulatory proliferation, AI governance, and international trade spur continuous legal specialization.",
    traits: ["Analytical", "Communicator", "Strategic"],
    interests: ["Law", "Leadership"],
    preferredWorkStyles: ["Office", "Hybrid"],
    educationRequirements: {
      minLevel: "Postgraduate",
      typicalLevels: ["Postgraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["High Income", "Leadership", "Stability", "Impact"],
    analyticalLevel: 0.96,
    creativityLevel: 0.62,
    communicationLevel: 0.98,
    leadershipLevel: 0.86,
    problemSolvingLevel: 0.92,
    technicalDepth: 0.72,
    collaborationLevel: 0.76,
    independenceLevel: 0.82,
    adaptabilityLevel: 0.72,
    entrepreneurshipLevel: 0.62,
    stabilityScore: 0.86,
    remoteFriendliness: 0.56,
    workLifeBalance: 0.52,
    impactScore: 0.86,
    incomeOrientation: 0.92,
    entryDifficulty: 0.92,
    learningDifficulty: 0.9,
  },
  {
    id: "compliance-ip-specialist",
    name: "Compliance & IP Specialist",
    category: "Law",
    description:
      "Govern corporate regulatory adherence, manage patent and trademark portfolios, and assess privacy risks.",
    skills: [
      "Intellectual Property Law & Patents",
      "Corporate Compliance & Risk Governance",
      "Contract Review & Auditing",
      "Data Privacy Regulations (GDPR/CCPA)",
      "Regulatory Reporting & Due Diligence",
    ],
    salary: { entry: 65, mid: 115, senior: 175 },
    growth: 80,
    demand: "High",
    outlook:
      "Stricter data privacy laws, cybersecurity compliance, and IP protection fuel corporate demand.",
    traits: ["Organized", "Analytical", "Strategic"],
    interests: ["Law", "Business", "Technology"],
    preferredWorkStyles: ["Hybrid", "Remote", "Office"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["Stability", "High Income", "Work-Life Balance"],
    analyticalLevel: 0.9,
    creativityLevel: 0.48,
    communicationLevel: 0.85,
    leadershipLevel: 0.68,
    problemSolvingLevel: 0.84,
    technicalDepth: 0.68,
    collaborationLevel: 0.78,
    independenceLevel: 0.8,
    adaptabilityLevel: 0.75,
    entrepreneurshipLevel: 0.48,
    stabilityScore: 0.9,
    remoteFriendliness: 0.8,
    workLifeBalance: 0.75,
    impactScore: 0.75,
    incomeOrientation: 0.8,
    entryDifficulty: 0.72,
    learningDifficulty: 0.74,
  },

  // =========================================================================
  // Education (2 Careers)
  // =========================================================================
  {
    id: "educator",
    name: "Educator",
    category: "Education",
    description:
      "Inspire intellectual development and teach foundational knowledge through engaging pedagogical instruction.",
    skills: [
      "Pedagogy & Learning Science",
      "Curriculum Design & Sequencing",
      "Classroom Engagement & Delivery",
      "Formative Assessment & Feedback",
      "Educational Technology Integration",
    ],
    salary: { entry: 40, mid: 65, senior: 105 },
    growth: 60,
    demand: "High",
    outlook:
      "Universal social necessity with expanding roles in blended, flipped, and personalized learning.",
    traits: ["Communicator", "Empathetic", "Organized"],
    interests: ["Education", "Research"],
    preferredWorkStyles: ["Office", "Hybrid"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["Impact", "Stability", "Work-Life Balance"],
    analyticalLevel: 0.66,
    creativityLevel: 0.76,
    communicationLevel: 0.98,
    leadershipLevel: 0.76,
    problemSolvingLevel: 0.76,
    technicalDepth: 0.52,
    collaborationLevel: 0.86,
    independenceLevel: 0.66,
    adaptabilityLevel: 0.76,
    entrepreneurshipLevel: 0.36,
    stabilityScore: 0.92,
    remoteFriendliness: 0.46,
    workLifeBalance: 0.86,
    impactScore: 0.96,
    incomeOrientation: 0.42,
    entryDifficulty: 0.62,
    learningDifficulty: 0.66,
  },
  {
    id: "instructional-designer",
    name: "Instructional Designer",
    category: "Education",
    description:
      "Develop interactive learning experiences, multimedia courseware, and organizational upskilling frameworks.",
    skills: [
      "Adult Learning Theories & ADDIE Model",
      "eLearning Authoring Tools (Articulate)",
      "Instructional Video & Media Production",
      "Learning Outcomes & Competency Rubrics",
      "LMS Administration & Analytics",
    ],
    salary: { entry: 55, mid: 88, senior: 135 },
    growth: 78,
    demand: "High",
    outlook:
      "Corporate remote upskilling and university digital programs drive sustained instructional designer hiring.",
    traits: ["Creative", "Organized", "Communicator"],
    interests: ["Education", "Design", "Technology"],
    preferredWorkStyles: ["Remote", "Hybrid", "Flexible"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "preferred",
    },
    goals: ["Work-Life Balance", "Creativity", "Impact", "Freedom"],
    analyticalLevel: 0.74,
    creativityLevel: 0.86,
    communicationLevel: 0.88,
    leadershipLevel: 0.58,
    problemSolvingLevel: 0.8,
    technicalDepth: 0.65,
    collaborationLevel: 0.82,
    independenceLevel: 0.84,
    adaptabilityLevel: 0.8,
    entrepreneurshipLevel: 0.48,
    stabilityScore: 0.82,
    remoteFriendliness: 0.92,
    workLifeBalance: 0.84,
    impactScore: 0.8,
    incomeOrientation: 0.65,
    entryDifficulty: 0.58,
    learningDifficulty: 0.65,
  },

  // =========================================================================
  // Sustainability (2 Careers)
  // =========================================================================
  {
    id: "sustainability-consultant",
    name: "Sustainability Consultant (ESG)",
    category: "Sustainability",
    description:
      "Guide corporations in carbon footprint reduction, environmental compliance, and ESG stakeholder disclosures.",
    skills: [
      "ESG Reporting Standards (GRI/SASB)",
      "Carbon Accounting & Scope 1/2/3 Auditing",
      "Life Cycle Assessment (LCA) Methodology",
      "Corporate Sustainability Roadmapping",
      "Stakeholder Environmental Engagement",
    ],
    salary: { entry: 60, mid: 105, senior: 170 },
    growth: 92,
    demand: "Very High",
    outlook:
      "Net-zero regulatory commitments and green capital allocation make ESG advisory a high-growth sector.",
    traits: ["Strategic", "Analytical", "Communicator"],
    interests: ["Research", "Business", "Leadership"],
    preferredWorkStyles: ["Hybrid", "Remote", "Office", "Field Work"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "preferred",
    },
    goals: ["Impact", "Innovation", "High Income", "Stability"],
    analyticalLevel: 0.88,
    creativityLevel: 0.68,
    communicationLevel: 0.92,
    leadershipLevel: 0.78,
    problemSolvingLevel: 0.86,
    technicalDepth: 0.74,
    collaborationLevel: 0.85,
    independenceLevel: 0.78,
    adaptabilityLevel: 0.84,
    entrepreneurshipLevel: 0.64,
    stabilityScore: 0.8,
    remoteFriendliness: 0.8,
    workLifeBalance: 0.72,
    impactScore: 0.94,
    incomeOrientation: 0.78,
    entryDifficulty: 0.68,
    learningDifficulty: 0.74,
  },
  {
    id: "environmental-scientist",
    name: "Environmental Scientist",
    category: "Sustainability",
    description:
      "Conduct ecological fieldwork, analyze water/soil contaminants, and model climate resilience impacts.",
    skills: [
      "Environmental Sampling & Field Research",
      "GIS Spatial Analysis & Mapping",
      "Environmental Toxicology & Ecology",
      "Statistical Modeling of Climate Data",
      "Environmental Impact Assessment (EIA)",
    ],
    salary: { entry: 55, mid: 90, senior: 145 },
    growth: 82,
    demand: "High",
    outlook:
      "Ecological remediation, conservation policy, and environmental infrastructure mandate specialized field scientists.",
    traits: ["Analytical", "Problem Solver", "Independent"],
    interests: ["Research", "Healthcare"],
    preferredWorkStyles: ["Field Work", "Office", "Hybrid"],
    educationRequirements: {
      minLevel: "Undergraduate",
      typicalLevels: ["Undergraduate", "Graduate"],
      strictness: "strict",
    },
    goals: ["Impact", "Stability", "Freedom"],
    analyticalLevel: 0.92,
    creativityLevel: 0.58,
    communicationLevel: 0.76,
    leadershipLevel: 0.58,
    problemSolvingLevel: 0.9,
    technicalDepth: 0.86,
    collaborationLevel: 0.74,
    independenceLevel: 0.88,
    adaptabilityLevel: 0.78,
    entrepreneurshipLevel: 0.42,
    stabilityScore: 0.86,
    remoteFriendliness: 0.38,
    workLifeBalance: 0.76,
    impactScore: 0.96,
    incomeOrientation: 0.66,
    entryDifficulty: 0.72,
    learningDifficulty: 0.78,
  },
];

export const CATEGORIES = Array.from(new Set(CAREERS.map((c) => c.category)));

// -------------------------------------------------------------------------
// 5. MATHEMATICAL SIMILARITY HELPERS
// -------------------------------------------------------------------------

/**
 * Harmonic Precision-Recall Similarity (F-score composite)
 * Balances coverage of career requirements with precision against arbitrary selections.
 */
function computeSetFit(userItems: string[], targetItems: string[]): number {
  if (!targetItems || targetItems.length === 0) return 100;
  if (!userItems || userItems.length === 0) return 0;

  const overlap = targetItems.filter((item) => userItems.includes(item)).length;
  if (overlap === 0) return 0;

  const recall = overlap / targetItems.length;
  const precision = overlap / userItems.length;

  // 70% recall (essential coverage) + 30% precision (focus)
  const score = (0.7 * recall + 0.3 * precision) * 100;
  return Math.min(100, Math.max(0, score));
}

// -------------------------------------------------------------------------
// 6. INDEPENDENT DIMENSION SCORERS
// -------------------------------------------------------------------------

export function scoreInterests(profile: Profile, career: Career): number {
  if (!profile.interests || profile.interests.length === 0) return 50;
  return computeSetFit(profile.interests, career.interests);
}

export function scoreTraits(profile: Profile, career: Career): number {
  if (!profile.traits || profile.traits.length === 0) return 50;
  return computeSetFit(profile.traits, career.traits);
}

export function scoreSkills(
  profile: Profile,
  career: Career,
): { score: number; gaps: string[]; matches: string[] } {
  const gaps: string[] = [];
  const matches: string[] = [];

  // Infer user competencies from stream, education, traits, and interests
  const userSignals = new Set(
    [
      ...(profile.interests || []),
      ...(profile.traits || []),
      profile.stream,
      profile.education,
    ].filter(Boolean),
  );

  for (const skill of career.skills) {
    let hasSignal = false;
    const sLower = skill.toLowerCase();

    // Direct and semantic signal attribution
    if (sLower.includes("analytic") || sLower.includes("statistic") || sLower.includes("sql")) {
      if (
        userSignals.has("Analytical") ||
        userSignals.has("Technology") ||
        userSignals.has("Research") ||
        userSignals.has("Engineering") ||
        userSignals.has("Finance")
      ) {
        hasSignal = true;
      }
    } else if (
      sLower.includes("design") ||
      sLower.includes("visual") ||
      sLower.includes("figma") ||
      sLower.includes("typography") ||
      sLower.includes("identity")
    ) {
      if (userSignals.has("Creative") || userSignals.has("Design") || userSignals.has("Arts")) {
        hasSignal = true;
      }
    } else if (
      sLower.includes("communicat") ||
      sLower.includes("writing") ||
      sLower.includes("story") ||
      sLower.includes("editorial") ||
      sLower.includes("pedagogy")
    ) {
      if (
        userSignals.has("Communicator") ||
        userSignals.has("Writing") ||
        userSignals.has("Media") ||
        userSignals.has("Education") ||
        userSignals.has("Arts")
      ) {
        hasSignal = true;
      }
    } else if (
      sLower.includes("lead") ||
      sLower.includes("strateg") ||
      sLower.includes("vision") ||
      sLower.includes("roadmapping")
    ) {
      if (
        userSignals.has("Leader") ||
        userSignals.has("Strategic") ||
        userSignals.has("Leadership") ||
        userSignals.has("Business") ||
        userSignals.has("Commerce")
      ) {
        hasSignal = true;
      }
    } else if (
      sLower.includes("system") ||
      sLower.includes("code") ||
      sLower.includes("typescript") ||
      sLower.includes("git") ||
      sLower.includes("test")
    ) {
      if (
        userSignals.has("Technology") ||
        userSignals.has("Engineering") ||
        userSignals.has("Problem Solver")
      ) {
        hasSignal = true;
      }
    } else if (
      sLower.includes("empath") ||
      sLower.includes("clinical") ||
      sLower.includes("anatomy")
    ) {
      if (
        userSignals.has("Empathetic") ||
        userSignals.has("Healthcare") ||
        userSignals.has("Medical")
      ) {
        hasSignal = true;
      }
    } else if (
      sLower.includes("legal") ||
      sLower.includes("negotiat") ||
      sLower.includes("argument")
    ) {
      if (
        userSignals.has("Law") ||
        userSignals.has("Strategic") ||
        userSignals.has("Communicator")
      ) {
        hasSignal = true;
      }
    } else if (
      sLower.includes("sales") ||
      sLower.includes("resilience") ||
      sLower.includes("operat")
    ) {
      if (
        userSignals.has("Entrepreneurship") ||
        userSignals.has("Business") ||
        userSignals.has("Independent")
      ) {
        hasSignal = true;
      }
    } else if (userSignals.has("Problem Solver") || userSignals.has("Analytical")) {
      hasSignal = true;
    }

    if (hasSignal) {
      matches.push(skill);
    } else {
      gaps.push(skill);
    }
  }

  // Baseline skill fit: skills matched vs total career skills
  // Learnable skills are NOT catastrophic: baseline of 40 for transferable cognitive abilities
  const matchRatio = matches.length / Math.max(1, career.skills.length);
  const score = Math.round(40 + matchRatio * 60);

  return { score, gaps, matches };
}

export function scoreGoals(
  profile: Profile,
  career: Career,
): { score: number; conflicts: string[]; positiveGoals: string[] } {
  if (!profile.goals || profile.goals.length === 0) {
    return { score: 50, conflicts: [], positiveGoals: [] };
  }

  const conflicts: string[] = [];
  const positiveGoals: string[] = [];
  let totalGoalScore = 0;

  for (const goal of profile.goals) {
    let fit = 0.5; // neutral

    switch (goal) {
      case "High Income":
        fit = career.incomeOrientation;
        if (career.salary.senior >= 200) {
          const formattedSenior =
            profile.location === "India"
              ? `₹${Math.round(career.salary.senior * 0.18 * 10) / 10}+ LPA`
              : profile.location === "United Kingdom"
                ? `£${Math.round(career.salary.senior * 0.8)}k`
                : profile.location === "European Union"
                  ? `€${Math.round(career.salary.senior * 0.88)}k`
                  : `$${career.salary.senior}k`;
          positiveGoals.push(`High income potential (${formattedSenior} senior compensation)`);
        }
        break;
      case "Creativity":
        fit = career.creativityLevel;
        if (career.creativityLevel >= 0.8) {
          positiveGoals.push("High creative expression and problem design");
        }
        break;
      case "Impact":
        fit = career.impactScore;
        if (career.impactScore >= 0.85) {
          positiveGoals.push("Direct societal impact and human influence");
        }
        break;
      case "Stability":
        fit = career.stabilityScore;
        if (career.stabilityScore < 0.5) {
          conflicts.push(`High volatility role with lower inherent stability (${career.name})`);
        } else if (career.stabilityScore >= 0.85) {
          positiveGoals.push("High institutional stability and employment resilience");
        }
        break;
      case "Leadership":
        fit = career.leadershipLevel;
        if (career.leadershipLevel >= 0.8) {
          positiveGoals.push("Substantial leadership and decision-making scope");
        }
        break;
      case "Freedom":
        fit = (career.independenceLevel + career.remoteFriendliness) / 2;
        if (career.independenceLevel >= 0.85) {
          positiveGoals.push("High autonomy and independent execution");
        }
        break;
      case "Innovation":
        fit =
          (career.adaptabilityLevel + career.entrepreneurshipLevel + career.creativityLevel) / 3;
        if (fit >= 0.75) {
          positiveGoals.push("Rapidly evolving domain at the forefront of innovation");
        }
        break;
      case "Work-Life Balance":
        fit = career.workLifeBalance;
        if (career.workLifeBalance <= 0.5) {
          conflicts.push(
            `Demanding schedule may challenge desired work-life balance (${career.name})`,
          );
        } else if (career.workLifeBalance >= 0.75) {
          positiveGoals.push("Predictable workload supportive of work-life balance");
        }
        break;
      default:
        fit = 0.6;
    }

    totalGoalScore += fit;
  }

  const score = Math.round((totalGoalScore / profile.goals.length) * 100);
  return { score: Math.min(100, Math.max(0, score)), conflicts, positiveGoals };
}

export function scoreWorkPreference(
  profile: Profile,
  career: Career,
): { score: number; conflicts: string[]; positiveWorkStyle: string[] } {
  if (!profile.workPref) {
    return { score: 50, conflicts: [], positiveWorkStyle: [] };
  }

  const conflicts: string[] = [];
  const positiveWorkStyle: string[] = [];
  const pref = profile.workPref;

  let score = 50;

  if (career.preferredWorkStyles.includes(pref)) {
    score = 90;
    positiveWorkStyle.push(`Direct alignment with your preferred '${pref}' work style`);
  } else {
    // Check partial compatibility
    if (pref === "Remote") {
      score = Math.round(career.remoteFriendliness * 100);
      if (career.remoteFriendliness < 0.4) {
        conflicts.push(
          `Role requires predominantly in-person presence (remote compatibility: ${score}%)`,
        );
      }
    } else if (pref === "Hybrid") {
      score = career.remoteFriendliness > 0.3 ? 80 : 40;
    } else if (pref === "Office") {
      score = career.preferredWorkStyles.includes("Office") ? 85 : 55;
    } else if (pref === "Field Work") {
      score = career.preferredWorkStyles.includes("Field Work") ? 90 : 45;
    } else if (pref === "Flexible") {
      score = Math.round(career.independenceLevel * 100);
    }
  }

  return { score: Math.min(100, Math.max(0, score)), conflicts, positiveWorkStyle };
}

export function scoreStream(profile: Profile, career: Career): number {
  if (!profile.stream) return 50;
  const streamMap = STREAM_CATEGORY_AFFINITY[profile.stream] || STREAM_CATEGORY_AFFINITY.Other;
  const affinity = streamMap[career.category] ?? 0.4;
  return Math.round(affinity * 100);
}

export function scoreEducation(
  profile: Profile,
  career: Career,
): { score: number; alignment: string } {
  if (!profile.education) {
    return { score: 60, alignment: "Education requirements not evaluated (unspecified level)" };
  }

  const userRank = EDUCATION_RANKS[profile.education] || 2;
  const minRank = EDUCATION_RANKS[career.educationRequirements.minLevel] || 2;
  const strictness = career.educationRequirements.strictness;

  if (userRank >= minRank) {
    return {
      score: 95,
      alignment: `Your ${profile.education} background meets or exceeds typical requirements (${career.educationRequirements.minLevel})`,
    };
  }

  // Under-credentialed
  const rankDiff = minRank - userRank;
  if (strictness === "flexible") {
    // e.g. Software Engineer or UX Designer accepts Self-Taught / High School with portfolio
    return {
      score: Math.max(65, 85 - rankDiff * 10),
      alignment: `Accessible via self-directed learning, projects, and portfolio demonstrations`,
    };
  } else if (strictness === "preferred") {
    return {
      score: Math.max(45, 75 - rankDiff * 15),
      alignment: `Formal degree preferred; competitive entry requires supplemental credentials`,
    };
  } else {
    // strict (e.g. Doctor, Lawyer)
    return {
      score: Math.max(25, 60 - rankDiff * 20),
      alignment: `Requires specialized postgraduate/accredited professional certification`,
    };
  }
}

export function scoreCharacteristics(profile: Profile, career: Career): number {
  const traits = new Set(profile.traits || []);
  let scoreSum = 0;
  let factorCount = 0;

  if (traits.has("Analytical")) {
    scoreSum += career.analyticalLevel;
    factorCount++;
  }
  if (traits.has("Creative")) {
    scoreSum += career.creativityLevel;
    factorCount++;
  }
  if (traits.has("Communicator")) {
    scoreSum += career.communicationLevel;
    factorCount++;
  }
  if (traits.has("Leader")) {
    scoreSum += career.leadershipLevel;
    factorCount++;
  }
  if (traits.has("Problem Solver")) {
    scoreSum += career.problemSolvingLevel;
    factorCount++;
  }
  if (traits.has("Innovative")) {
    scoreSum += career.adaptabilityLevel;
    factorCount++;
  }
  if (traits.has("Independent")) {
    scoreSum += career.independenceLevel;
    factorCount++;
  }
  if (traits.has("Organized")) {
    scoreSum += career.stabilityScore;
    factorCount++;
  }
  if (traits.has("Empathetic")) {
    scoreSum += career.collaborationLevel;
    factorCount++;
  }
  if (traits.has("Strategic")) {
    scoreSum += (career.analyticalLevel + career.leadershipLevel) / 2;
    factorCount++;
  }

  if (factorCount === 0) return 50;
  return Math.round((scoreSum / factorCount) * 100);
}

// -------------------------------------------------------------------------
// 7. CONTRADICTION & COHERENCE DETECTOR
// -------------------------------------------------------------------------
export function detectContradictions(profile: Profile): string[] {
  const contradictions: string[] = [];
  const goals = new Set(profile.goals || []);
  const traits = new Set(profile.traits || []);
  const interests = new Set(profile.interests || []);

  // 1. Stability vs Entrepreneurship
  if (
    goals.has("Stability") &&
    (goals.has("Freedom") || interests.has("Entrepreneurship")) &&
    traits.has("Innovative")
  ) {
    if (goals.has("Stability") && interests.has("Entrepreneurship")) {
      contradictions.push(
        "High priority on Stability coexists with venture interest in Entrepreneurship.",
      );
    }
  }

  // 2. Ultra High Income vs Low Workload/Pure Work-Life Balance without technical/commercial track
  if (
    goals.has("High Income") &&
    goals.has("Work-Life Balance") &&
    (profile.stream === "Arts" || profile.stream === "Education")
  ) {
    contradictions.push(
      "Maximizing income while prioritizing strict work-life balance in early career paths.",
    );
  }

  // 3. Strict Independent trait vs heavy people/collaboration work preferences
  if (
    traits.has("Independent") &&
    traits.has("Empathetic") &&
    profile.workPref === "Field Work" &&
    !traits.has("Leader")
  ) {
    // Subtle tension noted for calibration
  }

  return contradictions;
}

// -------------------------------------------------------------------------
// 8. MULTIDIMENSIONAL CAREER MATCH EVALUATOR
// -------------------------------------------------------------------------
export function evaluateCareerMatch(profile: Profile, career: Career): CareerMatchResult {
  const contradictions = detectContradictions(profile);

  // 1. Calculate each dimension score
  const interestFit = scoreInterests(profile, career);
  const traitFit = scoreTraits(profile, career);
  const { score: skillFit, gaps: skillGaps, matches: skillMatches } = scoreSkills(profile, career);
  const { score: goalFit, conflicts: goalConflicts, positiveGoals } = scoreGoals(profile, career);
  const {
    score: workPrefFit,
    conflicts: workConflicts,
    positiveWorkStyle,
  } = scoreWorkPreference(profile, career);
  const streamFit = scoreStream(profile, career);
  const { score: eduFit, alignment: educationAlignment } = scoreEducation(profile, career);
  const charFit = scoreCharacteristics(profile, career);

  const dimensionScores: DimensionScores = {
    interestFit,
    traitFit,
    skillFit,
    goalFit,
    workPreferenceFit: workPrefFit,
    streamFit,
    educationFit: eduFit,
    careerCharacteristicFit: charFit,
  };

  // 2. Dynamic Weight Redistribution for Missing Data
  const rawWeights: Record<keyof DimensionScores, number> = {
    interestFit: profile.interests?.length > 0 ? SCORING_WEIGHTS.interests : 0,
    traitFit: profile.traits?.length > 0 ? SCORING_WEIGHTS.traits : 0,
    skillFit: SCORING_WEIGHTS.skills,
    goalFit: profile.goals?.length > 0 ? SCORING_WEIGHTS.goals : 0,
    workPreferenceFit: profile.workPref ? SCORING_WEIGHTS.workPreferences : 0,
    streamFit: profile.stream ? SCORING_WEIGHTS.education / 2 : 0,
    educationFit: profile.education ? SCORING_WEIGHTS.education / 2 : 0,
    careerCharacteristicFit: profile.traits?.length > 0 ? SCORING_WEIGHTS.careerCharacteristics : 0,
  };

  const totalActiveWeight = Object.values(rawWeights).reduce((sum, w) => sum + w, 0);

  const activeWeights = {} as Record<keyof DimensionScores, number>;
  let weightedCareerFit = 0;

  if (totalActiveWeight > 0) {
    for (const key of Object.keys(dimensionScores) as (keyof DimensionScores)[]) {
      const normalizedWeight = rawWeights[key] / totalActiveWeight;
      activeWeights[key] = normalizedWeight;
      weightedCareerFit += dimensionScores[key] * normalizedWeight;
    }
  } else {
    // Blank profile baseline
    weightedCareerFit = 50;
  }

  // Clamped strictly to [0, 100] naturally
  const careerFit = Math.min(100, Math.max(0, Math.round(weightedCareerFit)));

  // 3. True Career Readiness & Skill Gap Analysis (Separated from intrinsic career fit)
  const readinessResult = evaluateCareerReadiness(profile, career);
  const readiness = readinessResult.readinessScore;
  const prioritizedSkillGaps = readinessResult.skillGaps.map((g) => g.skill.name);
  const criticalGaps = readinessResult.criticalGaps.map((g) => g.skill.name);
  const strengthsList = readinessResult.strengths;
  const evaluatedSkillGaps = readinessResult.skillGaps;

  // 4. Confidence Score Calculation
  let confidenceScore = 0.2; // calibrated base (requires behavioral signals for Medium/High)

  // Completeness signals
  if (profile.name) confidenceScore += 0.05;
  if (profile.stream) confidenceScore += 0.1;
  if (profile.education) confidenceScore += 0.1;
  if (profile.workPref) confidenceScore += 0.1;
  if (profile.interests?.length >= 2) confidenceScore += 0.15;
  if (profile.traits?.length >= 2) confidenceScore += 0.15;
  if (profile.goals?.length >= 1) confidenceScore += 0.1;

  // Penalize contradictions
  if (contradictions.length > 0) {
    confidenceScore -= 0.25 * contradictions.length;
    // Direct contradictory signals prevent high confidence
    confidenceScore = Math.min(0.7, confidenceScore);
  }

  confidenceScore = Math.min(1.0, Math.max(0.1, Math.round(confidenceScore * 100) / 100));

  let confidence: "High" | "Medium" | "Low" = "Low";
  if (confidenceScore >= 0.75) confidence = "High";
  else if (confidenceScore >= 0.5) confidence = "Medium";

  // 5. Positive and Negative Signal Extraction
  const positiveSignals: string[] = [];
  if (streamFit >= 75 && profile.stream) {
    positiveSignals.push(
      `${profile.stream} academic background offers high domain transfer to ${career.category}`,
    );
  }
  if (traitFit >= 75) {
    positiveSignals.push(
      `Behavioral strengths strongly match key traits needed for ${career.name}`,
    );
  }
  if (interestFit >= 75) {
    positiveSignals.push(
      `Curiosity and stated interests directly overlap with core ${career.name} work`,
    );
  }
  positiveSignals.push(...positiveGoals);
  positiveSignals.push(...positiveWorkStyle);

  const preferenceConflicts = [...goalConflicts, ...workConflicts];

  // Strongest and weakest factors for explainability
  const sortedFactors = (Object.keys(dimensionScores) as (keyof DimensionScores)[])
    .filter((k) => rawWeights[k] > 0)
    .map((k) => ({ dimension: k, score: dimensionScores[k] }))
    .sort((a, b) => b.score - a.score);

  const factorLabels: Record<keyof DimensionScores, string> = {
    interestFit: "Interest Alignment",
    traitFit: "Personality Compatibility",
    skillFit: "Baseline Skills Overlap",
    goalFit: "Career Goals Match",
    workPreferenceFit: "Work Environment Fit",
    streamFit: "Academic Stream Affinity",
    educationFit: "Education Credentials",
    careerCharacteristicFit: "Role Characteristics Fit",
  };

  const strongestFactors = sortedFactors
    .slice(0, 3)
    .map((f) => `${factorLabels[f.dimension]} (${f.score}%)`);
  const weakestFactors = sortedFactors
    .slice(-2)
    .reverse()
    .map((f) => `${factorLabels[f.dimension]} (${f.score}%)`);

  // 7. Real-World Market Prediction
  const realWorldPrediction = evaluateRealWorldPrediction(profile, career, { readiness });

  return {
    career,
    score: careerFit,
    careerFit,
    readiness,
    confidence,
    confidenceScore,
    dimensionScores,
    activeWeights,
    positiveSignals,
    skillGaps: prioritizedSkillGaps,
    criticalGaps,
    strengthsList,
    evaluatedSkillGaps,
    readinessResult,
    preferenceConflicts,
    educationAlignment,
    strongestFactors,
    weakestFactors,
    contradictions,
    realWorldPrediction,
  };
}

// -------------------------------------------------------------------------
// 9. DETERMINISTIC RANKING ENGINE
// -------------------------------------------------------------------------
export function rankCareers(profile: Profile): CareerMatchResult[] {
  const evaluated = CAREERS.map((c) => evaluateCareerMatch(profile, c));

  return evaluated.sort((a, b) => {
    // 1. Primary: Career Fit descending
    if (b.careerFit !== a.careerFit) {
      return b.careerFit - a.careerFit;
    }
    // 2. Secondary: Confidence score descending
    if (b.confidenceScore !== a.confidenceScore) {
      return b.confidenceScore - a.confidenceScore;
    }
    // 3. Tertiary: Work preference fit descending
    if (b.dimensionScores.workPreferenceFit !== a.dimensionScores.workPreferenceFit) {
      return b.dimensionScores.workPreferenceFit - a.dimensionScores.workPreferenceFit;
    }
    // 4. Stable tie-breaker: Alphabetical career name
    return a.career.name.localeCompare(b.career.name);
  });
}

// -------------------------------------------------------------------------
// 10. OVERALL FUTURE READINESS COMPOSITE
// -------------------------------------------------------------------------
export function futureReadinessScore(profile: Profile): number {
  if (!profile) return 30;
  const ranked = rankCareers(profile);
  if (ranked.length > 0 && ranked[0].readiness !== undefined) {
    return ranked[0].readiness;
  }
  return 45;
}

// -------------------------------------------------------------------------
// 11. LEGACY ADAPTER COMPATIBILITY
// -------------------------------------------------------------------------
export function scoreCareer(profile: Profile, career: Career): number {
  return evaluateCareerMatch(profile, career).careerFit;
}
