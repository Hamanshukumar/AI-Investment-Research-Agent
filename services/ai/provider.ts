import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";
import { clamp } from "@/lib/utils";
import type {
  AiInvestmentDecision,
  CompanyFundamentals,
  CompanyIdentity,
  FinancialMetrics,
  NewsSummary,
  Recommendation
} from "@/types/investment";

const decisionSchema = z.object({
  recommendation: z.enum(["Invest", "Hold", "Pass"]),
  confidence: z.number().min(0).max(100),
  risk: z.enum(["Low", "Medium", "High"]),
  pros: z.array(z.string()).min(2).max(8),
  cons: z.array(z.string()).min(1).max(8),
  reasoning: z.string().min(80),
  futureOutlook: z.enum(["Bullish", "Neutral", "Bearish"])
});

const parser = StructuredOutputParser.fromZodSchema(decisionSchema);

export interface AiDecisionInput {
  company: CompanyIdentity;
  fundamentals: CompanyFundamentals;
  financials: FinancialMetrics;
  news: NewsSummary;
}

export interface AiDecisionResult {
  decision: AiInvestmentDecision;
  provider: "openai" | "deterministic";
}

export async function generateInvestmentDecision(input: AiDecisionInput): Promise<AiDecisionResult> {
  if (!process.env.OPENAI_API_KEY) {
    return {
      decision: createDeterministicDecision(input),
      provider: "deterministic"
    };
  }

  try {
    const model = new ChatOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      temperature: 0.2
    });

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        [
          "You are an institutional investment research analyst.",
          "Analyze the company using the supplied structured research only.",
          "Return JSON only. Do not include markdown, prose before JSON, or unsupported facts.",
          "If data is missing, explicitly factor that into risk and confidence.",
          "{format_instructions}"
        ].join(" ")
      ],
      [
        "human",
        [
          "Company information:",
          "{company}",
          "",
          "Financial metrics:",
          "{financials}",
          "",
          "Recent news:",
          "{news}",
          "",
          "Business fundamentals:",
          "{fundamentals}"
        ].join("\n")
      ]
    ]);

    const chain = prompt.pipe(model).pipe(parser);
    const parsed = await chain.invoke({
      format_instructions: parser.getFormatInstructions(),
      company: JSON.stringify(input.company, null, 2),
      financials: JSON.stringify(input.financials, null, 2),
      news: JSON.stringify(input.news, null, 2),
      fundamentals: JSON.stringify(input.fundamentals, null, 2)
    });

    return {
      decision: normalizeDecision(parsed),
      provider: "openai"
    };
  } catch {
    return {
      decision: createDeterministicDecision(input),
      provider: "deterministic"
    };
  }
}

function normalizeDecision(decision: AiInvestmentDecision): AiInvestmentDecision {
  return {
    ...decision,
    confidence: Math.round(clamp(decision.confidence, 0, 100)),
    pros: ensurePros(decision.pros, decision.cons).slice(0, 8),
    cons: decision.cons.slice(0, 8)
  };
}

function createDeterministicDecision(input: AiDecisionInput): AiInvestmentDecision {
  const { financials, fundamentals, news, company } = input;
  let score = 50;
  const pros: string[] = [];
  const cons: string[] = [];

  if (financials.revenue && financials.revenue > 0) {
    score += 8;
    pros.push("Revenue base is meaningful and supports business durability.");
  } else {
    score -= 10;
    cons.push("Revenue data is missing, reducing confidence in the analysis.");
  }

  if (financials.netIncome && financials.netIncome > 0) {
    score += 12;
    pros.push("The company is profitable on the latest available data.");
  } else {
    score -= 12;
    cons.push("Profitability is weak or unavailable from the latest data.");
  }

  if (financials.cash && financials.debt && financials.cash > financials.debt * 0.5) {
    score += 10;
    pros.push("Cash position appears supportive relative to debt.");
  } else if (financials.debt && (!financials.cash || financials.debt > financials.cash * 2)) {
    score -= 10;
    cons.push("Debt load looks elevated relative to available cash.");
  }

  if (financials.peRatio && financials.peRatio > 0 && financials.peRatio < 35) {
    score += 8;
    pros.push("Valuation is not extreme based on the available PE ratio.");
  } else if (financials.peRatio && financials.peRatio >= 45) {
    score -= 8;
    cons.push("Valuation looks demanding based on a high PE ratio.");
  }

  const positiveNews = news.items.filter((item) => item.sentiment === "Positive").length;
  const negativeNews = news.items.filter((item) => item.sentiment === "Negative").length;
  score += (positiveNews - negativeNews) * 3;

  if (positiveNews > negativeNews) {
    pros.push("Recent news flow is more positive than negative.");
  }

  if (negativeNews > positiveNews) {
    cons.push("Recent news flow includes more negative than positive signals.");
  }

  if (fundamentals.products.length > 0) {
    pros.push(`Business has identifiable product lines including ${fundamentals.products.slice(0, 2).join(" and ")}.`);
  }

  if (fundamentals.growthStrategy.length > 0) {
    pros.push(`Growth plan includes ${fundamentals.growthStrategy[0].toLowerCase()}.`);
  }

  const normalizedScore = clamp(score, 0, 100);
  const recommendation = getRecommendation(normalizedScore);
  const risk = normalizedScore >= 75 ? "Low" : normalizedScore >= 55 ? "Medium" : "High";

  return {
    recommendation,
    confidence: Math.round(recommendation === "Hold" ? Math.min(normalizedScore, 78) : normalizedScore),
    risk,
    pros: ensurePros(dedupe(pros), cons).slice(0, 6),
    cons: dedupe(cons.length ? cons : ["Investment case depends on continued execution and valuation discipline."]).slice(
      0,
      6
    ),
    reasoning: `${company.name} receives a ${recommendation} rating because the available fundamentals imply a ${risk.toLowerCase()} risk profile. The analysis weighs revenue scale, profitability, balance-sheet resilience, valuation, and recent news flow. Missing or partial data lowers confidence, while stronger profit and cash signals increase it.`,
    futureOutlook: normalizedScore >= 75 ? "Bullish" : normalizedScore >= 55 ? "Neutral" : "Bearish"
  };
}

function ensurePros(pros: string[], cons: string[]) {
  if (pros.length > 0) {
    return pros;
  }

  return [
    "Company profile and market news are available for qualitative review.",
    cons.length > 0
      ? "The report clearly identifies risks, which helps investors decide what to monitor."
      : "No major blocking issue was detected in the available inputs."
  ];
}

function getRecommendation(score: number): Recommendation {
  if (score >= 72) {
    return "Invest";
  }

  if (score >= 48) {
    return "Hold";
  }

  return "Pass";
}

function dedupe(values: string[]) {
  return Array.from(new Set(values));
}
