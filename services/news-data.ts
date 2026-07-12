import { DEFAULT_NEWS_ITEMS } from "@/lib/constants";
import { fetchJson } from "@/services/http";
import type { NewsItem, NewsSummary } from "@/types/investment";

interface NewsApiResponse {
  articles?: Array<{
    title?: string;
    source?: { name?: string };
    url?: string;
    publishedAt?: string;
    description?: string;
  }>;
}

interface YahooNewsResponse {
  news?: Array<{
    title?: string;
    publisher?: string;
    link?: string;
    providerPublishTime?: number;
  }>;
}

export interface NewsDataResult {
  news: NewsSummary;
  quality: "live" | "partial" | "estimated";
  notes: string[];
}

export async function getCompanyNews(companyName: string, ticker: string): Promise<NewsDataResult> {
  const notes: string[] = [];

  try {
    const articles = process.env.NEWS_API_KEY
      ? await getNewsApiArticles(companyName)
      : await getYahooNewsArticles(companyName, ticker);

    if (articles.length === 0) {
      throw new Error("No recent news articles found.");
    }

    const positives = articles
      .filter((article) => article.sentiment === "Positive")
      .map((article) => article.title)
      .slice(0, 3);
    const negatives = articles
      .filter((article) => article.sentiment === "Negative")
      .map((article) => article.title)
      .slice(0, 3);

    return {
      news: {
        summary: summarizeHeadlines(articles, companyName),
        positiveDevelopments: positives.length ? positives : ["Recent coverage includes constructive market updates."],
        negativeDevelopments: negatives.length ? negatives : ["No major negative headlines dominated the latest coverage."],
        items: articles.slice(0, DEFAULT_NEWS_ITEMS)
      },
      quality: "live",
      notes
    };
  } catch (error) {
    notes.push(error instanceof Error ? error.message : "News source failed.");
    return {
      news: {
        summary:
          "Recent news could not be fetched in this environment. The recommendation weighs financial fundamentals more heavily.",
        positiveDevelopments: ["No verified positive news found during this request."],
        negativeDevelopments: ["No verified negative news found during this request."],
        items: []
      },
      quality: "estimated",
      notes
    };
  }
}

async function getNewsApiArticles(companyName: string): Promise<NewsItem[]> {
  const endpoint = new URL("https://newsapi.org/v2/everything");
  endpoint.searchParams.set("q", `"${companyName}" stock OR earnings OR revenue OR market`);
  endpoint.searchParams.set("language", "en");
  endpoint.searchParams.set("sortBy", "publishedAt");
  endpoint.searchParams.set("pageSize", String(DEFAULT_NEWS_ITEMS));
  endpoint.searchParams.set("apiKey", process.env.NEWS_API_KEY ?? "");

  const data = await fetchJson<NewsApiResponse>(endpoint.toString());

  return (data.articles ?? [])
    .filter((article) => article.title)
    .map((article) => ({
      title: article.title ?? "Untitled article",
      source: article.source?.name ?? "News",
      url: article.url,
      publishedAt: article.publishedAt,
      sentiment: classifySentiment(`${article.title ?? ""} ${article.description ?? ""}`)
    }));
}

async function getYahooNewsArticles(companyName: string, ticker: string): Promise<NewsItem[]> {
  const data = await fetchJson<YahooNewsResponse>(
    `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(ticker)}&quotesCount=0&newsCount=${DEFAULT_NEWS_ITEMS}`
  );
  const tokens = getRelevanceTokens(companyName, ticker);

  return (data.news ?? [])
    .filter((article) => article.title)
    .filter((article) => isRelevantHeadline(article.title ?? "", tokens))
    .map((article) => ({
      title: article.title ?? "Untitled article",
      source: article.publisher ?? "Yahoo Finance",
      url: article.link,
      publishedAt: article.providerPublishTime
        ? new Date(article.providerPublishTime * 1000).toISOString()
        : undefined,
      sentiment: classifySentiment(article.title ?? "")
    }));
}

function getRelevanceTokens(companyName: string, ticker: string) {
  const words = companyName
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !["inc", "ltd", "limited", "corporation", "company"].includes(word));

  return Array.from(new Set([ticker.toLowerCase().replace(/\..*$/, ""), ...words])).filter(
    (token) => token.length >= 2
  );
}

function isRelevantHeadline(title: string, tokens: string[]) {
  const lower = title.toLowerCase();
  return tokens.some((token) => lower.includes(token));
}

function summarizeHeadlines(articles: NewsItem[], companyName: string) {
  const latest = articles.slice(0, 3).map((article) => article.title);
  return `${companyName} is currently covered around ${latest.join("; ")}. The signal should be interpreted alongside financial quality and valuation.`;
}

function classifySentiment(text: string): NewsItem["sentiment"] {
  const lower = text.toLowerCase();
  const positive = ["beat", "growth", "record", "upgrade", "profit", "surge", "strong", "raises"];
  const negative = ["miss", "lawsuit", "drop", "downgrade", "weak", "fall", "risk", "probe", "loss"];

  const positiveScore = positive.filter((word) => lower.includes(word)).length;
  const negativeScore = negative.filter((word) => lower.includes(word)).length;

  if (positiveScore > negativeScore) {
    return "Positive";
  }

  if (negativeScore > positiveScore) {
    return "Negative";
  }

  return "Neutral";
}
