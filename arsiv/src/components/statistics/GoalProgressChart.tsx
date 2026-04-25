"use client";

import { useGoal, useGoalProgress } from "@/hooks/useGoals";
import { BookOpen, Film, Tv, Sparkles, PenLine } from "lucide-react";

interface GoalProgressChartProps {
  year: number;
}

const categories = [
  { key: "book_goal" as const, progressKey: "books" as const, label: "Kitap", icon: BookOpen, color: "#C8922A" },
  { key: "movie_goal" as const, progressKey: "movies" as const, label: "Film", icon: Film, color: "#7A9E7E" },
  { key: "series_goal" as const, progressKey: "series" as const, label: "Dizi", icon: Tv, color: "#8B7EC8" },
  { key: "anime_goal" as const, progressKey: "anime" as const, label: "Anime", icon: Sparkles, color: "#C87A7A" },
  { key: "writing_goal" as const, progressKey: "writings" as const, label: "Yazı", icon: PenLine, color: "#7AABB8" },
];

export function GoalProgressChart({ year }: GoalProgressChartProps) {
  const { data: goal, isLoading: goalLoading } = useGoal(year);
  const { data: progress, isLoading: progressLoading } = useGoalProgress(year);

  if (goalLoading || progressLoading) return <ChartSkeleton />;
  if (!goal) return <ChartEmpty year={year} />;

  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">
        {year} Hedef İlerlemesi
      </h3>
      <div className="space-y-4">
        {categories.map((cat) => {
          const goalValue = goal[cat.key] ?? 0;
          if (goalValue === 0) return null;

          const progressValue = progress?.[cat.progressKey] ?? 0;
          const pct = Math.min(100, Math.round((progressValue / goalValue) * 100));
          const isComplete = progressValue >= goalValue;
          const Icon = cat.icon;

          return (
            <div key={cat.key}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <Icon size={14} className="text-text-muted" />
                  <span className="text-xs text-text-secondary">{cat.label}</span>
                </div>
                <span className="text-xs font-mono text-text-muted">
                  {progressValue}/{goalValue}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2.5 bg-bg-elevated rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isComplete ? "var(--status-success)" : cat.color,
                    }}
                  />
                </div>
                <span
                  className={`text-xs font-mono w-9 text-right ${
                    isComplete ? "text-status-success" : "text-text-muted"
                  }`}
                >
                  %{pct}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <div className="h-4 bg-bg-elevated rounded animate-pulse w-1/3 mb-4" />
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i}>
            <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/4 mb-2" />
            <div className="h-2.5 bg-bg-elevated rounded-full animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartEmpty({ year }: { year: number }) {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-5">
      <h3 className="font-display text-sm text-text-primary mb-4">
        {year} Hedef İlerlemesi
      </h3>
      <div className="py-6 text-center text-sm text-text-muted">
        Bu yıl için hedef belirlenmemiş.
      </div>
    </div>
  );
}
