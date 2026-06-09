# FuturePath AI — Discover the Future That's Right for You

FuturePath AI is a modern, responsive web application designed to help students, switchers, and dreamers discover personalized career paths, assess their future readiness, and construct tailored growth roadmaps. The application analyzes user profiles—interests, traits, goals, work preferences, and education—and matches them to careers with curated stats (growth, demand, and salary outlook) and learning resources.

---

## 🚀 Key Features

- **Interactive Assessment Form**: Multi-step profiler to capture academic background, interests, personality traits, and career goals.
- **Smart Career Matcher**: Dynamic scoring algorithm matching user parameters against a curated database of modern careers (UX, Product Management, Software Engineering, Entrepreneurship, etc.).
- **Visual Analytics Dashboard**:
  - **Match Score & Stats**: Deep-dive details on each recommended career.
  - **Future Readiness Index**: Breakdown of adaptability, skill depth, alignment, and learning potential.
  - **Milestone Roadmap Tracker**: Track progress across 6 distinct phases from foundational learning to career growth.
  - **Personalized Recommendations**: Dynamic list of books, courses, projects, and certifications tailored to your top matches.
- **Modern Premium Design**: Dark-themed, responsive layout with glassmorphic elements, subtle animations, and smooth transitions powered by TailwindCSS v4 and Framer Motion.

---

## 🛠️ Tech Stack

- **Framework**: [TanStack Start](https://tanstack.com/router/latest/docs/start/overview) (React 19 + TypeScript)
- **Styling**: TailwindCSS v4 & Vanilla CSS
- **Animations**: Framer Motion
- **Data Visualizations**: Recharts
- **Icons**: Lucide React
- **Build Tool**: Vite

---

## 📦 Project Structure

```text
├── src/
│   ├── components/
│   │   ├── futurepath/
│   │   │   ├── Assessment.tsx        # Profile configuration form
│   │   │   ├── CosmicBackground.tsx  # Dynamic interactive background
│   │   │   ├── Hero.tsx              # Welcome screen
│   │   │   ├── Logo.tsx              # Brand identity
│   │   │   ├── Results.tsx           # Dashboard, matching, roadmaps, and stats
│   │   │   ├── Storytelling.tsx      # Core values section
│   │   │   └── primitives.tsx        # UI helpers
│   │   └── ui/                       # Base shadcn/radix components
│   ├── lib/
│   │   └── futurepath/
│   │       ├── data.ts               # Career profiles, scoring, roadmap info
│   │       └── storage.ts            # Local storage helper hooks
│   ├── routes/
│   │   ├── __root.tsx                # App shell & Navigation wrappers
│   │   └── index.tsx                 # Main layout page assembly
│   ├── server.ts                     # SSR Entry
│   ├── start.ts                      # Client Entry
│   └── styles.css                    # Design system & Global CSS
├── package.json                      # Scripts & dependencies
└── tsconfig.json                     # TypeScript configurations
```

---

## ⚙️ Development Setup

Ensure you have [Node.js](https://nodejs.org/) installed (LTS recommended).

### 1. Install Dependencies

Run the following command in the project root:

```bash
npm install
```

### 2. Start the Development Server

Launch the Vite development server:

```bash
npm run dev
```

By default, the server runs on [http://localhost:8080/](http://localhost:8080/).

### 3. Build for Production

To compile and optimize the application for production:

```bash
npm run build
```

### 4. Preview the Production Build

To spin up a local server to preview the built assets:

```bash
npm run preview
```

---

## 🧠 Match & Scoring Logic

The ranking algorithm evaluates matched scores (`20` to `99`) using the following metrics:

- **Interests Overlap** (`+9` per matching interest)
- **Traits Overlap** (`+8` per matching trait)
- **Stream/Category Match** (`+4` alignment)
- **High-Income Goal Match** (`+4` bonus if career senior salary is > $180k)
- **Creativity / Leadership / Innovation Matches** (`+5` or `+4` points based on corresponding traits and categories)
