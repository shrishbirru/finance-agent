# FinSight — AI Spending Agent

An **agentic AI personal-finance dashboard** that categorizes transactions, detects spending anomalies, and reports trends — then renders it all in a polished, recruiter-ready dashboard.

The analysis is orchestrated as a **LangGraph** agent: a stateful graph that flows through four reasoning nodes (`categorize → detect anomalies → analyze trends → generate insights`). It runs entirely on synthetic data out of the box, with **zero API keys required**, and transparently upgrades to LLM-written insights if you add an OpenAI key.

![FinSight dashboard](docs/dashboard.png)

## Highlights

- **Agentic pipeline (LangGraph.js):** a real `StateGraph` with typed channels and discrete nodes, visualized live in the UI so you can see each step and its latency.
- **Transaction categorization:** merchant/description inference into 12 categories with confidence scoring.
- **Anomaly detection:** a robust median/MAD statistical model that flags unusual charges per category (and a global fallback for sparse categories like travel), with severity levels.
- **Trend reporting:** month-over-month spend, category breakdowns, savings rate, and biggest category movers.
- **AI insights:** plain-English narrative insights — heuristic by default, LLM-powered when an API key is present.
- **Beautiful UI/UX:** dark glassmorphism aesthetic, gradient accents, animated reveals (Framer Motion), and responsive Recharts visualizations.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Agent | LangGraph.js (`@langchain/langgraph`) |
| LLM (optional) | OpenAI via `@langchain/openai` |
| Charts | Recharts |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| Icons | Lucide |

## Architecture

```
src/
├─ app/
│  ├─ api/analyze/route.ts   # runs the agent and returns the analysis JSON
│  └─ page.tsx               # renders the dashboard
├─ lib/
│  ├─ mock-data.ts           # synthetic 6-month transaction generator
│  ├─ categories.ts          # category metadata (colors/emoji)
│  ├─ types.ts               # shared types
│  └─ agent/
│     ├─ graph.ts            # LangGraph StateGraph wiring the nodes together
│     ├─ categorize.ts       # node 1: categorization
│     ├─ anomalies.ts        # node 2: median/MAD anomaly detection
│     ├─ trends.ts           # node 3: trends + summary
│     └─ insights.ts         # node 4: heuristic + optional LLM insights
└─ components/               # dashboard UI (KPIs, charts, panels)
```

The agent graph:

```
START → categorize → detect anomalies → analyze trends → generate insights → END
```

## Getting started

```bash
npm install
npm run dev
# open http://localhost:3000
```

### Optional: LLM-powered insights

The app works fully without any keys. To upgrade the insights step to an LLM:

```bash
cp .env.example .env.local
# then set OPENAI_API_KEY in .env.local
```

The dashboard badge will switch from **Heuristic engine** to **LLM reasoner** automatically.

## Deploy

Deploy in one click with [Vercel](https://vercel.com/new). No environment variables are required for the demo; add `OPENAI_API_KEY` in the Vercel project settings to enable LLM insights.

## Roadmap

- Connect real account data via Plaid
- Budgets & goal tracking
- Forecasting future spend
- Natural-language Q&A over your transactions

---

> Demo uses synthetic transaction data. No real financial accounts are connected.
