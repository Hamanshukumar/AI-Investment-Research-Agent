import type { InvestmentReport } from "@/types/investment";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";

export function reportToText(report: InvestmentReport) {
  const { company, financials, decision, news } = report;

  return [
    `AI Investment Research Agent`,
    `Company: ${company.name} (${company.ticker})`,
    `Recommendation: ${decision.recommendation}`,
    `Confidence: ${decision.confidence}%`,
    `Risk: ${decision.risk}`,
    `Future Outlook: ${decision.futureOutlook}`,
    ``,
    `Reasoning:`,
    decision.reasoning,
    ``,
    `Pros:`,
    ...decision.pros.map((item) => `- ${item}`),
    ``,
    `Cons:`,
    ...decision.cons.map((item) => `- ${item}`),
    ``,
    `Financial Snapshot:`,
    `Revenue: ${formatCurrency(financials.revenue, company.currency)}`,
    `Net Income: ${formatCurrency(financials.netIncome, company.currency)}`,
    `Market Cap: ${formatCurrency(financials.marketCap, company.currency)}`,
    `PE Ratio: ${formatNumber(financials.peRatio, false)}`,
    `EPS: ${formatNumber(financials.eps, false)}`,
    `Dividend Yield: ${formatPercent(financials.dividendYield)}`,
    ``,
    `News Summary:`,
    news.summary
  ].join("\n");
}

export async function downloadReportPdf(report: InvestmentReport) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 44;
  const maxWidth = 508;
  const lines = doc.splitTextToSize(reportToText(report), maxWidth) as string[];
  let y = margin;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("AI Investment Research Agent", margin, y);
  y += 32;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  lines.slice(1).forEach((line) => {
    if (y > 780) {
      doc.addPage();
      y = margin;
    }
    doc.text(line, margin, y);
    y += 15;
  });

  doc.save(`${report.company.ticker}-investment-report.pdf`);
}
