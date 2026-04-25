"use client";

import type { TimelineMonth } from "@/hooks/useTimeline";
import { TimelineCard } from "./TimelineCard";

interface TimelineMonthGroupProps {
  monthData: TimelineMonth;
  year: number;
}

export function TimelineMonthGroup({ monthData, year }: TimelineMonthGroupProps) {
  return (
    <div className="relative">
      {/* Ay başlığı */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-1 h-8 bg-accent-primary rounded-full" />
        <div>
          <h3 className="font-display text-base text-text-primary">
            {monthData.label}
          </h3>
          <p className="text-xs text-text-muted font-mono">
            {year} &middot; {monthData.items.length} içerik
          </p>
        </div>
      </div>

      {/* Kartlar */}
      <div className="ml-4 pl-4 border-l border-border space-y-2">
        {monthData.items.map((item) => (
          <TimelineCard key={`${item.category}-${item.id}`} item={item} />
        ))}
      </div>
    </div>
  );
}
