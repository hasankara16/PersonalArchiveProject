"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useMonthlyActivity } from "@/hooks/useStats";
import { CATEGORY_COLORS, CATEGORY_LABELS, MONTH_LABELS } from "./chartTheme";

interface MonthlyActivityChartProps {
  year: number;
}

export function MonthlyActivityChart({ year }: MonthlyActivityChartProps) {
  const { data, isLoading } = useMonthlyActivity(year);

  if (isLoading) return <ChartSkeleton />;
  if (!data || data.every((d) => d.books + d.movies + d.series + d.anime + d.writings === 0)) {
    return <ChartEmpty />;
  }

  const chartData = data.map((d) => ({
    ...d,
    name: MONTH_LABELS[d.month - 1],
  }));

  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">
        Aylık Aktivite
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="20%">
            <XAxis
              dataKey="name"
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
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--bg-elevated)", opacity: 0.4 }} />
            <Legend
              formatter={(value: string) => CATEGORY_LABELS[value] ?? value}
              wrapperStyle={{ fontSize: 11, color: "var(--text-secondary)" }}
            />
            <Bar dataKey="books" stackId="a" fill={CATEGORY_COLORS.books} radius={[0, 0, 0, 0]} />
            <Bar dataKey="movies" stackId="a" fill={CATEGORY_COLORS.movies} />
            <Bar dataKey="series" stackId="a" fill={CATEGORY_COLORS.series} />
            <Bar dataKey="anime" stackId="a" fill={CATEGORY_COLORS.anime} />
            <Bar dataKey="writings" stackId="a" fill={CATEGORY_COLORS.writings} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface TooltipEntry {
  dataKey: string;
  value: number;
  fill: string;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipEntry[]; label?: string }) {
  if (!active || !payload?.length) return null;

  const total = payload.reduce((sum, p) => sum + (p.value ?? 0), 0);

  return (
    <div className="bg-bg-elevated border border-border rounded-card px-3 py-2 shadow-lg">
      <p className="text-xs font-display text-text-primary mb-1">{label}</p>
      {payload
        .filter((p) => p.value > 0)
        .map((p) => (
          <div key={p.dataKey} className="flex items-center gap-2 text-xs">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: p.fill }}
            />
            <span className="text-text-secondary">
              {CATEGORY_LABELS[p.dataKey]}:
            </span>
            <span className="text-text-primary font-mono">{p.value}</span>
          </div>
        ))}
      {total > 0 && (
        <div className="border-t border-border mt-1 pt-1 text-xs text-text-muted font-mono">
          Toplam: {total}
        </div>
      )}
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
        Aylık Aktivite
      </h3>
      <div className="h-64 flex items-center justify-center text-sm text-text-muted">
        Bu yıl için aktivite verisi yok.
      </div>
    </div>
  );
}
