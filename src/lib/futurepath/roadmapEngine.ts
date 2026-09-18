/**
 * FuturePath AI — Personalized Career Roadmap Engine
 *
 * Implements the LEARN → PRACTICE → BUILD → PROVE methodology.
 * Dynamically synthesizes roadmap phases based on:
 * - Target Career
 * - Career Fit
 * - Current Readiness Score & Readiness Dimensions
 * - Prioritized Critical Skill Gaps & Demonstrated Strengths
 * - User Education Level & Academic Stream Background
 * - User Experience / Age Archetype
 *
 * Every phase explicitly answers: "Why does this user need to do this?"
 */

import type { Career, Profile, CareerMatchResult } from "./recommendationEngine.ts";
import {
  CAREER_SKILL_REQUIREMENTS,
  type EvaluatedSkillGap,
  type DemonstratedStrength,
} from "./readinessEngine.ts";

export type RoadmapStage = "LEARN" | "PRACTICE" | "BUILD" | "PROVE";
export type RoadmapPriority = "Critical" | "High" | "Medium";

export interface RoadmapPhase {
  phase: string;
  stage: RoadmapStage;
  title: string;
  desc: string;
  objective: string;
  reason: string;
  expectedOutcome: string;
  relevantSkill: string;
  priority: RoadmapPriority;
  estimatedEffort: string;
}

// -------------------------------------------------------------------------
// 1. DOMAIN SPECIFIC ACTION TEMPLATES
// -------------------------------------------------------------------------

interface SkillActionTemplate {
  learn: {
    title: string;
    objective: string;
    outcome: string;
  };
  practice: {
    title: string;
    objective: string;
    outcome: string;
  };
  build: {
    title: string;
    objective: string;
    outcome: string;
  };
  prove: {
    title: string;
    objective: string;
    outcome: string;
  };
}

const ACTION_LIBRARY: Record<string, SkillActionTemplate> = {
  // Technology
  "Core Programming & Data Structures": {
    learn: {
      title: "Master Algorithmic Complexity & Core Data Structures",
      objective:
        "Study asymptotic Big-O notation, tree traversals, hash tables, and graph algorithms.",
      outcome:
        "Implementation of 20 fundamental data structures from scratch in TypeScript/Python.",
    },
    practice: {
      title: "Solve 50 LeetCode Medium Algorithmic Challenges",
      objective:
        "Practice dynamic programming, sliding window, and two-pointer patterns with timed drills.",
      outcome: "Validated test harness verifying optimal O(N) or O(N log N) runtimes.",
    },
    build: {
      title: "Engineer High-Throughput In-Memory Key-Value Store",
      objective: "Build a persistent caching engine with LRU eviction and concurrency locks.",
      outcome:
        "Documented open-source library processing 10,000 requests/sec with benchmark metrics.",
    },
    prove: {
      title: "Publish Technical Systems Architecture Writeup & Live Demo",
      objective:
        "Publish code repository with CI/CD, 90%+ unit test coverage, and benchmark graphs.",
      outcome: "Public GitHub repository with interactive documentation and benchmark analysis.",
    },
  },
  "Systems Design & Architecture": {
    learn: {
      title: "Study Distributed Systems Architecture & Microservices",
      objective:
        "Deconstruct CAP theorem, event-driven architectures, caching layers, and database sharding.",
      outcome: "Annotated system design diagrams for 3 enterprise-scale reference architectures.",
    },
    practice: {
      title: "Deconstruct High-Load Failover Scenarios",
      objective:
        "Simulate service degradation, circuit breaking, and idempotency in distributed microservices.",
      outcome:
        "Working architectural decision records (ADRs) resolving consensus and latency bottlenecks.",
    },
    build: {
      title: "Architect Distributed Event Streaming Pipeline",
      objective:
        "Deploy a multi-service message queue processing simulated payment or streaming events.",
      outcome: "Functional multi-container Docker cluster with Prometheus & Grafana observability.",
    },
    prove: {
      title: "Lead Architecture Defense & System Scalability Audit",
      objective:
        "Defend system topology against data loss and latency spikes in a video walkthrough.",
      outcome: "15-minute recorded system walk-through and interactive architecture documentation.",
    },
  },
  "Advanced SQL Querying": {
    learn: {
      title: "Master Advanced SQL, Window Functions & Indexing",
      objective:
        "Learn multi-table CTEs, partition windowing, recursive queries, and query execution plans.",
      outcome:
        "Comprehensive SQL cheat-sheet and index tuning guide covering B-tree vs hash indexes.",
    },
    practice: {
      title: "Execute Complex Query Optimization Drills",
      objective:
        "Refactor slow 1M+ row joins using EXPLAIN ANALYZE to eliminate sequential table scans.",
      outcome: "Benchmark results showing 5x+ query execution speedup across 10 query scenarios.",
    },
    build: {
      title: "Build Automated Financial or Behavioral Analytics Datamart",
      objective:
        "Design star/snowflake schemas aggregating raw transactional events into metrics tables.",
      outcome:
        "Production SQL ETL pipeline transforming raw records into executive dimension tables.",
    },
    prove: {
      title: "Publish End-to-End SQL Analytical Case Study",
      objective:
        "Publish SQL queries and analytical commentary solving a real-world churn or revenue drop.",
      outcome: "Public GitHub repo with schema DDL, migration scripts, and business insight deck.",
    },
  },
  "Machine Learning Algorithms & Math": {
    learn: {
      title: "Master Linear Algebra, Multivariable Calculus & ML Math",
      objective:
        "Derive gradient descent, matrix factorizations, and probabilistic loss functions.",
      outcome:
        "Jupyter notebooks implementing regression, logistic loss, and SVMs from mathematical first principles.",
    },
    practice: {
      title: "Train & Hyperparameter-Tune Baseline Classifiers",
      objective:
        "Evaluate cross-validation folds, ROC-AUC, and precision-recall trade-offs on skewed data.",
      outcome: "Experiment log comparing 5 algorithmic variations against standard baselines.",
    },
    build: {
      title: "Deploy Deep Learning Inference Pipeline",
      objective:
        "Fine-tune a PyTorch transformer or vision model and expose it via FastAPI container.",
      outcome: "Working containerized API with sub-100ms inference latency and batching.",
    },
    prove: {
      title: "Publish Model Card, Evaluation Weights & HuggingFace Space",
      objective:
        "Document model limitations, training dataset provenance, and deploy an interactive demo.",
      outcome: "Public HuggingFace demo with live inferencing and documented error analysis.",
    },
  },
  "Network Security & Protocols": {
    learn: {
      title: "Master TCP/IP, Cryptography & Threat Topologies",
      objective:
        "Deconstruct packet structures, TLS handshakes, DNS poisoning, and firewall inspection.",
      outcome:
        "Wireshark packet analysis documentation mapping normal vs malicious traffic signatures.",
    },
    practice: {
      title: "Conduct Defensive Threat Hunting & Port Scanning Drills",
      objective:
        "Identify open vulnerabilities, misconfigured CORS, and weak ciphers in sandboxed labs.",
      outcome: "Comprehensive vulnerability scanning report detailing remediation steps.",
    },
    build: {
      title: "Implement Automated Intrusion Detection & Honeypot",
      objective:
        "Set up Snort/Suricata rules detecting unauthorized SSH brute-force and payload injection.",
      outcome: "Configured IDS instance with automated Slack/Webhook alerting.",
    },
    prove: {
      title: "Publish Security Posture Assessment & Incident Playbook",
      objective:
        "Document standard operating procedures for zero-day mitigation and breach triage.",
      outcome: "Audited incident response playbook ready for enterprise deployment.",
    },
  },

  // Design
  "Figma & UI Prototyping": {
    learn: {
      title: "Master Figma Auto-Layout, Component Properties & Variables",
      objective:
        "Learn fluid auto-layout, nested variants, token variables, and accessible color contrast.",
      outcome: "Comprehensive Figma UI kit with 50+ modular interactive elements.",
    },
    practice: {
      title: "Reconstruct 5 High-Conversion Digital Interfaces",
      objective:
        "Reverse-engineer leading applications to master spacing scales, typographic hierarchy, and states.",
      outcome:
        "Pixel-perfect interactive prototype mirror with responsive mobile and desktop variants.",
    },
    build: {
      title: "Design Complete SaaS Application Experience",
      objective:
        "Create an end-to-end multi-screen workflow solving a specific user onboarding or checkout problem.",
      outcome:
        "Clickable high-fidelity prototype complete with micro-interactions and error states.",
    },
    prove: {
      title: "Publish Interactive Design Case Study with Usability Metrics",
      objective:
        "Write a documented design case study covering problem framing, user feedback, and final design.",
      outcome: "Figma Community file and web portfolio case study with before/after rationale.",
    },
  },
  "User Research & Usability Testing": {
    learn: {
      title: "Master Generative & Evaluative User Research Methodologies",
      objective:
        "Study semi-structured user interviews, card sorting, heuristic evaluations, and task completion metrics.",
      outcome: "Research plan template with screening criteria and unbiased interview script.",
    },
    practice: {
      title: "Conduct 5 Moderated Usability Testing Sessions",
      objective:
        "Run think-aloud usability sessions on a prototype, logging friction points and time-on-task.",
      outcome:
        "Tagged qualitative video clips and affinity map highlighting user stumbling blocks.",
    },
    build: {
      title: "Formulate Research-Driven Product Redesign Blueprint",
      objective:
        "Translate user research findings into prioritized UX changes with measurable hypotheses.",
      outcome:
        "Executive research synthesis deck with prioritized impact-vs-effort recommendations.",
    },
    prove: {
      title: "Present Usability Audit & Product ROI Case Study",
      objective:
        "Demonstrate how user feedback directly increased completion rates by 20%+ in trial runs.",
      outcome:
        "Published UX case study featuring verified user interview transcripts and impact metrics.",
    },
  },

  // Business & Finance
  "Product Strategy & Roadmapping": {
    learn: {
      title: "Master Opportunity Solution Trees & Outcome Roadmapping",
      objective:
        "Study Teresa Torres opportunity mapping, RICE prioritization, and OKR alignment frameworks.",
      outcome: "Strategic product framework document connecting company goals to user problems.",
    },
    practice: {
      title: "Prioritize Product Backlog Against Real Resource Constraints",
      objective:
        "Score 25 conflicting feature requests across engineering feasibility, market demand, and business value.",
      outcome:
        "Transparent, defensible roadmap matrix with documented stakeholder tradeoff rationale.",
    },
    build: {
      title: "Author Complete Product Requirements Document (PRD)",
      objective:
        "Draft an exhaustive PRD for a breakthrough feature including user stories, edge cases, and telemetry specs.",
      outcome:
        "Engineering-ready PRD reviewed and refined against technical implementation feasibility.",
    },
    prove: {
      title: "Conduct Mock Executive Product Pitch & Launch Simulation",
      objective:
        "Present product strategy, unit economics, and launch plan to a simulated executive board.",
      outcome: "10-slide executive pitch deck and 12-month timeline with milestone telemetry.",
    },
  },
  "Financial Modeling in Excel": {
    learn: {
      title: "Master 3-Statement Financial Modeling & Forecasting",
      objective:
        "Connect Income Statement, Balance Sheet, and Cash Flow Statement dynamically in Excel.",
      outcome: "Dynamic 3-statement model with automated error checks and plug formulas.",
    },
    practice: {
      title: "Build Discounted Cash Flow (DCF) & Sensitivity Tables",
      objective:
        "Calculate WACC, terminal growth values, and two-variable sensitivity tables across market scenarios.",
      outcome:
        "Audited valuation workbook calculating implied share prices under base, bear, and bull cases.",
    },
    build: {
      title: "Formulate Comprehensive Corporate M&A / LBO Model",
      objective:
        "Model debt repayment waterfalls, equity dilution, and returns across a 5-year investment horizon.",
      outcome:
        "Institutional-grade financial model with dynamic leverage toggles and IRR waterfall.",
    },
    prove: {
      title: "Publish Investment Memorandum & Valuation Defense",
      objective:
        "Write an institutional-quality 5-page investment memo recommending a BUY/SELL position with sensitivity analysis.",
      outcome: "Polished investment memo accompanied by downloadable financial model.",
    },
  },

  // Healthcare, Law, Education, Sustainability Defaults
  "Clinical Diagnostics & Reasoning": {
    learn: {
      title: "Deepen Differential Diagnosis & Clinical Case Reasoning",
      objective:
        "Analyze patient case presentations, biomarker interpretations, and diagnostic algorithms.",
      outcome: "Structured clinical case log evaluating 30 complex multi-symptom presentations.",
    },
    practice: {
      title: "Simulate Diagnostic Triage & Bedside Communication",
      objective:
        "Practice rapid patient history intake and ethical communication of differential diagnoses.",
      outcome: "Peer-reviewed OSCE clinical simulation evaluation scorecards.",
    },
    build: {
      title: "Develop Evidence-Based Clinical Treatment Protocol",
      objective:
        "Synthesize latest medical trials into a specialized management protocol for chronic conditions.",
      outcome: "Actionable clinical care guideline aligned with latest accreditation standards.",
    },
    prove: {
      title: "Complete Clinical Grand Rounds Defense",
      objective:
        "Present complex pathology management and therapeutic outcomes before medical faculty.",
      outcome: "Documented grand rounds presentation with annotated literature citations.",
    },
  },
  "Legal Research & Precedent Analysis": {
    learn: {
      title: "Master LexisNexis/Westlaw Case Precedent Research",
      objective:
        "Master boolean statutory queries, shepherdizing citations, and judicial precedent analysis.",
      outcome:
        "Annotated legal bibliography comparing jurisdictional splits on corporate liability.",
    },
    practice: {
      title: "Draft Motion for Summary Judgment & Legal Memorandum",
      objective:
        "Synthesize facts, statutory frameworks, and controlling case law into persuasive brief arguments.",
      outcome: "Rigorous 15-page legal memorandum with Bluebook citation adherence.",
    },
    build: {
      title: "Construct Regulatory Compliance Audit or Trial Strategy",
      objective: "Evaluate commercial agreements against antitrust, data privacy, and IP statutes.",
      outcome: "Comprehensive legal risk audit matrix with clause-by-clause redlines.",
    },
    prove: {
      title: "Conduct Oral Advocacy & Appellate Argument Defense",
      objective:
        "Deliver a 15-minute simulated moot court oral argument responding to judicial questioning.",
      outcome: "Recorded oral advocacy argument with legal rationale brief.",
    },
  },
  "ESG Reporting Standards (GRI/SASB)": {
    learn: {
      title: "Master Corporate ESG Disclosures & Greenhouse Gas Protocol",
      objective:
        "Study Scope 1, 2, and 3 emission boundary accounting, TCFD guidelines, and materiality assessments.",
      outcome: "Carbon accounting formula workbook and materiality assessment template.",
    },
    practice: {
      title: "Calculate Corporate Carbon Intensity & Scope 3 Emissivity",
      objective:
        "Audit vendor supply chain datasets to quantify carbon emissions per dollar of revenue.",
      outcome:
        "Audited emission inventory spreadsheet calculating CO2e footprint across 5 business units.",
    },
    build: {
      title: "Draft Corporate Net-Zero Transition Roadmap",
      objective: "Develop a capital expenditure plan reducing enterprise emissions 50% by 2030.",
      outcome: "Comprehensive 20-page ESG corporate strategy report with verifiable milestones.",
    },
    prove: {
      title: "Publish Verifiable Stakeholder Sustainability Disclosure",
      objective:
        "Format disclosure in accordance with CSRD/GRI standards ready for external verification.",
      outcome: "Public sustainability case report with executive board presentation.",
    },
  },
};

// -------------------------------------------------------------------------
// 2. DEFAULT DYNAMIC ACTION GENERATOR FOR ANY SKILL
// -------------------------------------------------------------------------
function getActionForSkill(skillName: string): SkillActionTemplate {
  if (ACTION_LIBRARY[skillName]) {
    return ACTION_LIBRARY[skillName];
  }

  // Fallback programmatic generator ensuring zero generic vague phrases
  return {
    learn: {
      title: `Master ${skillName} Fundamentals & Core Theory`,
      objective: `Acquire foundational mental models, industry standards, and vocabulary in ${skillName}.`,
      outcome: `Structured reference documentation and completed coursework in ${skillName}.`,
    },
    practice: {
      title: `Execute Real-World Drills in ${skillName}`,
      objective: `Work through 10+ realistic scenarios and edge cases requiring direct application of ${skillName}.`,
      outcome: `Validated exercise solutions and error log resolving complex ${skillName} problems.`,
    },
    build: {
      title: `Engineer Applied Deliverable Utilizing ${skillName}`,
      objective: `Create an end-to-end work product that directly implements ${skillName} to solve an authentic user or business problem.`,
      outcome: `Fully functional prototype, report, or system demonstrating mastery of ${skillName}.`,
    },
    prove: {
      title: `Publish & Defend Comprehensive ${skillName} Deliverable`,
      objective: `Publicly showcase and explain the architecture, decisions, and outcomes of your ${skillName} work.`,
      outcome: `Documented case study and portfolio demonstration suitable for hiring managers.`,
    },
  };
}

// -------------------------------------------------------------------------
// 3. PERSONALIZED ROADMAP BUILDER
// -------------------------------------------------------------------------

/**
 * Generates an individualized 6-phase roadmap calibrated to:
 * - Specific target career
 * - Exact readiness tier (Low, Moderate, High)
 * - User's prioritized skill gaps
 * - User's background, stream, and educational credentials
 * - Available effort capacity based on experience tier
 */
export function generatePersonalizedRoadmap(
  profile: Profile,
  career: Career,
  matchResult?: CareerMatchResult,
): RoadmapPhase[] {
  const readiness = matchResult?.readiness ?? 50;
  const criticalGaps: string[] = matchResult?.criticalGaps?.length
    ? matchResult.criticalGaps
    : (matchResult?.skillGaps || []).slice(0, 3);
  const strengths: DemonstratedStrength[] = matchResult?.strengthsList || [];

  const primaryGap = criticalGaps[0] || career.skills[0];
  const secondaryGap = criticalGaps[1] || career.skills[1] || career.skills[0];
  const tertiaryGap = criticalGaps[2] || career.skills[2] || career.skills[0];

  const primaryActions = getActionForSkill(primaryGap);
  const secondaryActions = getActionForSkill(secondaryGap);
  const tertiaryActions = getActionForSkill(tertiaryGap);

  // Calibrate effort expectations based on user archetype
  const isStudent = profile.education === "Undergraduate" || profile.education === "High School";
  const isSwitcher =
    profile.education === "Self-Taught" ||
    profile.ageRange === "35–44" ||
    profile.ageRange === "45+";
  const effortPace = isSwitcher
    ? "Intensive Evening Track (~12 hrs/wk)"
    : isStudent
      ? "Semester Sprint Track (~15 hrs/wk)"
      : "Full-Focus Track (~20 hrs/wk)";

  const phases: RoadmapPhase[] = [];

  // =========================================================================
  // PATH A: LOW READINESS (< 55%) — Foundational Bridge to Competency
  // Focus: Prerequisite Literacy → Core Gaps → Guided Practice → Applied Proof
  // =========================================================================
  if (readiness < 55) {
    // Phase 1: Foundational Literacy tailored to academic stream gap
    const streamReason = profile.stream
      ? `Your ${profile.stream} academic background requires foundational bridging into ${career.category} conventions before writing production solutions.`
      : `Initial readiness (${readiness}%) indicates foundational prerequisites in ${career.category} must be locked in first.`;

    phases.push({
      phase: "Phase 1",
      stage: "LEARN",
      title: `Build Foundational Competency in ${primaryGap}`,
      desc: `Establish core theoretical groundings and technical vocabulary. ${streamReason}`,
      objective: primaryActions.learn.objective,
      reason: streamReason,
      expectedOutcome: primaryActions.learn.outcome,
      relevantSkill: primaryGap,
      priority: "Critical",
      estimatedEffort: `3–4 weeks (${effortPace})`,
    });

    // Phase 2: Targeted Primary Skill Learning
    phases.push({
      phase: "Phase 2",
      stage: "LEARN",
      title: `Master Fundamental Mechanics of ${secondaryGap}`,
      desc: `Close critical knowledge gap in ${secondaryGap}. Focus on standard industry workflows and error troubleshooting.`,
      objective: secondaryActions.learn.objective,
      reason: `Identified as a major readiness gap preventing viable entry into ${career.name}.`,
      expectedOutcome: secondaryActions.learn.outcome,
      relevantSkill: secondaryGap,
      priority: "Critical",
      estimatedEffort: `3 weeks (${effortPace})`,
    });

    // Phase 3: Guided Practice & Scenario Drills
    phases.push({
      phase: "Phase 3",
      stage: "PRACTICE",
      title: `Hands-On Scenario Drills in ${primaryGap}`,
      desc: `Transition from passive theory to active problem solving with real-world constraints.`,
      objective: primaryActions.practice.objective,
      reason: `Repetition on realistic datasets/prompts builds diagnostic intuition and speed.`,
      expectedOutcome: primaryActions.practice.outcome,
      relevantSkill: primaryGap,
      priority: "High",
      estimatedEffort: `2–3 weeks (${effortPace})`,
    });

    // Phase 4: Applied Capstone Build
    phases.push({
      phase: "Phase 4",
      stage: "BUILD",
      title: `Engineer Applied Project Solving a Real ${career.category} Problem`,
      desc: `Integrate ${primaryGap} and ${secondaryGap} into a standalone functional capstone deliverable.`,
      objective: primaryActions.build.objective,
      reason: `Employers hire for execution ability; this project provides concrete evidence of ability.`,
      expectedOutcome: primaryActions.build.outcome,
      relevantSkill: primaryGap,
      priority: "High",
      estimatedEffort: `3–4 weeks (${effortPace})`,
    });

    // Phase 5: Public Portfolio & Proof of Work
    phases.push({
      phase: "Phase 5",
      stage: "PROVE",
      title: `Publish Comprehensive Portfolio Case Study & Demonstration`,
      desc: `Package your capstone with architecture diagrams, code documentation, and live walkthrough.`,
      objective: primaryActions.prove.objective,
      reason: `Overcomes credential hesitation (${profile.education || "Unspecified"}) with verifiable public artifacts.`,
      expectedOutcome: primaryActions.prove.outcome,
      relevantSkill: primaryGap,
      priority: "Critical",
      estimatedEffort: `2 weeks (${effortPace})`,
    });

    // Phase 6: Targeted Interview & Entry Preparation
    phases.push({
      phase: "Phase 6",
      stage: "PROVE",
      title: `Prepare Entry-Level ${career.name} Portfolio Defense`,
      desc: `Conduct mock technical screenings, refine elevator pitch, and align resume with demonstrated deliverables.`,
      objective: `Complete 5 technical interview mock runs and refine resume bullet points with quantified project metrics.`,
      reason: `Converts demonstrated technical competency into interview offers and employment confidence.`,
      expectedOutcome: `Polished resume, active LinkedIn/GitHub presence, and vetted responses for 20 common domain interview questions.`,
      relevantSkill: primaryGap,
      priority: "High",
      estimatedEffort: `2 weeks (${effortPace})`,
    });
  }

  // =========================================================================
  // PATH B: MODERATE READINESS (55% – 74%) — Gap Closure & Applied Depth
  // Focus: Targeted Gap Mastery → Advanced Toolchains → Integration → Verification
  // =========================================================================
  else if (readiness < 75) {
    const streamContext = profile.stream
      ? `Bridges domain conventions in ${career.category} tailored to your ${profile.stream} academic background.`
      : "";
    const strengthContext =
      strengths.length > 0
        ? `Leverages your demonstrated strength in ${strengths[0].name} to accelerate through advanced implementations.`
        : `Builds directly on your current ${profile.education || "undergraduate"} competencies.`;

    // Phase 1: Targeted Gap Elimination (Skip generic beginner fluff)
    phases.push({
      phase: "Phase 1",
      stage: "LEARN",
      title: `Close High-Priority Gap in ${primaryGap}`,
      desc: `Skip introductory theory. Focus directly on advanced production standards and architecture. ${strengthContext} ${streamContext}`.trim(),
      objective: primaryActions.learn.objective,
      reason:
        `Targeted sprint resolving the primary skill deficit keeping your readiness at ${readiness}%. ${streamContext}`.trim(),
      expectedOutcome: primaryActions.learn.outcome,
      relevantSkill: primaryGap,
      priority: "Critical",
      estimatedEffort: `2–3 weeks (${effortPace})`,
    });

    // Phase 2: Production Toolchains & Practice
    phases.push({
      phase: "Phase 2",
      stage: "PRACTICE",
      title: `Execute Advanced Practical Scenarios in ${secondaryGap}`,
      desc: `Work through edge cases, stress testing, and real-world system constraints.`,
      objective: secondaryActions.practice.objective,
      reason: `Bridges academic understanding into battle-tested operational capability.`,
      expectedOutcome: secondaryActions.practice.outcome,
      relevantSkill: secondaryGap,
      priority: "High",
      estimatedEffort: `2 weeks (${effortPace})`,
    });

    // Phase 3: Full-Lifecycle Applied Project
    phases.push({
      phase: "Phase 3",
      stage: "BUILD",
      title: `Build Production-Grade System Integrating ${primaryGap} & ${secondaryGap}`,
      desc: `Design and ship an enterprise-grade solution addressing complex customer or technical requirements.`,
      objective: primaryActions.build.objective,
      reason: `Demonstrates full-stack lifecycle competence from scoping to implementation.`,
      expectedOutcome: primaryActions.build.outcome,
      relevantSkill: primaryGap,
      priority: "High",
      estimatedEffort: `3 weeks (${effortPace})`,
    });

    // Phase 4: Secondary Specialization Sprint
    phases.push({
      phase: "Phase 4",
      stage: "BUILD",
      title: `Implement Advanced Module in ${tertiaryGap}`,
      desc: `Add differentiation to your skillset by implementing an advanced feature module in ${tertiaryGap}.`,
      objective: tertiaryActions.build.objective,
      reason: `Separates your candidacy from generic candidates by proving specialized depth.`,
      expectedOutcome: tertiaryActions.build.outcome,
      relevantSkill: tertiaryGap,
      priority: "Medium",
      estimatedEffort: `2–3 weeks (${effortPace})`,
    });

    // Phase 5: Verification & Benchmarking
    phases.push({
      phase: "Phase 5",
      stage: "PROVE",
      title: `Deploy, Benchmark & Document System Case Study`,
      desc: `Host project publicly with automated testing, live endpoints, and performance benchmark documentation.`,
      objective: primaryActions.prove.objective,
      reason: `Provides indisputable verification of system reliability, code cleanliness, and architectural forethought.`,
      expectedOutcome: primaryActions.prove.outcome,
      relevantSkill: primaryGap,
      priority: "Critical",
      estimatedEffort: `2 weeks (${effortPace})`,
    });

    // Phase 6: Industry Positioning & Career Entry
    phases.push({
      phase: "Phase 6",
      stage: "PROVE",
      title: `Position for Mid/Junior ${career.name} Roles with Practitioner Network`,
      desc: `Conduct targeted outreach, participate in domain critiques, and engage in case study walkthroughs.`,
      objective: `Secure 3 peer reviews from working practitioners in ${career.category} and submit applications with tailored portfolio links.`,
      reason: `Direct peer validation maximizes response rates and unlocks non-public referral hiring.`,
      expectedOutcome: `3 practitioner-vetted portfolio reviews, tailored outreach pitch, and completed screening drills.`,
      relevantSkill: primaryGap,
      priority: "High",
      estimatedEffort: `2 weeks (${effortPace})`,
    });
  }

  // =========================================================================
  // PATH C: HIGH READINESS (≥ 75%) — Specialization, Proof & Leadership
  // Skip all beginner material. Focus on edge cases, enterprise systems & defense.
  // =========================================================================
  else {
    const strengthTitle = strengths.length > 0 ? strengths[0].name : "core domain strengths";

    // Phase 1: High-Order Edge Cases & Advanced Architecture
    phases.push({
      phase: "Phase 1",
      stage: "PRACTICE",
      title: `Stress-Test Complex Edge Cases in ${primaryGap}`,
      desc: `Skip beginner and intermediate material. Focus exclusively on fault tolerance, concurrency, and high-load edge conditions.`,
      objective: primaryActions.practice.objective,
      reason: `Your high readiness (${readiness}%) warrants jumping directly to senior-level failure modes and boundary testing.`,
      expectedOutcome: primaryActions.practice.outcome,
      relevantSkill: primaryGap,
      priority: "High",
      estimatedEffort: `2 weeks (${effortPace})`,
    });

    // Phase 2: Enterprise-Scale Production Build
    phases.push({
      phase: "Phase 2",
      stage: "BUILD",
      title: `Engineer Enterprise-Scale Reference Implementation in ${career.name}`,
      desc: `Architect a flagship project integrating ${strengthTitle} with ${primaryGap} and ${secondaryGap}.`,
      objective: primaryActions.build.objective,
      reason: `Flagship demonstration proving you can solve business-critical problems with production rigor.`,
      expectedOutcome: primaryActions.build.outcome,
      relevantSkill: primaryGap,
      priority: "Critical",
      estimatedEffort: `3–4 weeks (${effortPace})`,
    });

    // Phase 3: High-Value Domain Specialization
    phases.push({
      phase: "Phase 3",
      stage: "BUILD",
      title: `Develop Cutting-Edge Specialization in ${secondaryGap}`,
      desc: `Implement modern standards at the frontier of ${career.category} (e.g. automated CI/CD, micro-observability, advanced analytics).`,
      objective: secondaryActions.build.objective,
      reason: `Establishes distinct competitive moat over peers in high-demand specializations.`,
      expectedOutcome: secondaryActions.build.outcome,
      relevantSkill: secondaryGap,
      priority: "High",
      estimatedEffort: `2–3 weeks (${effortPace})`,
    });

    // Phase 4: Open Source Contribution / External Validation
    phases.push({
      phase: "Phase 4",
      stage: "PROVE",
      title: `Submit Industry Contribution or Peer-Reviewed Implementation`,
      desc: `Contribute to recognized ecosystem tooling, open-source repositories, or publish an in-depth technical post-mortem.`,
      objective: `Author an authoritative technical article or merged PR addressing a known bug/feature in the ${career.category} ecosystem.`,
      reason: `External peer verification provides the strongest signal of technical seniority.`,
      expectedOutcome: `Publicly merged contribution or 1,500-word engineering post-mortem cited by community members.`,
      relevantSkill: primaryGap,
      priority: "High",
      estimatedEffort: `2 weeks (${effortPace})`,
    });

    // Phase 5: Executive Defense & System Walkthrough
    phases.push({
      phase: "Phase 5",
      stage: "PROVE",
      title: `Record Architectural System Defense & Technical Deep Dive`,
      desc: `Deliver an unscripted architectural walkthrough explaining tradeoffs, database choices, and failure scenarios.`,
      objective: primaryActions.prove.objective,
      reason: `Simulates high-level systems design interviews and executive stakeholder presentations.`,
      expectedOutcome: primaryActions.prove.outcome,
      relevantSkill: primaryGap,
      priority: "Critical",
      estimatedEffort: `1–2 weeks (${effortPace})`,
    });

    const salaryBand =
      profile.location === "India"
        ? `₹${Math.round(career.salary.mid * 0.12 * 10) / 10} LPA–₹${Math.round(career.salary.senior * 0.18 * 10) / 10}+ LPA`
        : profile.location === "United Kingdom"
          ? `£${Math.round(career.salary.mid * 0.8)}k–£${Math.round(career.salary.senior * 0.8)}k`
          : profile.location === "European Union"
            ? `€${Math.round(career.salary.mid * 0.88)}k–€${Math.round(career.salary.senior * 0.88)}k`
            : `$${career.salary.mid}k–$${career.salary.senior}k`;

    // Phase 6: Senior Role Positioning & Strategic Compensation
    phases.push({
      phase: "Phase 6",
      stage: "PROVE",
      title: `Execute Senior-Tier Role Targeting & Negotiation Strategy`,
      desc: `Target top-quartile compensation bands (${salaryBand}) through structured case defense.`,
      objective: `Target 5 high-impact employers, leverage demonstrated flagship proofs, and conduct reverse-interviewing on tech stack.`,
      reason: `Maximizes compensation and role authority by presenting an undeniable portfolio of production outcomes.`,
      expectedOutcome: `Active pipeline of high-tier interview loops with pre-prepared compensation leverage and architecture decks.`,
      relevantSkill: primaryGap,
      priority: "High",
      estimatedEffort: `2 weeks (${effortPace})`,
    });
  }

  return phases;
}

// -------------------------------------------------------------------------
// 4. CANONICAL DEFAULT ROADMAP (BACKWARDS COMPATIBILITY)
// -------------------------------------------------------------------------
export const DEFAULT_ROADMAP: RoadmapPhase[] = [
  {
    phase: "Phase 1",
    stage: "LEARN",
    title: "Build Foundational Core Skills",
    desc: "Master key concepts, industry terminology, and theoretical mental models.",
    objective:
      "Complete foundational learning track and implement core algorithmic or domain exercises.",
    reason: "Establishes requisite baseline before engaging in applied production work.",
    expectedOutcome:
      "Documented workbook of solved foundational problems and core concept synthesis.",
    relevantSkill: "Foundational Theory",
    priority: "Critical",
    estimatedEffort: "3 weeks (~15 hrs/wk)",
  },
  {
    phase: "Phase 2",
    stage: "PRACTICE",
    title: "Applied Hands-On Drills & Problem Solving",
    desc: "Solve targeted practical scenarios reflecting day-to-day occupational challenges.",
    objective:
      "Execute 20+ realistic problem scenarios with performance and edge case constraints.",
    reason: "Transforms theoretical memory into intuitive operational muscle memory.",
    expectedOutcome:
      "Portfolio repository containing vetted problem solutions and optimization logs.",
    relevantSkill: "Applied Problem Solving",
    priority: "High",
    estimatedEffort: "3 weeks (~15 hrs/wk)",
  },
  {
    phase: "Phase 3",
    stage: "BUILD",
    title: "Engineer End-to-End Capstone Project",
    desc: "Design and implement a complete, standalone deliverable solving an authentic domain problem.",
    objective: "Build a production-grade system or case study from architecture to deployment.",
    reason: "Demonstrates holistic execution capability beyond isolated classroom exercises.",
    expectedOutcome: "Functional product, application, or research paper ready for user testing.",
    relevantSkill: "Full Lifecycle Execution",
    priority: "Critical",
    estimatedEffort: "4 weeks (~15 hrs/wk)",
  },
  {
    phase: "Phase 4",
    stage: "BUILD",
    title: "Develop Advanced Niche Specialization",
    desc: "Deepen expertise in a high-demand sub-domain to differentiate your profile from generalists.",
    objective:
      "Implement specialized features (e.g. security audits, MLOps, deep financial modeling).",
    reason:
      "Competitive differentiation drives higher interview conversion and compensation tiers.",
    expectedOutcome: "Specialized modular feature addition to flagship portfolio piece.",
    relevantSkill: "Domain Specialization",
    priority: "High",
    estimatedEffort: "2–3 weeks (~15 hrs/wk)",
  },
  {
    phase: "Phase 5",
    stage: "PROVE",
    title: "Publish Public Portfolio & Architectural Defense",
    desc: "Curate deliverables into an accessible public case study with benchmarked metrics.",
    objective:
      "Publish live hosted demo, clean source code/documentation, and recorded walkthrough.",
    reason:
      "Verifiable public proof eliminates hiring friction and demonstrates communication clarity.",
    expectedOutcome:
      "Public portfolio site with interactive demonstration and video architecture defense.",
    relevantSkill: "Technical Communication",
    priority: "Critical",
    estimatedEffort: "2 weeks (~15 hrs/wk)",
  },
  {
    phase: "Phase 6",
    stage: "PROVE",
    title: "Career Entry & Senior Positioning",
    desc: "Execute targeted networking, portfolio reviews with practitioners, and technical interview defense.",
    objective:
      "Engage 5 practitioners for feedback and execute structured technical interview preparation.",
    reason: "Converts demonstrated technical competency into competitive job offers.",
    expectedOutcome: "Completed mock interviews, tailored resume, and active referral pipeline.",
    relevantSkill: "Professional Advocacy",
    priority: "High",
    estimatedEffort: "2 weeks (~15 hrs/wk)",
  },
];
