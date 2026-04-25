"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useRatingDistribution } from "@/hooks/useStats";

interface RatingDistributionChartProps {
  year: number;
  table: "books" | "movies" | "series" | "anime";
  title: string;
  color: string;
}

export function RatingDistributionChart({
  year,
  table,
  title,
  color,
}: RatingDistributionChartProps) {
  const { data, isLoading } = useRatingDistribution(year, table);

  if (isLoading) return <ChartSkeleton title={title} />;
  if (!data || data.every((d) => d.count === 0)) return <ChartEmpty title={title} />;

  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">{title}</h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barCategoryGap="25%">
            <XAxis
              dataKey="range"
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border-default)" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={20}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--bg-elevated)", opacity: 0.4 }} />
            <Bar dataKey="count" fill={color} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-bg-elevated border border-border rounded-card px-3 py-2 shadow-lg">
      <p className="text-xs text-text-primary">Puan: {label}</p>
      <p className="text-xs text-text-muted font-mono">{payload[0].value} içerik</p>
    </div>
  );
}

function ChartSkeleton({ title }: { title: string }) {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">{title}</h3>
      <div className="h-40 bg-bg-elevated rounded animate-pulse" />
    </div>
  );
}

function ChartEmpty({ title }: { title: string }) {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">{title}</h3>
      <div className="h-40 flex items-center justify-center text-sm text-text-muted">
        Puan verisi yok.
      </div>
    </div>
  );
}
