# Proofbook

**AI shouldn't replace thinking. It should train it.**

Proofbook is a cognitive coaching workspace that guides you through STEM problems with questions, not answers. Instead of giving you solutions, it helps you build better reasoning through structured thinking, visual concept mapping, and Socratic mentorship.

## Concept

Most AI study tools are answer machines — you ask, they respond, you stop thinking. Proofbook is the opposite:

- You work through problems in a **Research Log** (structured notebook with Observations, Hypothesis, Unknowns, Experiments, Reasoning, Conclusion, Reflection)
- Your thinking is visualized in real time as a **branching concept graph**
- The **Research Mentor** annotates your reasoning like margin notes in a paper — questions, challenges, and observations
- A **Hint Meter** provides progressive nudges when you're stuck (5 levels, never the answer)
- When you finish, you get a **Thinking Profile** — a cinematic breakdown of your cognitive strengths and blind spots

## Built With

- **Next.js 16** (App Router, Turbopack)
- **TypeScript**
- **TailwindCSS** (v4)
- **Gemini 2.0 Flash** (via `@google/generative-ai`)
- **shadcn/ui** (ScrollArea)
- Local storage (no database required — Supabase configured as optional fallback)

## Getting Started

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Gemini API key:

```
GEMINI_API_KEY=your_key_here
```

Then:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and choose a challenge.

## Project Structure

```
src/
  app/
    page.tsx              Landing page with challenge explorer
    workspace/[id]/page.tsx  Main thinking workspace (3-column layout)
    history/page.tsx      Session history
    api/                  Server-side Gemini proxy routes
  components/
    scratchpad/           Research Log (7-section notebook)
    workspace/            Thinking Map, Reasoning Path, Problem Panel,
                          Thinking Partner, Status Bar, Hint Meter
    replay/               Cognitive Mirror, Thinking Replay
    layout/               Navigation
  lib/
    prompts/              System prompts for Gemini (coach, hint, evaluation)
    gemini/               API client
    challenges.ts         9 STEM challenges
  types/                  TypeScript types
```

## Challenges

Proofbook ships with nine STEM challenges across five categories:

- **Mathematics** — The Enzyme Reaction, The Missing Number
- **Physics** — The Falling Object, The Lever Paradox
- **Programming** — The Recursive Function, The Database Query
- **Engineering** — The Bridge Design, The Circuit Puzzle
- **Biology** — The Cell Diffusion

## Credits

Built by [thetalhachy](https://github.com/thetalhachy).
