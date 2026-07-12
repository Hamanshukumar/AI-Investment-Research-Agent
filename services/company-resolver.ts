import { COMPANY_HINTS } from "@/lib/constants";
import { fetchJson } from "@/services/http";
import { getCompanyFallback } from "@/services/company-fallbacks";

interface YahooSearchResponse {
  quotes?: Array<{
    symbol?: string;
    shortname?: string;
    longname?: string;
    quoteType?: string;
    exchDisp?: string;
  }>;
}

export interface ResolvedCompany {
  query: string;
  ticker: string;
  name: string;
  exchange?: string;
}

export async function resolveCompany(companyName: string): Promise<ResolvedCompany> {
  const query = companyName.trim();

  if (!query) {
    throw new Error("Enter a company name to analyze.");
  }

  const normalized = query.toLowerCase();
  const exactFallback = getCompanyFallback(query);
  const hintedTicker = COMPANY_HINTS[normalized];

  if (exactFallback) {
    return {
      query,
      ticker: exactFallback.company.ticker,
      name: exactFallback.company.name,
      exchange: exactFallback.company.exchange
    };
  }

  try {
    const search = await fetchJson<YahooSearchResponse>(
      `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=8&newsCount=0`
    );

    const equity = search.quotes?.find(
      (quote) => quote.symbol && quote.quoteType === "EQUITY" && isRelevantCompanyMatch(query, quote)
    );

    if (equity?.symbol) {
      return {
        query,
        ticker: equity.symbol,
        name: equity.longname ?? equity.shortname ?? query,
        exchange: equity.exchDisp
      };
    }
  } catch {
    // Known companies still work from curated profiles when live search is unavailable.
  }

  if (hintedTicker) {
    return {
      query,
      ticker: hintedTicker,
      name: query,
      exchange: undefined
    };
  }

  throw new Error(
    `I couldn't confirm "${query}" as a publicly listed company. Try the full company name or stock ticker, for example IBM, Apple, Microsoft, TCS, or Infosys.`
  );
}

function isRelevantCompanyMatch(
  query: string,
  quote: {
    symbol?: string;
    shortname?: string;
    longname?: string;
  }
) {
  const normalizedQuery = normalize(query);
  const normalizedSymbol = normalize(quote.symbol ?? "").replace(/\..*$/, "");
  const name = normalize(`${quote.longname ?? ""} ${quote.shortname ?? ""}`);

  if (!normalizedQuery) {
    return false;
  }

  if (normalizedQuery.length <= 6 && normalizedSymbol === normalizedQuery) {
    return true;
  }

  return normalizedQuery
    .split(" ")
    .filter((part) => part.length >= 3)
    .some((part) => name.includes(part));
}

function normalize(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
}
