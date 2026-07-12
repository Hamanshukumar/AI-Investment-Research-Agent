import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { generateInvestmentDecision } from "@/services/ai/provider";
import type {
  AiInvestmentDecision,
  CompanyFundamentals,
  CompanyIdentity,
  FinancialMetrics,
  NewsSummary
} from "@/types/investment";

const ResearchState = Annotation.Root({
  company: Annotation<CompanyIdentity>(),
  fundamentals: Annotation<CompanyFundamentals>(),
  financials: Annotation<FinancialMetrics>(),
  news: Annotation<NewsSummary>(),
  decision: Annotation<AiInvestmentDecision | undefined>(),
  provider: Annotation<"openai" | "deterministic" | undefined>()
});

export async function runInvestmentWorkflow(input: {
  company: CompanyIdentity;
  fundamentals: CompanyFundamentals;
  financials: FinancialMetrics;
  news: NewsSummary;
}) {
  const workflow = new StateGraph(ResearchState)
    .addNode("llmDecision", async (state) => {
      const result = await generateInvestmentDecision({
        company: state.company,
        fundamentals: state.fundamentals,
        financials: state.financials,
        news: state.news
      });

      return {
        decision: result.decision,
        provider: result.provider
      };
    })
    .addEdge(START, "llmDecision")
    .addEdge("llmDecision", END)
    .compile();

  const result = await workflow.invoke({
    ...input,
    decision: undefined,
    provider: undefined
  });

  if (!result.decision || !result.provider) {
    throw new Error("AI workflow did not produce a decision.");
  }

  return {
    decision: result.decision,
    provider: result.provider
  };
}
