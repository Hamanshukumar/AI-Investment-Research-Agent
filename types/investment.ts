export type Recommendation = "Invest" | "Hold" | "Pass";
export type RiskLevel = "Low" | "Medium" | "High";
export type FutureOutlook = "Bullish" | "Neutral" | "Bearish";

export interface CompanyIdentity {
  name: string;
  ticker: string;
  exchange?: string;
  logoUrl?: string;
  industry: string;
  sector?: string;
  country: string;
  currency: string;
}

export interface FinancialMetrics {
  revenue: number | null;
  netIncome: number | null;
  eps: number | null;
  peRatio: number | null;
  debt: number | null;
  cash: number | null;
  marketCap: number | null;
  dividendYield: number | null;
  week52High: number | null;
  week52Low: number | null;
  currentPrice: number | null;
  revenueHistory: ChartPoint[];
  profitHistory: ChartPoint[];
  stockPerformance: ChartPoint[];
}

export interface CompanyFundamentals {
  ceo: string;
  employees: number | null;
  headquarters: string;
  competitors: string[];
  products: string[];
  growthStrategy: string[];
  description: string;
}

export interface NewsItem {
  title: string;
  source: string;
  url?: string;
  publishedAt?: string;
  sentiment: "Positive" | "Neutral" | "Negative";
}

export interface NewsSummary {
  summary: string;
  positiveDevelopments: string[];
  negativeDevelopments: string[];
  items: NewsItem[];
}

export interface AiInvestmentDecision {
  recommendation: Recommendation;
  confidence: number;
  risk: RiskLevel;
  pros: string[];
  cons: string[];
  reasoning: string;
  futureOutlook: FutureOutlook;
}

export interface InvestmentReport {
  generatedAt: string;
  query: string;
  company: CompanyIdentity;
  fundamentals: CompanyFundamentals;
  financials: FinancialMetrics;
  news: NewsSummary;
  decision: AiInvestmentDecision;
  dataQuality: {
    financials: "live" | "partial" | "estimated";
    news: "live" | "partial" | "estimated";
    ai: "openai" | "deterministic";
    notes: string[];
  };
}

export interface ChartPoint {
  label: string;
  value: number;
}

export interface AnalyzeRequest {
  companyName: string;
}

export interface AnalyzeResponse {
  report: InvestmentReport;
}

export interface ApiErrorResponse {
  error: string;
  details?: string;
}
