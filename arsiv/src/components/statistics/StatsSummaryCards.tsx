"use client";

import { BookOpen, Film, TrendingUp, Hash } from "lucide-react";
import { useStatsSummary } from "@/hooks/useStats";
import { MONTH_LABELS } from "./chartTheme";

interface StatsSummaryCardsProps {
  year: number;
}

export function StatsSummaryCards({ year }: StatsSummaryCardsProps) {
  const { data, isLoading } = useStatsSummary(year);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-bg-surface border border-border rounded-card p-4">
            <div className="h-3 bg-bg-elevated rounded animate-pulse w-1/2 mb-3" />
            <div className="h-6 bg-bg-elevated rounded animate-pulse w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (!data) return null;

  const cards = [
    {
      label: "Toplam Tamamlanan",
      value: data.totalCompleted.toString(),
      icon: TrendingUp,
      sublabel: "kitap + film",
    },
    {
      label: "Ort. Kitap Puanı",
      value: data.avgBookRating?.toFixed(1) ?? "—",
      icon: BookOpen,
      sublabel: "10 üzerinden",
    },
    {
      label: "Ort. Film Puanı",
      value: data.avgMovieRating?.toFixed(1) ?? "—",
      icon: Film,
      sublabel: "10 üzerinden",
    },
    {
      label: "En Aktif Ay",
      value: data.mostActiveMonth ? MONTH_LABELS[data.mostActiveMonth - 1] : "—",
      icon: Hash,
      sublabel: data.topGenre ? `En çok: ${data.topGenre}` : "",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-bg-surface border border-border rounded-card p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon size={14} className="text-text-muted" />
              <span className="text-xs text-text-secondary">{card.label}</span>
            </div>
            <p className="font-display text-xl text-text-primary">{card.value}</p>
            {card.sublabel && (
              <p className="text-xs text-text-muted mt-0.5">{card.sublabel}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
