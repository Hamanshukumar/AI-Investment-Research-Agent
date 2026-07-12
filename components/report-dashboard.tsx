"use client";

import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe2,
  LineChart as LineChartIcon,
  Share2,
  ShieldAlert,
  TrendingUp,
  Users,
  XCircle
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, LineChart } from "@/components/charts";
import type { InvestmentReport } from "@/types/investment";
import { cn, formatCurrency, formatNumber, formatPercent } from "@/lib/utils";

export function ReportDashboard({
  report,
  onCopy,
  onDownload,
  onShare
}: {
  report: InvestmentReport;
  onCopy: () => void;
  onDownload: () => void;
  onShare: () => void;
}) {
  const { company, financials, fundamentals, news, decision } = report;

  return (
    <motion.div
      id="report"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Generated {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(report.generatedAt))}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-normal">Investment report</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={onCopy}>
            <Copy className="h-4 w-4" />
            Copy
          </Button>
          <Button type="button" variant="outline" onClick={onShare}>
            <Share2 className="h-4 w-4" />
            Share
          </Button>
          <Button type="button" onClick={onDownload}>
            <Download className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.08fr_0.92fr]">
        <CompanyCard report={report} />
        <RecommendationCard report={report} />
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Metric label="Revenue" value={formatCurrency(financials.revenue, company.currency)} />
        <Metric label="Profit" value={formatCurrency(financials.netIncome, company.currency)} />
        <Metric label="Debt" value={formatCurrency(financials.debt, company.currency)} />
        <Metric label="Cash" value={formatCurrency(financials.cash, company.currency)} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Financial summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Fact label="Market Cap" value={formatCurrency(financials.marketCap, company.currency)} />
            <Fact label="PE Ratio" value={formatNumber(financials.peRatio, false)} />
            <Fact label="EPS" value={formatNumber(financials.eps, false)} />
            <Fact label="Dividend" value={formatPercent(financials.dividendYield)} />
            <Fact label="52-week High" value={formatCurrency(financials.week52High, company.currency, false)} />
            <Fact label="52-week Low" value={formatCurrency(financials.week52Low, company.currency, false)} />
          </CardContent>
        </Card>

        <NewsCard report={report} />
      </div>

      <FundamentalsCard report={report} />

      <div className="grid gap-5 xl:grid-cols-2">
        <ListCard title="Pros" items={decision.pros} tone="green" icon="check" />
        <ListCard title="Cons" items={decision.cons} tone="red" icon="x" />
      </div>

      <div className="grid gap-5 xl:grid-cols-4">
        <ChartCard title="Revenue Growth" className="xl:col-span-2">
          <BarChart data={financials.revenueHistory} currency={company.currency} />
        </ChartCard>
        <ChartCard title="Profit Trend" className="xl:col-span-2">
          <LineChart data={financials.profitHistory} currency={company.currency} />
        </ChartCard>
        <ChartCard title="Stock Performance" className="xl:col-span-2">
          <LineChart data={financials.stockPerformance} currency={company.currency} compactCurrency={false} />
        </ChartCard>
        <ChartCard title="Debt vs Cash" className="xl:col-span-2">
          <BarChart
            data={[
              { label: "Debt", value: financials.debt ?? 0 },
              { label: "Cash", value: financials.cash ?? 0 }
            ]}
            currency={company.currency}
          />
        </ChartCard>
      </div>

      {getVisibleNotes(report.dataQuality.notes).length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/10">
          <CardContent className="flex gap-3 p-5 text-sm text-amber-900 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{getVisibleNotes(report.dataQuality.notes).join(" ")}</p>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}

function getVisibleNotes(notes: string[]) {
  return notes.filter(
    (note) =>
      !note.includes("Request failed") &&
      !note.includes("built-in company profile") &&
      !note.includes("live financial details were unavailable") &&
      !note.includes("live finance source returned partial data")
  );
}

function CompanyCard({ report }: { report: InvestmentReport }) {
  const { company, fundamentals, financials } = report;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
            {company.logoUrl ? (
              <img src={company.logoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <Building2 className="h-8 w-8 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-2xl font-bold tracking-normal">{company.name}</h2>
              <Badge tone="blue">{company.ticker}</Badge>
            </div>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
              {fundamentals.description}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <InlineFact icon={LineChartIcon} label="Industry" value={company.industry} />
              <InlineFact icon={Globe2} label="Country" value={company.country} />
              <InlineFact icon={Building2} label="Market Cap" value={formatCurrency(financials.marketCap, company.currency)} />
              <InlineFact icon={Users} label="Employees" value={formatNumber(fundamentals.employees)} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RecommendationCard({ report }: { report: InvestmentReport }) {
  const { decision } = report;
  const tone = decision.recommendation === "Invest" ? "green" : decision.recommendation === "Hold" ? "amber" : "red";

  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Recommendation</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone={tone} className="text-sm">
                {decision.recommendation}
              </Badge>
              <Badge tone={decision.risk === "Low" ? "green" : decision.risk === "Medium" ? "amber" : "red"}>
                {decision.risk} Risk
              </Badge>
              <Badge tone={decision.futureOutlook === "Bullish" ? "green" : decision.futureOutlook === "Neutral" ? "blue" : "red"}>
                {decision.futureOutlook}
              </Badge>
            </div>
          </div>
          <ConfidenceMeter value={decision.confidence} />
        </div>
        <p className="mt-5 text-sm leading-6 text-muted-foreground">{decision.reasoning}</p>
        <RiskMeter risk={decision.risk} />
      </CardContent>
    </Card>
  );
}

function RiskMeter({ risk }: { risk: InvestmentReport["decision"]["risk"] }) {
  const activeIndex = risk === "Low" ? 0 : risk === "Medium" ? 1 : 2;
  const labels = ["Low", "Medium", "High"];

  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted-foreground">
        <span>Risk meter</span>
        <span>{risk}</span>
      </div>
      <div className="grid h-2 grid-cols-3 gap-1">
        {labels.map((label, index) => (
          <div
            key={label}
            className={cn(
              "rounded-full",
              index <= activeIndex
                ? index === 0
                  ? "bg-emerald-500"
                  : index === 1
                    ? "bg-amber-500"
                    : "bg-red-500"
                : "bg-muted"
            )}
          />
        ))}
      </div>
    </div>
  );
}

function NewsCard({ report }: { report: InvestmentReport }) {
  const { news } = report;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Latest news summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-6 text-muted-foreground">{news.summary}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <ListMini title="Positive developments" items={news.positiveDevelopments} tone="green" />
          <ListMini title="Negative developments" items={news.negativeDevelopments} tone="red" />
        </div>
        {news.items.length > 0 && (
          <div className="space-y-2">
            {news.items.slice(0, 3).map((item) => (
              <a
                key={`${item.title}-${item.source}`}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm transition hover:bg-secondary"
              >
                <span className="line-clamp-1">{item.title}</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function FundamentalsCard({ report }: { report: InvestmentReport }) {
  const { fundamentals } = report;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Business fundamentals</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="grid gap-3 sm:grid-cols-2">
          <Fact label="CEO" value={fundamentals.ceo} />
          <Fact label="Headquarters" value={fundamentals.headquarters} />
          <Fact label="Employees" value={formatNumber(fundamentals.employees)} />
          <Fact label="Competitors" value={fundamentals.competitors.slice(0, 2).join(", ")} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <TagGroup title="Products" items={fundamentals.products} />
          <TagGroup title="Growth strategy" items={fundamentals.growthStrategy} />
        </div>
      </CardContent>
    </Card>
  );
}

function TagGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.slice(0, 5).map((item) => (
          <Badge key={item} tone="neutral">
            {item}
          </Badge>
        ))}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-2xl font-bold tracking-normal">{value}</p>
      </CardContent>
    </Card>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-background/65 p-3">
      <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-semibold">{value}</p>
    </div>
  );
}

function InlineFact({
  icon: Icon,
  label,
  value
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

function ConfidenceMeter({ value }: { value: number }) {
  const circumference = 2 * Math.PI * 38;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90">
        <circle cx="48" cy="48" r="38" className="fill-none stroke-muted" strokeWidth="9" />
        <circle
          cx="48"
          cy="48"
          r="38"
          className="fill-none stroke-primary"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth="9"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold">{value}%</span>
        <span className="text-[10px] font-semibold uppercase text-muted-foreground">confidence</span>
      </div>
    </div>
  );
}

function ListCard({
  title,
  items,
  tone,
  icon
}: {
  title: string;
  items: string[];
  tone: "green" | "red";
  icon: "check" | "x";
}) {
  const Icon = icon === "check" ? CheckCircle2 : XCircle;
  const visibleItems =
    items.length > 0
      ? items
      : [
          tone === "green"
            ? "No clear positive signal was returned from the available inputs."
            : "No clear negative signal was returned from the available inputs."
        ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {visibleItems.map((item) => (
          <div key={item} className="flex gap-3 text-sm leading-6">
            <Icon className={cn("mt-1 h-4 w-4 shrink-0", tone === "green" ? "text-emerald-500" : "text-red-500")} />
            <span>{item}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function ListMini({ title, items, tone }: { title: string; items: string[]; tone: "green" | "red" }) {
  const Icon = tone === "green" ? TrendingUp : ShieldAlert;

  return (
    <div className="rounded-lg border bg-background/65 p-3">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Icon className={cn("h-4 w-4", tone === "green" ? "text-emerald-500" : "text-red-500")} />
        {title}
      </p>
      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
        {items.slice(0, 3).map((item) => (
          <li key={item} className="line-clamp-2">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChartCard({
  title,
  className,
  children
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
