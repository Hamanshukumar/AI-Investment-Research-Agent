# AI Investment Research Agent

A production-oriented SaaS-style web application that researches publicly listed companies, combines financial data, business fundamentals, recent news, and AI reasoning, then returns an investment recommendation with confidence, risk, pros, cons, charts, and export actions.

This product is for research and education. It is not financial advice.

## Project Overview

Users enter a company name such as Microsoft, NVIDIA, Infosys, TCS, Apple, Amazon, or Tesla. The app resolves the company, collects market and financial data, fetches recent news, runs a LangGraph/LangChain analysis workflow, and displays a structured report.

Core features:

- Company search with suggestions and recent history
- Real-time-style financial data through Yahoo Finance-compatible public endpoints
- Optional NewsAPI integration
- OpenAI-powered investment analysis with strict JSON output
- Deterministic fallback analysis when `OPENAI_API_KEY` is not configured
- Recommendation, confidence score, risk level, reasoning, outlook, pros, and cons
- Revenue, profit, stock performance, and debt-vs-cash charts
- Dark/light mode
- Copy report, share report, and PDF export
- Friendly loading, error, and partial-data states

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Shadcn-style reusable UI primitives
- Framer Motion
- Lucide Icons
- LangChain.js
- LangGraph.js
- OpenAI GPT models
- jsPDF

## Architecture

```text
User input
  -> app/api/analyze
  -> Company resolver
  -> Financial data service
  -> News service
  -> LangGraph workflow
  -> LangChain prompt + OpenAI JSON parser
  -> Structured investment report
  -> React dashboard
```

The code is designed so the model provider can be swapped later. OpenAI-specific code lives in `services/ai/provider.ts`; the app consumes the normalized `AiInvestmentDecision` contract.

## Folder Structure

```text
app/
  api/analyze/route.ts       API route for investment analysis
  globals.css                Tailwind theme and global styles
  layout.tsx                 App shell and metadata
  page.tsx                   Main client experience

components/
  ui/                        Reusable Shadcn-style primitives
  charts.tsx                 Lightweight SVG charts
  loading-research.tsx       Animated loading state
  report-dashboard.tsx       Result cards and report layout
  theme-toggle.tsx           Dark/light toggle

hooks/
  use-recent-searches.ts     Local recent search history

lib/
  constants.ts               Example companies and ticker hints
  utils.ts                   Formatting and class helpers

services/
  ai/                        LangChain/OpenAI provider and LangGraph workflow
  company-resolver.ts        Company name to ticker resolution
  financial-data.ts          Financial metrics and fundamentals
  news-data.ts               News collection and headline sentiment
  research-agent.ts          End-to-end orchestration

types/
  investment.ts              Shared report and API types

utils/
  report-export.ts           Copy/share/PDF formatting helpers

public/
  hero-market-lab.png        Landing page visual asset
```

## Installation

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Environment Variables

Create `.env.local` from `.env.example`.

```bash
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
NEWS_API_KEY=optional_newsapi_key
```

`OPENAI_API_KEY` enables GPT-powered reasoning. Without it, the application still produces a structured report using the deterministic fallback analyzer.

`NEWS_API_KEY` enables NewsAPI. Without it, the app tries Yahoo Finance-compatible news search.

## How AI Works

The backend builds a structured context object containing:

- Company identity
- Business fundamentals
- Financial metrics
- Recent news
- Data-quality notes

LangChain sends the context to the configured OpenAI model with a strict system prompt. A Zod-backed structured output parser requires this JSON shape:

```json
{
  "recommendation": "Invest",
  "confidence": 91,
  "risk": "Medium",
  "pros": ["Strong revenue growth"],
  "cons": ["High valuation"],
  "reasoning": "Detailed explanation...",
  "futureOutlook": "Bullish"
}
```

The API never intentionally returns free-form AI text to the frontend. It returns a typed `InvestmentReport`.

## LangChain Workflow

The LangGraph workflow is intentionally compact:

```text
START
  -> llmDecision
  -> END
```

Data collection happens before graph invocation so failures can be isolated and represented as data-quality notes. The graph focuses on decision generation and can be expanded later with dedicated nodes for valuation, risk scoring, sector comparison, or multi-agent research.

## Error Handling

Handled states include:

- Empty search
- Invalid or unresolved company
- Financial data provider failure
- News provider failure
- OpenAI API failure
- Network failure
- Partial market data

The UI surfaces friendly messages and keeps the previous report visible when a new request fails.

## Code Quality

The project uses:

- Strict TypeScript
- Reusable components
- Shared domain types
- Async/await
- Environment variables
- Focused service boundaries
- ESLint and Prettier

Useful commands:

```bash
npm run typecheck
npm run lint
npm run build
npm run format
```

## Trade-offs

- Yahoo Finance-compatible endpoints are convenient for development but are not a guaranteed enterprise SLA data source.
- Historical revenue and profit series are estimated when only latest totals are available from public endpoints.
- News sentiment is lightweight keyword classification before the LLM step.
- The deterministic fallback makes the demo usable without keys, but OpenAI reasoning is preferred for production.
- This app does not execute trades or provide personalized financial advice.

## Future Improvements

- Add Financial Modeling Prep, Polygon, Alpha Vantage, or Refinitiv as first-class data adapters
- Add peer comparison and sector-relative valuation
- Add SEC/annual report retrieval and summarization
- Add authentication and saved watchlists
- Add report history in a database
- Add streaming analysis progress
- Add test coverage for service adapters and API routes
- Add portfolio-level risk analysis

## Deployment

Deploy on Vercel or any Node-compatible platform.

For Vercel:

1. Push the repository to GitHub.
2. Import the project into Vercel.
3. Add `OPENAI_API_KEY`, `OPENAI_MODEL`, and optional `NEWS_API_KEY`.
4. Deploy.

The API route uses the Node.js runtime because the LangChain/OpenAI workflow and PDF-related ecosystem are most predictable there.
