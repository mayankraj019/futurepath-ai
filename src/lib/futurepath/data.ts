export type Profile = {
  name: string;
  ageRange: string;
  education: string;
  stream: string;
  interests: string[];
  traits: string[];
  workPref: string;
  goals: string[];
};

export const EMPTY_PROFILE: Profile = {
  name: "",
  ageRange: "",
  education: "",
  stream: "",
  interests: [],
  traits: [],
  workPref: "",
  goals: [],
};

export const STREAMS = ["Science","Commerce","Arts","Engineering","Medical","Law","Business","Other"];
export const INTERESTS = ["Technology","Healthcare","Business","Finance","Education","Research","Writing","Design","Marketing","Law","Media","Sports","Leadership","Entrepreneurship"];
export const TRAITS = ["Creative","Analytical","Problem Solver","Leader","Communicator","Organized","Innovative","Empathetic","Strategic","Independent"];
export const WORK_PREFS = ["Remote","Hybrid","Office","Field Work","Flexible"];
export const GOALS = ["High Income","Creativity","Impact","Stability","Leadership","Freedom","Innovation","Work-Life Balance"];
export const AGE_RANGES = ["Under 18","18–24","25–34","35–44","45+"];
export const EDU_LEVELS = ["High School","Undergraduate","Graduate","Postgraduate","Self-Taught"];

export type Career = {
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
};

export const CAREERS: Career[] = [
  { name: "UX Designer", category: "Design", description: "Design intuitive product experiences blending research, visuals, and interaction.", skills: ["Figma","User Research","Prototyping","Visual Design"], salary: { entry: 55, mid: 95, senior: 150 }, growth: 82, demand: "High", outlook: "Strong demand as digital products multiply across industries.", traits: ["Creative","Empathetic","Problem Solver"], interests: ["Design","Technology"] },
  { name: "Product Manager", category: "Business", description: "Lead cross-functional teams to build products users love and businesses need.", skills: ["Strategy","Communication","Analytics","Roadmapping"], salary: { entry: 75, mid: 130, senior: 210 }, growth: 88, demand: "Very High", outlook: "Central role in every modern technology company.", traits: ["Leader","Strategic","Communicator"], interests: ["Leadership","Business","Technology"] },
  { name: "Data Analyst", category: "Technology", description: "Turn raw data into decisions through SQL, dashboards and statistical insight.", skills: ["SQL","Python","Statistics","Visualization"], salary: { entry: 60, mid: 100, senior: 160 }, growth: 90, demand: "Very High", outlook: "Every industry is racing to be data-informed.", traits: ["Analytical","Problem Solver","Organized"], interests: ["Technology","Research","Finance"] },
  { name: "Content Strategist", category: "Media", description: "Shape brand voice and editorial direction across digital touchpoints.", skills: ["Writing","SEO","Storytelling","Editorial"], salary: { entry: 50, mid: 85, senior: 130 }, growth: 70, demand: "High", outlook: "Brands need clarity more than ever.", traits: ["Creative","Communicator","Strategic"], interests: ["Writing","Marketing","Media"] },
  { name: "Software Engineer", category: "Technology", description: "Build the systems and products that power the modern world.", skills: ["TypeScript","Systems Design","Testing","Git"], salary: { entry: 80, mid: 140, senior: 230 }, growth: 92, demand: "Very High", outlook: "Foundational role in the digital economy.", traits: ["Analytical","Problem Solver","Independent"], interests: ["Technology","Research"] },
  { name: "Financial Analyst", category: "Finance", description: "Model markets, evaluate investments, and guide financial decisions.", skills: ["Excel","Modeling","Accounting","Valuation"], salary: { entry: 65, mid: 110, senior: 180 }, growth: 75, demand: "High", outlook: "Stable demand across banking and corporate finance.", traits: ["Analytical","Strategic","Organized"], interests: ["Finance","Business"] },
  { name: "Research Scientist", category: "Research", description: "Push the frontier of knowledge in your domain through rigorous research.", skills: ["Research Methods","Statistics","Writing","Domain Expertise"], salary: { entry: 70, mid: 120, senior: 190 }, growth: 78, demand: "High", outlook: "Critical for healthcare, AI, and climate.", traits: ["Analytical","Independent","Innovative"], interests: ["Research","Healthcare","Technology"] },
  { name: "Entrepreneur", category: "Business", description: "Build a company from zero, solving real problems for real people.", skills: ["Sales","Vision","Resilience","Operations"], salary: { entry: 0, mid: 100, senior: 500 }, growth: 85, demand: "High", outlook: "Lower barriers to starting than ever before.", traits: ["Leader","Innovative","Independent"], interests: ["Entrepreneurship","Leadership","Business"] },
  { name: "Brand Designer", category: "Design", description: "Craft visual identities that make companies unforgettable.", skills: ["Typography","Identity","Illustration","Strategy"], salary: { entry: 50, mid: 90, senior: 140 }, growth: 72, demand: "High", outlook: "Brand is a durable competitive advantage.", traits: ["Creative","Strategic","Communicator"], interests: ["Design","Marketing"] },
  { name: "Doctor", category: "Healthcare", description: "Diagnose, treat and care for patients across specialties.", skills: ["Clinical Reasoning","Empathy","Anatomy","Communication"], salary: { entry: 70, mid: 180, senior: 320 }, growth: 80, demand: "Very High", outlook: "Aging populations sustain long-term demand.", traits: ["Empathetic","Analytical","Problem Solver"], interests: ["Healthcare","Research"] },
  { name: "Lawyer", category: "Law", description: "Advise, advocate and resolve disputes within the legal system.", skills: ["Legal Research","Writing","Negotiation","Argumentation"], salary: { entry: 70, mid: 140, senior: 260 }, growth: 65, demand: "High", outlook: "Specialization in tech and IP law growing fastest.", traits: ["Analytical","Communicator","Strategic"], interests: ["Law","Leadership"] },
  { name: "Educator", category: "Education", description: "Shape minds and futures through teaching and curriculum design.", skills: ["Pedagogy","Communication","Curriculum","Assessment"], salary: { entry: 40, mid: 65, senior: 100 }, growth: 60, demand: "High", outlook: "EdTech is expanding the educator role.", traits: ["Communicator","Empathetic","Organized"], interests: ["Education","Research"] },
];

export const CATEGORIES = Array.from(new Set(CAREERS.map(c => c.category)));

export function scoreCareer(profile: Profile, career: Career): number {
  let score = 50;
  const traitOverlap = career.traits.filter(t => profile.traits.includes(t)).length;
  const intOverlap = career.interests.filter(i => profile.interests.includes(i)).length;
  score += traitOverlap * 8;
  score += intOverlap * 9;
  if (profile.stream && career.category.toLowerCase().includes(profile.stream.toLowerCase())) score += 4;
  if (profile.goals.includes("High Income") && career.salary.senior > 180) score += 4;
  if (profile.goals.includes("Creativity") && (career.category === "Design" || career.category === "Media")) score += 5;
  if (profile.goals.includes("Leadership") && career.traits.includes("Leader")) score += 5;
  if (profile.goals.includes("Innovation") && career.traits.includes("Innovative")) score += 4;
  return Math.min(99, Math.max(20, score));
}

export function rankCareers(profile: Profile) {
  return CAREERS.map(c => ({ career: c, score: scoreCareer(profile, c) }))
    .sort((a,b) => b.score - a.score);
}

export function futureReadinessScore(profile: Profile): number {
  const adapt = profile.traits.includes("Innovative") || profile.traits.includes("Independent") ? 25 : 12;
  const skills = Math.min(25, profile.interests.length * 3);
  const learning = profile.traits.includes("Analytical") || profile.traits.includes("Problem Solver") ? 25 : 14;
  const alignment = Math.min(25, profile.goals.length * 4);
  return Math.min(100, adapt + skills + learning + alignment);
}

export function profileCompleteness(p: Profile): number {
  const fields = [p.name, p.ageRange, p.education, p.stream, p.workPref];
  const filled = fields.filter(Boolean).length;
  const lists = [p.interests, p.traits, p.goals].filter(l => l.length > 0).length;
  return Math.round(((filled + lists) / 8) * 100);
}

export const ROADMAP = [
  { phase: "Phase 1", title: "Build Foundational Skills", desc: "Lock in the basics. Read, take a course, and ship small exercises." },
  { phase: "Phase 2", title: "Gain Practical Experience", desc: "Apply skills to real problems through projects, internships, or freelancing." },
  { phase: "Phase 3", title: "Build Portfolio", desc: "Curate your best work and tell the story behind it." },
  { phase: "Phase 4", title: "Develop Advanced Expertise", desc: "Specialize. Go deeper than your peers in one or two areas." },
  { phase: "Phase 5", title: "Career Entry", desc: "Land your first role with clarity, confidence, and a network." },
  { phase: "Phase 6", title: "Career Growth", desc: "Compound. Mentor others, lead initiatives, and design your next leap." },
];

export function recommendedLearning(career?: Career) {
  const name = career?.name ?? "your path";
  return {
    books: [`Deep Work — Cal Newport`, `So Good They Can't Ignore You — Cal Newport`, `Range — David Epstein`],
    courses: [`Foundations of ${career?.category ?? "your field"}`, `Advanced ${name} Practicum`, `Communication for Professionals`],
    certifications: [`${career?.category ?? "Industry"} Professional Certificate`, `Project Management Essentials`],
    projects: [`Ship a public portfolio piece in ${name}`, `Contribute to an open community project`, `Document a 30-day learning sprint`],
  };
}
