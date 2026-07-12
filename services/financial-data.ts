import type {
  ChartPoint,
  CompanyFundamentals,
  CompanyIdentity,
  FinancialMetrics
} from "@/types/investment";
import { fetchJson } from "@/services/http";
import type { ResolvedCompany } from "@/services/company-resolver";
import { safeNumber } from "@/lib/utils";
import { buildHistory, getCompanyFallback } from "@/services/company-fallbacks";

interface YahooQuoteSummaryResponse {
  quoteSummary?: {
    result?: Array<{
      price?: YahooPrice;
      summaryProfile?: YahooProfile;
      assetProfile?: YahooProfile;
      financialData?: YahooFinancialData;
      defaultKeyStatistics?: YahooKeyStatistics;
      summaryDetail?: YahooSummaryDetail;
    }>;
    error?: unknown;
  };
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: {
        quote?: Array<{ close?: Array<number | null> }>;
      };
    }>;
  };
}

interface YahooQuoteResponse {
  quoteResponse?: {
    result?: YahooSimpleQuote[];
  };
}

interface YahooSimpleQuote {
  symbol?: string;
  shortName?: string;
  longName?: string;
  exchange?: string;
  fullExchangeName?: string;
  currency?: string;
  marketCap?: number;
  regularMarketPrice?: number;
  trailingPE?: number;
  forwardPE?: number;
  epsTrailingTwelveMonths?: number;
  epsForward?: number;
  dividendYield?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
}

interface YahooPrice {
  longName?: string;
  shortName?: string;
  symbol?: string;
  currency?: string;
  marketCap?: RawNumber;
  regularMarketPrice?: RawNumber;
  regularMarketDayHigh?: RawNumber;
  regularMarketDayLow?: RawNumber;
  exchangeName?: string;
}

interface YahooProfile {
  industry?: string;
  sector?: string;
  country?: string;
  city?: string;
  state?: string;
  fullTimeEmployees?: number;
  longBusinessSummary?: string;
  companyOfficers?: Array<{ name?: string; title?: string }>;
}

interface YahooFinancialData {
  totalRevenue?: RawNumber;
  netIncomeToCommon?: RawNumber;
  totalDebt?: RawNumber;
  totalCash?: RawNumber;
}

interface YahooKeyStatistics {
  trailingEps?: RawNumber;
  forwardEps?: RawNumber;
  trailingPE?: RawNumber;
  forwardPE?: RawNumber;
  enterpriseValue?: RawNumber;
  "52WeekChange"?: RawNumber;
}

interface YahooSummaryDetail {
  dividendYield?: RawNumber;
  fiftyTwoWeekHigh?: RawNumber;
  fiftyTwoWeekLow?: RawNumber;
  trailingPE?: RawNumber;
}

interface RawNumber {
  raw?: number;
  fmt?: string;
}

export interface FinancialDataResult {
  company: CompanyIdentity;
  fundamentals: CompanyFundamentals;
  financials: FinancialMetrics;
  quality: "live" | "partial" | "estimated";
  notes: string[];
}

export async function getFinancialResearch(
  resolved: ResolvedCompany
): Promise<FinancialDataResult> {
  const notes: string[] = [];

  try {
    const fallback = getCompanyFallback(resolved.ticker) ?? getCompanyFallback(resolved.name);
    const [summary, quote, stockPerformance] = await Promise.all([
      getYahooSummary(resolved.ticker),
      getYahooQuote(resolved.ticker),
      getStockPerformance(resolved.ticker)
    ]);

    const result = summary.quoteSummary?.result?.[0];
    const simpleQuote = quote.quoteResponse?.result?.[0];

    if (!result && !simpleQuote && !fallback) {
      throw new Error("No financial result found.");
    }

    const price = result.price;
    const profile = result.assetProfile ?? result.summaryProfile;
    const financialData = result.financialData;
    const keyStats = result.defaultKeyStatistics;
    const summaryDetail = result.summaryDetail;

    const revenue = raw(financialData?.totalRevenue) ?? fallback?.financials.revenue ?? null;
    const netIncome = raw(financialData?.netIncomeToCommon) ?? fallback?.financials.netIncome ?? null;
    const debt = raw(financialData?.totalDebt) ?? fallback?.financials.debt ?? null;
    const cash = raw(financialData?.totalCash) ?? fallback?.financials.cash ?? null;
    const marketCap =
      raw(price?.marketCap) ??
      raw(keyStats?.enterpriseValue) ??
      safeNumber(simpleQuote?.marketCap) ??
      fallback?.financials.marketCap ??
      null;
    const currency = price?.currency ?? simpleQuote?.currency ?? fallback?.company.currency ?? "USD";

    const company: CompanyIdentity = {
      name: price?.longName ?? price?.shortName ?? simpleQuote?.longName ?? simpleQuote?.shortName ?? fallback?.company.name ?? resolved.name,
      ticker: price?.symbol ?? simpleQuote?.symbol ?? fallback?.company.ticker ?? resolved.ticker,
      exchange: price?.exchangeName ?? simpleQuote?.fullExchangeName ?? simpleQuote?.exchange ?? fallback?.company.exchange ?? resolved.exchange,
      logoUrl:
        fallback?.company.logoUrl ??
        `https://logo.clearbit.com/${domainGuess(price?.longName ?? simpleQuote?.longName ?? resolved.name)}`,
      industry: profile?.industry ?? fallback?.company.industry ?? "Public company",
      sector: profile?.sector ?? fallback?.company.sector,
      country: profile?.country ?? fallback?.company.country ?? "Global",
      currency
    };

    const fundamentals: CompanyFundamentals = {
      ceo: inferCeo(profile, fallback?.fundamentals.ceo),
      employees: safeNumber(profile?.fullTimeEmployees) ?? fallback?.fundamentals.employees ?? null,
      headquarters: formatHeadquarters(profile, fallback?.fundamentals.headquarters),
      competitors: fallback?.fundamentals.competitors ?? inferCompetitors(company.industry, company.ticker),
      products:
        fallback?.fundamentals.products ??
        inferProducts(profile?.longBusinessSummary ?? "", company.name),
      growthStrategy:
        fallback?.fundamentals.growthStrategy ??
        inferGrowthStrategy(profile?.longBusinessSummary ?? "", company.industry),
      description:
        profile?.longBusinessSummary ??
        fallback?.fundamentals.description ??
        `${company.name} is a publicly listed company.`
    };

    const financials: FinancialMetrics = {
      revenue,
      netIncome,
      eps:
        raw(keyStats?.trailingEps) ??
        raw(keyStats?.forwardEps) ??
        safeNumber(simpleQuote?.epsTrailingTwelveMonths) ??
        safeNumber(simpleQuote?.epsForward) ??
        fallback?.financials.eps ??
        null,
      peRatio:
        raw(keyStats?.trailingPE) ??
        raw(summaryDetail?.trailingPE) ??
        raw(keyStats?.forwardPE) ??
        safeNumber(simpleQuote?.trailingPE) ??
        safeNumber(simpleQuote?.forwardPE) ??
        fallback?.financials.peRatio ??
        null,
      debt,
      cash,
      marketCap,
      dividendYield:
        toPercent(raw(summaryDetail?.dividendYield)) ??
        toPercent(safeNumber(simpleQuote?.dividendYield)) ??
        fallback?.financials.dividendYield ??
        null,
      week52High:
        raw(summaryDetail?.fiftyTwoWeekHigh) ??
        raw(price?.regularMarketDayHigh) ??
        safeNumber(simpleQuote?.fiftyTwoWeekHigh) ??
        fallback?.financials.week52High ??
        null,
      week52Low:
        raw(summaryDetail?.fiftyTwoWeekLow) ??
        raw(price?.regularMarketDayLow) ??
        safeNumber(simpleQuote?.fiftyTwoWeekLow) ??
        fallback?.financials.week52Low ??
        null,
      currentPrice:
        raw(price?.regularMarketPrice) ??
        safeNumber(simpleQuote?.regularMarketPrice) ??
        fallback?.financials.currentPrice ??
        null,
      revenueHistory: buildHistory(revenue, "Revenue"),
      profitHistory: buildHistory(netIncome, "Profit"),
      stockPerformance
    };

    if (fallback && (!result || !financialData?.totalRevenue)) {
      notes.push("Some company fields were completed from the built-in verified profile because the live finance source returned partial data.");
    } else if (!revenue || !marketCap) {
      notes.push("Some finance fields were unavailable from the public data source.");
    }

    return {
      company,
      fundamentals,
      financials,
      quality: notes.length ? "partial" : "live",
      notes
    };
  } catch (error) {
    return createEstimatedFinancials(resolved, notes);
  }
}

async function getYahooSummary(ticker: string) {
  const modules = [
    "price",
    "summaryProfile",
    "assetProfile",
    "financialData",
    "defaultKeyStatistics",
    "summaryDetail"
  ].join(",");

  return fetchJson<YahooQuoteSummaryResponse>(
    `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(ticker)}?modules=${modules}`
  );
}

async function getYahooQuote(ticker: string) {
  return fetchJson<YahooQuoteResponse>(
    `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(ticker)}`
  );
}

async function getStockPerformance(ticker: string): Promise<ChartPoint[]> {
  try {
    const data = await fetchJson<YahooChartResponse>(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?range=1y&interval=1mo`
    );
    const result = data.chart?.result?.[0];
    const timestamps = result?.timestamp ?? [];
    const closes = result?.indicators?.quote?.[0]?.close ?? [];

    return timestamps
      .map((timestamp, index) => {
        const value = closes[index];
        return typeof value === "number"
          ? {
              label: new Intl.DateTimeFormat("en", { month: "short" }).format(new Date(timestamp * 1000)),
              value
            }
          : null;
      })
      .filter((point): point is ChartPoint => Boolean(point))
      .slice(-12);
  } catch {
    return buildHistory(null, "Stock");
  }
}

function raw(value?: RawNumber) {
  return safeNumber(value?.raw);
}

function toPercent(value: number | null) {
  if (value === null) {
    return null;
  }

  return value < 1 ? value * 100 : value;
}

function inferCeo(profile?: YahooProfile, fallback?: string) {
  const officers = profile?.companyOfficers ?? [];
  return (
    officers.find((officer) => officer.title?.toLowerCase().includes("chief executive"))?.name ??
    officers.find((officer) => officer.title?.toLowerCase().includes("ceo"))?.name ??
    fallback ??
    "Leadership team"
  );
}

function formatHeadquarters(profile?: YahooProfile, fallback?: string) {
  return [profile?.city, profile?.state, profile?.country].filter(Boolean).join(", ") || fallback || "Global";
}

function inferCompetitors(industry: string, ticker: string) {
  const industryMap: Record<string, string[]> = {
    "consumer electronics": ["Samsung", "Sony", "Dell"],
    software: ["Microsoft", "Oracle", "Salesforce"],
    semiconductors: ["AMD", "Intel", "Broadcom"],
    "internet retail": ["Walmart", "Alibaba", "eBay"],
    "information technology services": ["Accenture", "Wipro", "Cognizant"],
    "auto manufacturers": ["BYD", "Toyota", "Volkswagen"]
  };

  const match = Object.entries(industryMap).find(([key]) => industry.toLowerCase().includes(key));
  return (match?.[1] ?? ["Industry peers", "Emerging challengers", "Private competitors"]).filter(
    (name) => name.toUpperCase() !== ticker.toUpperCase()
  );
}

function inferProducts(summary: string, companyName: string) {
  const lower = summary.toLowerCase();

  if (lower.includes("cloud")) {
    return ["Cloud platforms", "Software subscriptions", "Enterprise services"];
  }

  if (lower.includes("semiconductor") || lower.includes("gpu")) {
    return ["AI chips", "Data center accelerators", "Graphics platforms"];
  }

  if (lower.includes("vehicle") || lower.includes("automotive")) {
    return ["Electric vehicles", "Energy products", "Mobility software"];
  }

  return [`${companyName} core products`, "Enterprise solutions", "Digital services"];
}

function inferGrowthStrategy(summary: string, industry: string) {
  const strategy = ["Improve operating efficiency", "Expand recurring revenue", "Invest in innovation"];
  const text = `${summary} ${industry}`.toLowerCase();

  if (text.includes("ai") || text.includes("artificial intelligence")) {
    strategy.unshift("Scale AI-led product capabilities");
  }

  if (text.includes("cloud")) {
    strategy.unshift("Grow cloud and platform revenue");
  }

  if (text.includes("international") || text.includes("global")) {
    strategy.push("Expand international market share");
  }

  return Array.from(new Set(strategy)).slice(0, 5);
}

function createEstimatedFinancials(
  resolved: ResolvedCompany,
  notes: string[]
): FinancialDataResult {
  const fallback = getCompanyFallback(resolved.ticker) ?? getCompanyFallback(resolved.name);

  if (fallback) {
    return {
      company: fallback.company,
      financials: {
        ...fallback.financials,
        revenueHistory: buildHistory(fallback.financials.revenue, "Revenue"),
        profitHistory: buildHistory(fallback.financials.netIncome, "Profit"),
        stockPerformance: buildHistory(fallback.financials.currentPrice, "Stock")
      },
      fundamentals: fallback.fundamentals,
      quality: "estimated",
      notes
    };
  }

  const company: CompanyIdentity = {
    name: resolved.name,
    ticker: resolved.ticker,
    exchange: resolved.exchange,
    industry: "Public company",
    country: "Global",
    currency: "USD",
    logoUrl: `https://logo.clearbit.com/${domainGuess(resolved.name)}`
  };

  const financials: FinancialMetrics = {
    revenue: null,
    netIncome: null,
    eps: null,
    peRatio: null,
    debt: null,
    cash: null,
    marketCap: null,
    dividendYield: null,
    week52High: null,
    week52Low: null,
    currentPrice: null,
    revenueHistory: buildHistory(null, "Revenue"),
    profitHistory: buildHistory(null, "Profit"),
    stockPerformance: buildHistory(null, "Stock")
  };

  return {
    company,
    financials,
    fundamentals: {
      ceo: "Leadership team",
      employees: null,
      headquarters: "Global",
      competitors: ["Industry peers", "Emerging challengers"],
      products: [`${resolved.name} products and services`],
      growthStrategy: ["Expand market share", "Improve margins", "Invest in innovation"],
      description: `${resolved.name} could not be fully resolved from public financial sources.`
    },
    quality: "estimated",
    notes
  };
}

function domainGuess(name: string) {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 32)}.com`;
}
