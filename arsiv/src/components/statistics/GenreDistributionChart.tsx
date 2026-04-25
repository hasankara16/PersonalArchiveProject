"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useGenreDistribution } from "@/hooks/useStats";
import { GENRE_COLORS } from "./chartTheme";

interface GenreDistributionChartProps {
  year: number;
  table: "books" | "movies" | "series" | "anime";
  title: string;
}

export function GenreDistributionChart({
  year,
  table,
  title,
}: GenreDistributionChartProps) {
  const { data, isLoading } = useGenreDistribution(year, table);

  if (isLoading) return <ChartSkeleton title={title} />;
  if (!data || data.length === 0) return <ChartEmpty title={title} />;

  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">{title}</h3>
      <div className="flex items-center gap-4">
        {/* Pasta grafik */}
        <div className="w-32 h-32 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="genre"
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={55}
                strokeWidth={1}
                stroke="var(--bg-surface)"
              >
                {data.map((_, i) => (
                  <Cell
                    key={i}
                    fill={GENRE_COLORS[i % GENRE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip total={total} />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex-1 min-w-0 space-y-1 max-h-32 overflow-y-auto">
          {data.slice(0, 8).map((item, i) => (
            <div key={item.genre} className="flex items-center gap-2 text-xs">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: GENRE_COLORS[i % GENRE_COLORS.length] }}
              />
              <span className="text-text-secondary truncate">{item.genre}</span>
              <span className="text-text-muted font-mono ml-auto shrink-0">
                {item.count}
              </span>
            </div>
          ))}
          {data.length > 8 && (
            <div className="text-xs text-text-muted">
              +{data.length - 8} tür daha
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, total }: { active?: boolean; payload?: { name: string; value: number }[]; total: number }) {
  if (!active || !payload?.length) return null;

  const item = payload[0];
  const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;

  return (
    <div className="bg-bg-elevated border border-border rounded-card px-3 py-2 shadow-lg">
      <p className="text-xs text-text-primary">{item.name}</p>
      <p className="text-xs text-text-muted font-mono">
        {item.value} (%{pct})
      </p>
    </div>
  );
}

function ChartSkeleton({ title }: { title: string }) {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">{title}</h3>
      <div className="flex items-center gap-4">
        <div className="w-32 h-32 rounded-full bg-bg-elevated animate-pulse" />
        <div className="flex-1 space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-3 bg-bg-elevated rounded animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

function ChartEmpty({ title }: { title: string }) {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">{title}</h3>
      <div className="h-32 flex items-center justify-center text-sm text-text-muted">
        Veri yok.
      </div>
    </div>
  );
}
