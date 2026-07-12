import { resolveCompany } from "@/services/company-resolver";
import { getFinancialResearch } from "@/services/financial-data";
import { getCompanyNews } from "@/services/news-data";
import { runInvestmentWorkflow } from "@/services/ai/langgraph-workflow";
import type { InvestmentReport } from "@/types/investment";

export async function analyzeInvestment(companyName: string): Promise<InvestmentReport> {
  const resolved = await resolveCompany(companyName);
  const financialResult = await getFinancialResearch(resolved);
  const newsResult = await getCompanyNews(financialResult.company.name, financialResult.company.ticker);
  const aiResult = await runInvestmentWorkflow({
    company: financialResult.company,
    fundamentals: financialResult.fundamentals,
    financials: financialResult.financials,
    news: newsResult.news
  });

  return {
    generatedAt: new Date().toISOString(),
    query: resolved.query,
    company: financialResult.company,
    fundamentals: financialResult.fundamentals,
    financials: financialResult.financials,
    news: newsResult.news,
    decision: aiResult.decision,
    dataQuality: {
      financials: financialResult.quality,
      news: newsResult.quality,
      ai: aiResult.provider,
      notes: [...financialResult.notes, ...newsResult.notes]
    }
  };
}
