"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { StatsSummaryCards } from "@/components/statistics/StatsSummaryCards";
import { MonthlyActivityChart } from "@/components/statistics/MonthlyActivityChart";
import { GenreDistributionChart } from "@/components/statistics/GenreDistributionChart";
import { RatingDistributionChart } from "@/components/statistics/RatingDistributionChart";
import { YearlyTotalChart } from "@/components/statistics/YearlyTotalChart";
import { GoalProgressChart } from "@/components/statistics/GoalProgressChart";
import { CATEGORY_COLORS } from "@/components/statistics/chartTheme";

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 2025;

export default function StatisticsPage() {
  const [year, setYear] = useState(CURRENT_YEAR);

  return (
    <div>
      <PageTitle title="İstatistikler" subtitle="Arşivinizin sayısal özeti" />

      {/* Yıl seçici */}
      <div className="flex items-center justify-center gap-4 my-6">
        <button
          onClick={() => setYear((y) => Math.max(MIN_YEAR, y - 1))}
          disabled={year <= MIN_YEAR}
          className="p-2 rounded-button text-text-muted hover:text-text-primary hover:bg-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="font-display text-2xl text-text-primary min-w-[80px] text-center">
          {year}
        </span>
        <button
          onClick={() => setYear((y) => Math.min(CURRENT_YEAR, y + 1))}
          disabled={year >= CURRENT_YEAR}
          className="p-2 rounded-button text-text-muted hover:text-text-primary hover:bg-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Özet kartları */}
      <StatsSummaryCards year={year} />

      {/* Grafik grid */}
      <div className="mt-6 space-y-6">
        {/* Aylık aktivite — tam genişlik */}
        <MonthlyActivityChart year={year} />

        {/* Hedef ilerlemesi + yıllara göre toplam */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GoalProgressChart year={year} />
          <YearlyTotalChart />
        </div>

        {/* Tür dağılımları — 2x2 grid */}
        <div>
          <h2 className="font-display text-base text-text-primary mb-3">
            Tür Dağılımları
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GenreDistributionChart year={year} table="books" title="Kitap Türleri" />
            <GenreDistributionChart year={year} table="movies" title="Film Türleri" />
            <GenreDistributionChart year={year} table="series" title="Dizi Türleri" />
            <GenreDistributionChart year={year} table="anime" title="Anime Türleri" />
          </div>
        </div>

        {/* Puan dağılımları — 2x2 grid */}
        <div>
          <h2 className="font-display text-base text-text-primary mb-3">
            Puan Dağılımları
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <RatingDistributionChart year={year} table="books" title="Kitap Puanları" color={CATEGORY_COLORS.books} />
            <RatingDistributionChart year={year} table="movies" title="Film Puanları" color={CATEGORY_COLORS.movies} />
            <RatingDistributionChart year={year} table="series" title="Dizi Puanları" color={CATEGORY_COLORS.series} />
            <RatingDistributionChart year={year} table="anime" title="Anime Puanları" color={CATEGORY_COLORS.anime} />
          </div>
        </div>
      </div>
    </div>
  );
}
