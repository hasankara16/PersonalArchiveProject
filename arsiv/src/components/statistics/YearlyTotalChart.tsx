"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useYearlyTotals } from "@/hooks/useStats";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "./chartTheme";

export function YearlyTotalChart() {
  const { data, isLoading } = useYearlyTotals();

  if (isLoading) return <ChartSkeleton />;
  if (!data || data.length === 0) return <ChartEmpty />;

  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">
        Yıllara Göre Toplam
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis
              dataKey="year"
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border-default)" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value: string) => CATEGORY_LABELS[value] ?? value}
              wrapperStyle={{ fontSize: 11 }}
            />
            <Line type="monotone" dataKey="books" stroke={CATEGORY_COLORS.books} strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="movies" stroke={CATEGORY_COLORS.movies} strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="series" stroke={CATEGORY_COLORS.series} strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="anime" stroke={CATEGORY_COLORS.anime} strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="writings" stroke={CATEGORY_COLORS.writings} strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface YearlyTooltipEntry {
  dataKey: string;
  value: number;
  stroke: string;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: YearlyTooltipEntry[]; label?: string }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-bg-elevated border border-border rounded-card px-3 py-2 shadow-lg">
      <p className="text-xs font-display text-text-primary mb-1">{label}</p>
      {payload
        .filter((p) => p.value > 0)
        .map((p) => (
          <div key={p.dataKey} className="flex items-center gap-2 text-xs">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: p.stroke }}
            />
            <span className="text-text-secondary">
              {CATEGORY_LABELS[p.dataKey]}:
            </span>
            <span className="text-text-primary font-mono">{p.value}</span>
          </div>
        ))}
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <div className="h-4 bg-bg-elevated rounded animate-pulse w-1/3 mb-4" />
      <div className="h-64 bg-bg-elevated rounded animate-pulse" />
    </div>
  );
}

function ChartEmpty() {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">
        Yıllara Göre Toplam
      </h3>
      <div className="h-64 flex items-center justify-center text-sm text-text-muted">
        Henüz yeterli veri yok.
      </div>
    </div>
  );
}
