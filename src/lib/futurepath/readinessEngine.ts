/**
 * FuturePath AI — Career Readiness and Skill Gap Analysis Engine
 *
 * Implements structured skill requirements, evidence-based proficiency inference,
 * mathematical priority calculation, and 6-dimensional career readiness modeling.
 */

import type { Profile, Career } from "./recommendationEngine.ts";

export const STREAM_CATEGORY_AFFINITY: Record<string, Record<string, number>> = {
  Engineering: {
    Technology: 1.0,
    Sustainability: 0.85,
    Research: 0.8,
    Design: 0.6,
    Business: 0.55,
    Finance: 0.45,
    Education: 0.4,
    Media: 0.35,
    Healthcare: 0.35,
    Law: 0.3,
  },
  Science: {
    Research: 1.0,
    Sustainability: 0.95,
    Healthcare: 0.85,
    Technology: 0.8,
    Education: 0.65,
    Finance: 0.45,
    Business: 0.35,
    Media: 0.3,
    Design: 0.25,
    Law: 0.25,
  },
  Commerce: {
    Finance: 1.0,
    Business: 0.95,
    Sustainability: 0.7,
    Law: 0.55,
    Technology: 0.45,
    Media: 0.45,
    Education: 0.4,
    Research: 0.35,
    Design: 0.25,
    Healthcare: 0.15,
  },
  Business: {
    Business: 1.0,
    Finance: 0.85,
    Sustainability: 0.75,
    Media: 0.65,
    Technology: 0.6,
    Law: 0.55,
    Design: 0.45,
    Education: 0.45,
    Research: 0.35,
    Healthcare: 0.25,
  },
  Arts: {
    Design: 1.0,
    Media: 0.95,
    Education: 0.75,
    Sustainability: 0.65,
    Law: 0.6,
    Business: 0.45,
    Research: 0.4,
    Technology: 0.35,
    Finance: 0.2,
    Healthcare: 0.2,
  },
  Medical: {
    Healthcare: 1.0,
    Research: 0.85,
    Sustainability: 0.6,
    Education: 0.6,
    Technology: 0.45,
    Law: 0.35,
    Business: 0.3,
    Media: 0.25,
    Design: 0.2,
    Finance: 0.15,
  },
  Law: {
    Law: 1.0,
    Sustainability: 0.75,
    Business: 0.75,
    Media: 0.55,
    Education: 0.5,
    Finance: 0.5,
    Research: 0.5,
    Technology: 0.35,
    Healthcare: 0.3,
    Design: 0.15,
  },
  Other: {
    Technology: 0.5,
    Business: 0.5,
    Design: 0.5,
    Media: 0.5,
    Finance: 0.5,
    Research: 0.5,
    Healthcare: 0.5,
    Law: 0.5,
    Education: 0.5,
    Sustainability: 0.5,
  },
};

// -------------------------------------------------------------------------
// 1. STRUCTURED SKILL REQUIREMENT MODEL
// -------------------------------------------------------------------------

export type SkillCategory =
  | "Technical"
  | "Analytical"
  | "Domain"
  | "Communication"
  | "Leadership"
  | "Operational";

export interface CareerSkillRequirement {
  name: string;
  importance: number; // 0.0 to 1.0 (weight to career success)
  requiredProficiency: number; // 0.0 to 1.0 (junior: 0.5, mid: 0.75, senior: 0.9)
  category: SkillCategory;
  isFoundational: boolean; // Prerequisite vs advanced specialization
  careerRelevance: number; // 0.0 to 1.0 (centrality in daily execution)
}

export type SkillGapClassification =
  | "Already Strong"
  | "Minor Gap"
  | "Medium Gap"
  | "High Priority"
  | "Critical Gap";

export interface EvaluatedSkillGap {
  skill: CareerSkillRequirement;
  userProficiency: number | "unknown";
  requiredProficiency: number;
  gap: number; // 0.0 to 1.0
  priority: number; // 0.0 to 1.0
  classification: SkillGapClassification;
  reason: string;
}

export interface DemonstratedStrength {
  name: string;
  proficiency: number; // 0.0 to 1.0
  evidence: string;
}

export interface ReadinessDimensions {
  domainAlignment: number; // 0–100
  skillReadiness: number; // 0–100
  experienceReadiness: number; // 0–100
  educationReadiness: number; // 0–100
  portfolioProofReadiness: number; // 0–100
  executionReadiness: number; // 0–100
}

export interface CareerReadinessResult {
  careerName: string;
  readinessScore: number; // 0–100
  readinessDimensions: ReadinessDimensions;
  strengths: DemonstratedStrength[];
  skillGaps: EvaluatedSkillGap[];
  criticalGaps: EvaluatedSkillGap[];
  unknownSkills: string[];
}

// -------------------------------------------------------------------------
// 2. CONFIGURABLE READINESS WEIGHTS
// -------------------------------------------------------------------------

export const READINESS_WEIGHTS = {
  domainAlignment: 0.25,
  skillReadiness: 0.25,
  experienceReadiness: 0.15,
  educationReadiness: 0.15,
  portfolioProofReadiness: 0.1,
  executionReadiness: 0.1,
} as const;

// -------------------------------------------------------------------------
// 3. STRUCTURED CAREER SKILL REPOSITORY (27 CAREERS)
// -------------------------------------------------------------------------

export const CAREER_SKILL_REQUIREMENTS: Record<string, CareerSkillRequirement[]> = {
  // Technology
  "Software Engineer": [
    {
      name: "Core Programming & Data Structures",
      importance: 0.98,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Systems Design & Architecture",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Git & Version Control Workflows",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Automated Testing & Code Quality",
      importance: 0.8,
      requiredProficiency: 0.7,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.8,
    },
    {
      name: "Debugging & Problem Isolation",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
  ],
  "Data Analyst": [
    {
      name: "Advanced SQL Querying",
      importance: 0.98,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Python / Data Wrangling",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Applied Statistics & Inference",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "BI Dashboards & Data Storytelling",
      importance: 0.85,
      requiredProficiency: 0.8,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Business KPI Formulation",
      importance: 0.75,
      requiredProficiency: 0.7,
      category: "Domain",
      isFoundational: false,
      careerRelevance: 0.75,
    },
  ],
  "AI / Machine Learning Engineer": [
    {
      name: "Machine Learning Algorithms & Math",
      importance: 0.98,
      requiredProficiency: 0.9,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Deep Learning Frameworks (PyTorch/TF)",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "MLOps & Model Deployment",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Operational",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Python Systems & Numerical Computing",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Data Pipeline Engineering",
      importance: 0.8,
      requiredProficiency: 0.7,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.8,
    },
  ],
  "Cybersecurity Analyst": [
    {
      name: "Network Security & Protocols",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Threat Analysis & Vulnerability Assessment",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Security Operations & SIEM Tools",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Incident Response & Forensics",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Security Compliance & Frameworks",
      importance: 0.8,
      requiredProficiency: 0.7,
      category: "Domain",
      isFoundational: false,
      careerRelevance: 0.8,
    },
  ],
  "Cloud Solutions Architect": [
    {
      name: "Cloud Infrastructure (AWS/GCP/Azure)",
      importance: 0.98,
      requiredProficiency: 0.9,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Distributed Systems & High Availability",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.92,
    },
    {
      name: "Infrastructure as Code & DevOps",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "Cloud Cost Optimization & FinOps",
      importance: 0.8,
      requiredProficiency: 0.7,
      category: "Analytical",
      isFoundational: false,
      careerRelevance: 0.75,
    },
    {
      name: "Enterprise Architecture Consulting",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Communication",
      isFoundational: false,
      careerRelevance: 0.85,
    },
  ],
  "Data Scientist": [
    {
      name: "Statistical Modeling & Experimentation",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Predictive Analytics & Scikit-Learn",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "SQL & Big Data Tools",
      importance: 0.85,
      requiredProficiency: 0.8,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Business Problem Framing & Impact",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Data Storytelling & Executive Synthesis",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Communication",
      isFoundational: false,
      careerRelevance: 0.85,
    },
  ],

  // Design
  "UX Designer": [
    {
      name: "Figma & UI Prototyping",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "User Research & Usability Testing",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Visual Design & Typography",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Information Architecture",
      importance: 0.8,
      requiredProficiency: 0.7,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.8,
    },
    {
      name: "Design System Governance",
      importance: 0.75,
      requiredProficiency: 0.65,
      category: "Operational",
      isFoundational: false,
      careerRelevance: 0.75,
    },
  ],
  "Brand Designer": [
    {
      name: "Typography & Layout Systems",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Brand Positioning & Visual Strategy",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Vector Identity & Mark Creation",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Adobe Creative Suite Mastery",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Design Critique & Rationale",
      importance: 0.8,
      requiredProficiency: 0.75,
      category: "Communication",
      isFoundational: false,
      careerRelevance: 0.8,
    },
  ],
  "Product Designer": [
    {
      name: "End-to-End Product UX/UI",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Interaction Design & Micro-animations",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "Design Systems & Token Architecture",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Product Strategy & Metrics Alignment",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Leadership",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "User Research Synthesis",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
  ],

  // Business
  "Product Manager": [
    {
      name: "Product Strategy & Roadmapping",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Leadership",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Cross-functional Communication",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Product Analytics & A/B Testing",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Customer Discovery & Scoping",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Technical Feasibility Assessment",
      importance: 0.7,
      requiredProficiency: 0.6,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.7,
    },
  ],
  Entrepreneur: [
    {
      name: "Product-Market Fit & Discovery",
      importance: 0.98,
      requiredProficiency: 0.85,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Sales, Pitching & Negotiation",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.92,
    },
    {
      name: "Financial Runway & Cash Flow",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Lean Operational Execution",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Operational",
      isFoundational: false,
      careerRelevance: 0.88,
    },
    {
      name: "Resilience & Risk Management",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Leadership",
      isFoundational: true,
      careerRelevance: 0.95,
    },
  ],
  "Management Consultant": [
    {
      name: "Structured Problem Solving & MECE",
      importance: 0.98,
      requiredProficiency: 0.9,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Executive Presentation & Storylining",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Market Sizing & Financial Modeling",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "Organizational Strategy & Transformation",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Domain",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Client Stakeholder Management",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Leadership",
      isFoundational: true,
      careerRelevance: 0.9,
    },
  ],
  "Growth Marketer": [
    {
      name: "Conversion Funnel Optimization",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Performance Marketing & Ad Channels",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Marketing Analytics & Attribution",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "Copywriting & Value Proposition",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "A/B Testing & Rapid Experimentation",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.92,
    },
  ],

  // Finance
  "Financial Analyst": [
    {
      name: "Financial Modeling in Excel",
      importance: 0.98,
      requiredProficiency: 0.9,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Corporate Financial Accounting",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Valuation Methods (DCF & Multiples)",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Financial Forecasting & Sensitivity",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Analytical",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Executive Presentation of Insights",
      importance: 0.8,
      requiredProficiency: 0.7,
      category: "Communication",
      isFoundational: false,
      careerRelevance: 0.75,
    },
  ],
  "Investment Banker": [
    {
      name: "Advanced M&A and LBO Modeling",
      importance: 0.98,
      requiredProficiency: 0.95,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Pitchbook Preparation & Deal Marketing",
      importance: 0.92,
      requiredProficiency: 0.9,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Due Diligence & Valuation Rigor",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Capital Markets & Security Issuance",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Domain",
      isFoundational: false,
      careerRelevance: 0.88,
    },
    {
      name: "High-Pressure Deal Execution",
      importance: 0.92,
      requiredProficiency: 0.9,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.92,
    },
  ],

  // Healthcare
  Doctor: [
    {
      name: "Clinical Diagnostics & Reasoning",
      importance: 1.0,
      requiredProficiency: 0.95,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 1.0,
    },
    {
      name: "Human Anatomy & Pathophysiology",
      importance: 1.0,
      requiredProficiency: 0.95,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 1.0,
    },
    {
      name: "Patient Bedside Communication",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Pharmacology & Therapeutics",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Medical Ethics & Protocol",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Operational",
      isFoundational: false,
      careerRelevance: 0.9,
    },
  ],
  "Healthcare Administrator": [
    {
      name: "Healthcare Operations & Hospital Systems",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Health Policy & Regulatory Compliance",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Medical Billing & Healthcare Finance",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Clinical Staff Leadership",
      importance: 0.85,
      requiredProficiency: 0.8,
      category: "Leadership",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Health Informatics & EHR Workflows",
      importance: 0.8,
      requiredProficiency: 0.7,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.8,
    },
  ],
  "Clinical Psychologist": [
    {
      name: "Psychological Assessment & Diagnosis",
      importance: 0.98,
      requiredProficiency: 0.9,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Psychotherapeutic Modalities (CBT/DBT)",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Empathic Active Listening & Rapport",
      importance: 0.95,
      requiredProficiency: 0.95,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Clinical Ethics & Confidentiality",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Behavioral Science Research Literacy",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Analytical",
      isFoundational: false,
      careerRelevance: 0.85,
    },
  ],

  // Research
  "Research Scientist": [
    {
      name: "Scientific Research Methodology",
      importance: 0.98,
      requiredProficiency: 0.95,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Advanced Experimental Statistics",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Academic Writing & Peer Review",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Quantitative / Computational Modeling",
      importance: 0.85,
      requiredProficiency: 0.8,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Hypothesis Formulation & Testing",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
  ],

  // Media
  "Content Strategist": [
    {
      name: "Editorial Writing & Storytelling",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "SEO & Content Performance Analytics",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Content Architecture & Taxonomy",
      importance: 0.75,
      requiredProficiency: 0.7,
      category: "Operational",
      isFoundational: false,
      careerRelevance: 0.8,
    },
    {
      name: "Audience Segmentation & Research",
      importance: 0.8,
      requiredProficiency: 0.75,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Brand Voice & Style Guidelines",
      importance: 0.85,
      requiredProficiency: 0.8,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.9,
    },
  ],
  "Technical Writer": [
    {
      name: "Technical Documentation & API Specs",
      importance: 0.98,
      requiredProficiency: 0.9,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Developer Communication & Editing",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.92,
    },
    {
      name: "Information Architecture & Docs-as-Code",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "Markdown / Git / Static Site Generators",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "User Guide & Tutorial Design",
      importance: 0.85,
      requiredProficiency: 0.8,
      category: "Domain",
      isFoundational: false,
      careerRelevance: 0.85,
    },
  ],

  // Law
  Lawyer: [
    {
      name: "Legal Research & Precedent Analysis",
      importance: 0.98,
      requiredProficiency: 0.9,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Legal Drafting & Brief Writing",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Oral Argumentation & Advocacy",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Statutory Interpretation",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.92,
    },
    {
      name: "Dispute Negotiation & Resolution",
      importance: 0.85,
      requiredProficiency: 0.8,
      category: "Leadership",
      isFoundational: false,
      careerRelevance: 0.85,
    },
  ],
  "Compliance & IP Specialist": [
    {
      name: "Intellectual Property Law & Patents",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Corporate Compliance & Risk Governance",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.92,
    },
    {
      name: "Contract Review & Auditing",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Data Privacy Regulations (GDPR/CCPA)",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "Regulatory Reporting & Due Diligence",
      importance: 0.8,
      requiredProficiency: 0.75,
      category: "Communication",
      isFoundational: false,
      careerRelevance: 0.8,
    },
  ],

  // Education
  Educator: [
    {
      name: "Pedagogy & Learning Science",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Curriculum Design & Sequencing",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Classroom Engagement & Delivery",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Communication",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Formative Assessment & Feedback",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.85,
    },
    {
      name: "Educational Technology Integration",
      importance: 0.75,
      requiredProficiency: 0.65,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.75,
    },
  ],
  "Instructional Designer": [
    {
      name: "Adult Learning Theories & ADDIE Model",
      importance: 0.95,
      requiredProficiency: 0.9,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "eLearning Authoring Tools (Articulate)",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Instructional Video & Media Production",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Technical",
      isFoundational: false,
      careerRelevance: 0.85,
    },
    {
      name: "Learning Outcomes & Competency Rubrics",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "LMS Administration & Analytics",
      importance: 0.8,
      requiredProficiency: 0.7,
      category: "Operational",
      isFoundational: false,
      careerRelevance: 0.8,
    },
  ],

  // Sustainability
  "Sustainability Consultant (ESG)": [
    {
      name: "ESG Reporting Standards (GRI/SASB)",
      importance: 0.98,
      requiredProficiency: 0.85,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "Carbon Accounting & Scope 1/2/3 Auditing",
      importance: 0.95,
      requiredProficiency: 0.85,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.95,
    },
    {
      name: "Life Cycle Assessment (LCA) Methodology",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "Corporate Sustainability Roadmapping",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Leadership",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Stakeholder Environmental Engagement",
      importance: 0.85,
      requiredProficiency: 0.75,
      category: "Communication",
      isFoundational: false,
      careerRelevance: 0.85,
    },
  ],
  "Environmental Scientist": [
    {
      name: "Environmental Sampling & Field Research",
      importance: 0.98,
      requiredProficiency: 0.9,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.98,
    },
    {
      name: "GIS Spatial Analysis & Mapping",
      importance: 0.92,
      requiredProficiency: 0.85,
      category: "Technical",
      isFoundational: true,
      careerRelevance: 0.92,
    },
    {
      name: "Environmental Toxicology & Ecology",
      importance: 0.9,
      requiredProficiency: 0.85,
      category: "Domain",
      isFoundational: true,
      careerRelevance: 0.9,
    },
    {
      name: "Statistical Modeling of Climate Data",
      importance: 0.88,
      requiredProficiency: 0.8,
      category: "Analytical",
      isFoundational: true,
      careerRelevance: 0.88,
    },
    {
      name: "Environmental Impact Assessment (EIA)",
      importance: 0.9,
      requiredProficiency: 0.8,
      category: "Operational",
      isFoundational: true,
      careerRelevance: 0.9,
    },
  ],
};

// -------------------------------------------------------------------------
// 4. EVIDENCE-BASED USER PROFICIENCY INFERENCE
// -------------------------------------------------------------------------

export function inferUserProficiency(
  profile: Profile,
  skill: CareerSkillRequirement,
  careerCategory: string,
): { proficiency: number | "unknown"; evidence: string } {
  let score = 0;
  let evidence = "";

  const stream = profile.stream || "";
  const education = profile.education || "";
  const ageRange = profile.ageRange || "";

  // 1. Education Base Credential Tier
  let eduMultiplier = 0.15;
  if (education === "Undergraduate") eduMultiplier = 0.5;
  else if (education === "Graduate") eduMultiplier = 0.7;
  else if (education === "Postgraduate") eduMultiplier = 0.9;
  else if (education === "Self-Taught") eduMultiplier = 0.4;

  // 2. Experience / Stage Multiplier
  let stageMultiplier = 0.15;
  if (ageRange === "18–24") stageMultiplier = 0.45;
  else if (ageRange === "25–34") stageMultiplier = 0.7;
  else if (ageRange === "35–44" || ageRange === "45+") stageMultiplier = 0.85;

  // 3. Category & Stream Evidence Matching
  const sName = skill.name.toLowerCase();

  // Technical / Code / Systems / Cloud / Security
  if (skill.category === "Technical") {
    if (stream === "Engineering") {
      score = 0.5 + eduMultiplier * 0.35;
      evidence = `Underpinned by ${education || "formal"} Engineering curriculum`;
    } else if (
      stream === "Science" &&
      (sName.includes("sql") ||
        sName.includes("python") ||
        sName.includes("data") ||
        sName.includes("gis") ||
        sName.includes("machine learning"))
    ) {
      score = 0.45 + eduMultiplier * 0.35;
      evidence = "Computational methods learned in Science coursework";
    } else if (
      stream === "Arts" &&
      (sName.includes("figma") ||
        sName.includes("typography") ||
        sName.includes("adobe") ||
        sName.includes("visual") ||
        sName.includes("ui"))
    ) {
      score = 0.55 + eduMultiplier * 0.3;
      evidence = "Studio design and visual media foundations from Arts program";
    } else if (
      stream === "Media" &&
      (sName.includes("seo") ||
        sName.includes("markdown") ||
        sName.includes("api") ||
        sName.includes("authoring"))
    ) {
      score = 0.5 + eduMultiplier * 0.3;
      evidence = "Digital media tools and communication platforms";
    } else if (education === "Self-Taught" && profile.interests?.includes("Technology")) {
      score = 0.35 + stageMultiplier * 0.25;
      evidence = "Self-directed practical technical exploration";
    } else {
      return {
        proficiency: "unknown",
        evidence: "No direct formal training or verified practice found",
      };
    }
  }
  // Analytical / Modeling / Statistics
  else if (skill.category === "Analytical") {
    if (
      stream === "Commerce" &&
      (sName.includes("financial") ||
        sName.includes("valuation") ||
        sName.includes("cash") ||
        sName.includes("funnel") ||
        sName.includes("accounting"))
    ) {
      score = 0.6 + eduMultiplier * 0.3;
      evidence = "Corporate finance, economics, and commercial quantitative methods";
    } else if (stream === "Science" || stream === "Engineering") {
      score = 0.5 + eduMultiplier * 0.35;
      evidence = "Quantitative research and analytical reasoning from STEM stream";
    } else if (
      stream === "Business" &&
      (sName.includes("problem solving") || sName.includes("market") || sName.includes("analytics"))
    ) {
      score = 0.55 + eduMultiplier * 0.3;
      evidence = "Business decision modeling and analytical frameworks";
    } else if (
      stream === "Law" &&
      (sName.includes("precedent") ||
        sName.includes("statutory") ||
        sName.includes("research") ||
        sName.includes("audit"))
    ) {
      score = 0.65 + eduMultiplier * 0.3;
      evidence = "Rigorous analytical jurisprudence coursework";
    } else {
      score = 0.2 + eduMultiplier * 0.2;
      evidence = "General academic analytical foundation";
    }
  }
  // Domain / Clinical / Specialized / Sustainability
  else if (skill.category === "Domain") {
    if (careerCategory === "Healthcare" && stream === "Medical") {
      score = 0.45 + eduMultiplier * 0.5;
      evidence = "Clinical and biomedical science coursework";
    } else if (careerCategory === "Finance" && stream === "Commerce") {
      score = 0.55 + eduMultiplier * 0.35;
      evidence = "Commerce curriculum in financial markets and reporting";
    } else if (careerCategory === "Business" && (stream === "Business" || stream === "Commerce")) {
      score = 0.55 + eduMultiplier * 0.35;
      evidence = "Business management and organizational theory";
    } else if (careerCategory === "Law" && stream === "Law") {
      score = 0.55 + eduMultiplier * 0.4;
      evidence = "Substantive law foundation from legal studies";
    } else if (careerCategory === "Design" && stream === "Arts") {
      score = 0.55 + eduMultiplier * 0.3;
      evidence = "Artistic design theory and application";
    } else if (careerCategory === "Education" && (stream === "Education" || stream === "Arts")) {
      score = 0.55 + eduMultiplier * 0.35;
      evidence = "Pedagogical science and instructional foundations";
    } else if (careerCategory === "Sustainability") {
      if (stream === "Science" || stream === "Engineering") {
        score = 0.55 + eduMultiplier * 0.35;
        evidence = "Environmental sciences and ecological systems coursework";
      } else if (stream === "Commerce" || stream === "Business") {
        score = 0.5 + eduMultiplier * 0.3;
        evidence = "Corporate ESG frameworks and sustainable finance principles";
      } else {
        score = 0.3 + eduMultiplier * 0.2;
        evidence = "Foundational environmental awareness";
      }
    } else {
      if (careerCategory === "Healthcare" || careerCategory === "Law") {
        return {
          proficiency: 0.05,
          evidence: "Requires accredited professional domain credential",
        };
      }
      return { proficiency: "unknown", evidence: "Specialized domain knowledge not demonstrated" };
    }
  }
  // Communication
  else if (skill.category === "Communication") {
    if (stream === "Arts" || stream === "Media" || stream === "Education" || stream === "Law") {
      score = 0.6 + eduMultiplier * 0.25 + stageMultiplier * 0.15;
      evidence = "Substantial written and verbal advocacy/rhetoric background";
    } else {
      score = 0.4 + stageMultiplier * 0.25;
      evidence = "Professional workplace communication experience";
    }
  }
  // Leadership & Operational
  else {
    score = 0.3 + stageMultiplier * 0.4;
    evidence = "Maturity and collaborative operational exposure";
  }

  const finalProficiency = Math.min(1.0, Math.max(0.0, Math.round(score * 100) / 100));
  return { proficiency: finalProficiency, evidence };
}

// -------------------------------------------------------------------------
// 5. SKILL GAP EVALUATION & PRIORITY RANKING
// -------------------------------------------------------------------------

export function evaluateCareerSkillGaps(
  profile: Profile,
  career: Career,
): {
  skillGaps: EvaluatedSkillGap[];
  criticalGaps: EvaluatedSkillGap[];
  strengths: DemonstratedStrength[];
  unknownSkills: string[];
} {
  const reqs = CAREER_SKILL_REQUIREMENTS[career.name] || [];
  const evaluatedGaps: EvaluatedSkillGap[] = [];
  const strengths: DemonstratedStrength[] = [];
  const unknownSkills: string[] = [];

  for (const skill of reqs) {
    const { proficiency, evidence } = inferUserProficiency(profile, skill, career.category);

    if (proficiency === "unknown") {
      unknownSkills.push(skill.name);
      // For scoring and prioritization, treat unknown conservatively at 0.30 (not 0.0)
      const effectiveUserProf = 0.3;
      const gap = Math.max(0, skill.requiredProficiency - effectiveUserProf);
      const priority = Math.round(skill.importance * gap * skill.careerRelevance * 100) / 100;

      evaluatedGaps.push({
        skill,
        userProficiency: "unknown",
        requiredProficiency: skill.requiredProficiency,
        gap,
        priority,
        classification: gap > 0.5 ? "High Priority" : "Medium Gap",
        reason: `${skill.name} proficiency unverified; recommended foundational assessment`,
      });
      continue;
    }

    const gap = Math.max(0, Math.round((skill.requiredProficiency - proficiency) * 100) / 100);
    const priority = Math.round(skill.importance * gap * skill.careerRelevance * 100) / 100;

    let classification: SkillGapClassification;
    if (gap <= 0.1) {
      classification = "Already Strong";
      strengths.push({
        name: skill.name,
        proficiency,
        evidence,
      });
    } else if (gap <= 0.3) {
      classification = "Minor Gap";
    } else if (gap <= 0.55) {
      classification = "Medium Gap";
    } else if (gap <= 0.75) {
      classification = "High Priority";
    } else {
      classification = "Critical Gap";
    }

    if (skill.isFoundational && gap > 0.5 && classification !== "Critical Gap") {
      classification = "Critical Gap";
    }

    evaluatedGaps.push({
      skill,
      userProficiency: proficiency,
      requiredProficiency: skill.requiredProficiency,
      gap,
      priority,
      classification,
      reason: evidence,
    });
  }

  // Sort gaps by priority descending (highest leverage learning opportunities first)
  evaluatedGaps.sort((a, b) => b.priority - a.priority);

  const criticalGaps = evaluatedGaps.filter(
    (g) => g.classification === "Critical Gap" || g.classification === "High Priority",
  );

  return {
    skillGaps: evaluatedGaps,
    criticalGaps,
    strengths,
    unknownSkills,
  };
}

// -------------------------------------------------------------------------
// 6. 6-DIMENSIONAL CAREER READINESS MODEL
// -------------------------------------------------------------------------

export function evaluateCareerReadiness(profile: Profile, career: Career): CareerReadinessResult {
  const streamMap = STREAM_CATEGORY_AFFINITY[profile.stream] || STREAM_CATEGORY_AFFINITY.Other;
  const streamAffinity = streamMap[career.category] ?? 0.4;

  // 1. Domain Alignment (0-100)
  const domainAlignment = Math.round(streamAffinity * 100);

  // 2. Skill Readiness (0-100)
  const { skillGaps, criticalGaps, strengths, unknownSkills } = evaluateCareerSkillGaps(
    profile,
    career,
  );
  const totalSkills = Math.max(1, skillGaps.length);
  const totalProficiencySum = skillGaps.reduce((acc, g) => {
    const prof = g.userProficiency === "unknown" ? 0.3 : g.userProficiency;
    return acc + Math.min(1.0, prof / g.requiredProficiency);
  }, 0);
  const skillReadiness = Math.min(100, Math.round((totalProficiencySum / totalSkills) * 100));

  // 3. Experience Readiness (0-100)
  let expScore = 20; // base student / early career
  if (profile.ageRange === "Under 18") expScore = 15;
  else if (profile.ageRange === "18–24") expScore = 40;
  else if (profile.ageRange === "25–34") expScore = 70;
  else if (profile.ageRange === "35–44") expScore = 85;
  else if (profile.ageRange === "45+") expScore = 90;
  const experienceReadiness = expScore;

  // 4. Education Readiness (0-100)
  const eduRanks: Record<string, number> = {
    "High School": 1,
    "Self-Taught": 2,
    Undergraduate: 3,
    Graduate: 4,
    Postgraduate: 5,
  };
  const userRank = eduRanks[profile.education] || 2;
  const reqRank = eduRanks[career.educationRequirements.minLevel] || 3;
  let eduScore = 50;

  if (userRank >= reqRank) {
    eduScore = 95;
  } else {
    const diff = reqRank - userRank;
    if (career.educationRequirements.strictness === "strict") {
      eduScore = Math.max(15, 60 - diff * 25);
    } else if (career.educationRequirements.strictness === "preferred") {
      eduScore = Math.max(30, 70 - diff * 20);
    } else {
      // flexible
      eduScore = Math.max(35, 65 - diff * 15);
    }
  }
  const educationReadiness = eduScore;

  // 5. Portfolio / Proof Readiness (0-100)
  let proofScore = 35; // default unverified
  if (
    profile.education === "Self-Taught" ||
    profile.education === "Graduate" ||
    profile.education === "Postgraduate"
  ) {
    proofScore += 25;
  }
  if (profile.stream === "Engineering" || profile.stream === "Arts") {
    proofScore += 25;
  }
  const portfolioProofReadiness = Math.min(100, proofScore);

  // 6. Execution Readiness (0-100)
  let execScore = 40;
  if (profile.goals && profile.goals.length > 0)
    execScore += Math.min(30, profile.goals.length * 10);
  if (profile.workPref) execScore += 30;
  const executionReadiness = Math.min(100, execScore);

  // Weighted Composite Readiness Score
  const weightedReadiness =
    domainAlignment * READINESS_WEIGHTS.domainAlignment +
    skillReadiness * READINESS_WEIGHTS.skillReadiness +
    experienceReadiness * READINESS_WEIGHTS.experienceReadiness +
    educationReadiness * READINESS_WEIGHTS.educationReadiness +
    portfolioProofReadiness * READINESS_WEIGHTS.portfolioProofReadiness +
    executionReadiness * READINESS_WEIGHTS.executionReadiness;

  const readinessScore = Math.min(100, Math.max(10, Math.round(weightedReadiness)));

  return {
    careerName: career.name,
    readinessScore,
    readinessDimensions: {
      domainAlignment,
      skillReadiness,
      experienceReadiness,
      educationReadiness,
      portfolioProofReadiness,
      executionReadiness,
    },
    strengths,
    skillGaps,
    criticalGaps,
    unknownSkills,
  };
}
