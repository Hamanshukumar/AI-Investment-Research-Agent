"use client";

import type { ChartPoint } from "@/types/investment";
import { formatCurrency, formatNumber } from "@/lib/utils";

export function LineChart({
  data,
  currency,
  compactCurrency = true
}: {
  data: ChartPoint[];
  currency?: string;
  compactCurrency?: boolean;
}) {
  const values = data.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = data
    .map((point, index) => {
      const x = data.length === 1 ? 0 : (index / (data.length - 1)) * 100;
      const y = 100 - ((point.value - min) / range) * 74 - 12;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="h-44 w-full">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-32 w-full overflow-visible">
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
          className="text-primary"
        />
        <polyline
          points={`0,100 ${points} 100,100`}
          fill="currentColor"
          className="text-primary/10"
          stroke="none"
        />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{data[0]?.label}</span>
        <span>
          {currency
            ? formatCurrency(data[data.length - 1]?.value ?? null, currency, compactCurrency)
            : formatNumber(data[data.length - 1]?.value ?? null)}
        </span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

export function BarChart({ data, currency }: { data: ChartPoint[]; currency?: string }) {
  const max = Math.max(...data.map((point) => point.value), 1);

  return (
    <div className="flex h-44 items-end gap-2">
      {data.map((point) => (
        <div key={point.label} className="flex h-full flex-1 flex-col justify-end gap-2">
          <div
            className="min-h-2 rounded-md bg-primary/75"
            style={{ height: `${Math.max(8, (point.value / max) * 100)}%` }}
            title={currency ? formatCurrency(point.value, currency) : formatNumber(point.value)}
          />
          <span className="truncate text-center text-xs text-muted-foreground">{point.label}</span>
        </div>
      ))}
    </div>
  );
}
