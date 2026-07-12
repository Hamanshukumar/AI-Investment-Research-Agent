"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, Building2, Search, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";
import { LoadingResearch } from "@/components/loading-research";
import { ReportDashboard } from "@/components/report-dashboard";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EXAMPLE_COMPANIES } from "@/lib/constants";
import { useRecentSearches } from "@/hooks/use-recent-searches";
import { downloadReportPdf, reportToText } from "@/utils/report-export";
import type { AnalyzeResponse, ApiErrorResponse, InvestmentReport } from "@/types/investment";

export default function Home() {
  const [companyName, setCompanyName] = useState("");
  const [report, setReport] = useState<InvestmentReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const { recentSearches, addRecentSearch } = useRecentSearches();

  const suggestions = useMemo(() => {
    const query = companyName.trim().toLowerCase();
    if (!query) {
      return [];
    }

    return EXAMPLE_COMPANIES.filter((company) => company.toLowerCase().includes(query)).slice(0, 4);
  }, [companyName]);

  async function analyze(search = companyName) {
    const cleanSearch = search.trim();
    if (!cleanSearch) {
      setError("Enter a company name before starting the analysis.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setCompanyName(cleanSearch);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName: cleanSearch })
      });
      const payload = (await response.json()) as AnalyzeResponse | ApiErrorResponse;

      if (!response.ok || "error" in payload) {
        throw new Error("error" in payload ? payload.error : "Analysis failed.");
      }

      setReport(payload.report);
      addRecentSearch(cleanSearch);
      showToast("Report generated");
      window.setTimeout(() => document.getElementById("report")?.scrollIntoView({ behavior: "smooth" }), 120);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Network failure while analyzing the company.");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyReport() {
    if (!report) {
      return;
    }

    await navigator.clipboard.writeText(reportToText(report));
    showToast("Report copied");
  }

  async function shareReport() {
    if (!report) {
      return;
    }

    const text = reportToText(report);
    if ("share" in navigator) {
      await navigator.share({
        title: `${report.company.name} Investment Report`,
        text
      });
      return;
    }

    await navigator.clipboard.writeText(text);
    showToast("Share text copied");
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2500);
  }

  return (
    <main className="min-h-screen overflow-hidden">
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <img
          src="/hero-market-lab.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          aria-hidden="true"
        />
        <div className="hero-image-overlay absolute inset-0" />
        <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10 ring-1 ring-white/20">
              <Sparkles className="h-5 w-5 text-emerald-300" />
            </div>
            <span className="text-sm font-semibold uppercase tracking-normal">AI Investment Research Agent</span>
          </div>
          <ThemeToggle />
        </header>

        <div className="relative z-10 mx-auto grid min-h-[660px] max-w-7xl items-center gap-10 px-5 pb-16 pt-12 lg:grid-cols-[0.95fr_1.05fr]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-3xl"
          >
            <Badge tone="green" className="bg-emerald-400/20 text-emerald-100">
              Real-time research workflow
            </Badge>
            <h1 className="mt-5 max-w-4xl text-balance text-5xl font-bold tracking-normal sm:text-6xl lg:text-7xl">
              AI Investment Research Agent
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
              Analyze any company using AI-powered financial research and receive investment recommendations.
            </p>

            <form
              className="mt-8 max-w-2xl"
              onSubmit={(event) => {
                event.preventDefault();
                void analyze();
              }}
            >
              <div className="glass-panel rounded-lg p-2 shadow-soft">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={companyName}
                      onChange={(event) => setCompanyName(event.target.value)}
                      placeholder="Enter company name..."
                      className="h-14 border-white/10 bg-white/95 pl-12 text-slate-950 placeholder:text-slate-500"
                    />
                    {suggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-20 overflow-hidden rounded-lg border bg-white text-slate-950 shadow-xl">
                        {suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => void analyze(suggestion)}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-slate-100"
                          >
                            <Building2 className="h-4 w-4 text-slate-500" />
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button type="submit" disabled={isLoading} className="h-14 px-6">
                    Analyze
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-6 space-y-4">
              <CompanyPills title="Recent searches" companies={recentSearches} onPick={(name) => void analyze(name)} />
              <CompanyPills title="Example companies" companies={EXAMPLE_COMPANIES} onPick={(name) => void analyze(name)} />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="relative bg-background px-5 py-8 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-5">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <Card className="border-red-500/30 bg-red-500/10 p-4 text-red-700 dark:text-red-300">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                    <p className="text-sm font-medium">{error}</p>
                    <button
                      type="button"
                      onClick={() => setError(null)}
                      className="ml-auto rounded-md p-1 hover:bg-red-500/10"
                      aria-label="Dismiss error"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              </motion.div>
            )}

            {isLoading && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <LoadingResearch />
              </motion.div>
            )}
          </AnimatePresence>

          {report && (
            <ReportDashboard
              report={report}
              onCopy={() => void copyReport()}
              onShare={() => void shareReport()}
              onDownload={() => void downloadReportPdf(report)}
            />
          )}
        </div>
      </section>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 right-5 z-50 rounded-lg border bg-card px-4 py-3 text-sm font-semibold shadow-soft"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function CompanyPills({
  title,
  companies,
  onPick
}: {
  title: string;
  companies: string[];
  onPick: (name: string) => void;
}) {
  if (companies.length === 0) {
    return null;
  }

  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-normal text-slate-300">{title}</p>
      <div className="flex flex-wrap gap-2">
        {companies.map((company) => (
          <button
            key={company}
            type="button"
            onClick={() => onPick(company)}
            className="rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            {company}
          </button>
        ))}
      </div>
    </div>
  );
}
