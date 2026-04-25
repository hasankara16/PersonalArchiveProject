"use client";

import { useState } from "react";
import {
  BookOpen,
  Film,
  Tv,
  Sparkles,
  PenLine,
  ChevronLeft,
  ChevronRight,
  Save,
  Target,
} from "lucide-react";
import { PageTitle } from "@/components/ui/PageTitle";
import { Button } from "@/components/ui/Button";
import { useGoal, useUpsertGoal, useGoalProgress } from "@/hooks/useGoals";
import { useNotification } from "@/hooks/useNotification";

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 2026;

interface GoalCategory {
  key: "book_goal" | "movie_goal" | "series_goal" | "anime_goal" | "writing_goal";
  progressKey: "books" | "movies" | "series" | "anime" | "writings";
  label: string;
  icon: typeof BookOpen;
  unit: string;
}

const categories: GoalCategory[] = [
  { key: "book_goal", progressKey: "books", label: "Kitap", icon: BookOpen, unit: "kitap" },
  { key: "movie_goal", progressKey: "movies", label: "Film", icon: Film, unit: "film" },
  { key: "series_goal", progressKey: "series", label: "Dizi", icon: Tv, unit: "dizi" },
  { key: "anime_goal", progressKey: "anime", label: "Anime", icon: Sparkles, unit: "anime" },
  { key: "writing_goal", progressKey: "writings", label: "Yazı", icon: PenLine, unit: "yazı" },
];

export default function GoalsPage() {
  const [year, setYear] = useState(CURRENT_YEAR);
  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState({
    book_goal: 0,
    movie_goal: 0,
    series_goal: 0,
    anime_goal: 0,
    writing_goal: 0,
  });

  const notify = useNotification();
  const { data: goal, isLoading: goalLoading } = useGoal(year);
  const { data: progress, isLoading: progressLoading } = useGoalProgress(year);
  const upsertGoal = useUpsertGoal();

  const isLoading = goalLoading || progressLoading;

  function startEditing() {
    setFormValues({
      book_goal: goal?.book_goal ?? 0,
      movie_goal: goal?.movie_goal ?? 0,
      series_goal: goal?.series_goal ?? 0,
      anime_goal: goal?.anime_goal ?? 0,
      writing_goal: goal?.writing_goal ?? 0,
    });
    setIsEditing(true);
  }

  function handleSave() {
    upsertGoal.mutate(
      { year, ...formValues },
      {
        onSuccess: () => {
          notify.success("Hedefler kaydedildi.");
          setIsEditing(false);
        },
        onError: () => notify.error("Hedefler kaydedilirken hata oluştu."),
      }
    );
  }

  function handleCancel() {
    setIsEditing(false);
  }

  function updateGoalValue(key: keyof typeof formValues, value: number) {
    setFormValues((prev) => ({ ...prev, [key]: Math.max(0, value) }));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle title="Hedefler" subtitle="Yıllık hedefleriniz ve ilerlemeniz" />
        <Button onClick={startEditing} className="shrink-0">
          <Target size={16} />
          Hedef Ekle
        </Button>
      </div>

      {/* Yil secici */}
      <div className="flex items-center justify-center gap-4 mb-8">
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
          onClick={() => setYear((y) => y + 1)}
          disabled={year >= CURRENT_YEAR + 1}
          className="p-2 rounded-button text-text-muted hover:text-text-primary hover:bg-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {isLoading ? (
        /* Skeleton */
        <div className="space-y-4 max-w-2xl mx-auto">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="bg-bg-surface border border-border rounded-card p-5 flex items-center gap-4"
            >
              <div className="w-10 h-10 bg-bg-elevated rounded-full animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-bg-elevated rounded animate-pulse w-1/3" />
                <div className="h-3 bg-bg-elevated rounded animate-pulse w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : !goal && !isEditing ? (
        /* Hedef yok — davet */
        <div className="flex flex-col items-center justify-center py-16 text-center max-w-md mx-auto">
          <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
            <Target size={32} className="text-text-muted" />
          </div>
          <h3 className="font-display text-lg text-text-primary mb-2">
            {year} için hedef belirlenmemiş.
          </h3>
          <p className="text-sm text-text-muted mb-6">
            Yıllık okuma, izleme ve yazma hedeflerinizi belirleyerek ilerlemenizi takip edin.
          </p>
          <Button onClick={startEditing}>
            <Target size={16} />
            Hedef Belirle
          </Button>
        </div>
      ) : (
        /* Hedef kartlari */
        <div className="max-w-2xl mx-auto space-y-4">
          {categories.map((cat) => {
            const goalValue = isEditing
              ? formValues[cat.key]
              : (goal?.[cat.key] ?? 0);
            const progressValue = progress?.[cat.progressKey] ?? 0;
            const percentage = goalValue > 0
              ? Math.min(100, Math.round((progressValue / goalValue) * 100))
              : 0;
            const isComplete = goalValue > 0 && progressValue >= goalValue;

            // Hedef 0 ise ve duzenleme modunda degilsek gosterme
            if (!isEditing && goalValue === 0) return null;

            return (
              <div
                key={cat.key}
                className="bg-bg-surface border border-border rounded-card p-5"
              >
                <div className="flex items-center gap-4">
                  {/* Ikon */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isComplete
                        ? "bg-status-success/15 text-status-success"
                        : "bg-accent-subtle text-accent-primary"
                    }`}
                  >
                    <cat.icon size={18} />
                  </div>

                  {/* Icerik */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-display text-text-primary">
                        {cat.label}
                      </h3>
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateGoalValue(cat.key, formValues[cat.key] - 1)
                            }
                            className="w-7 h-7 rounded-button border border-border text-text-muted hover:text-text-primary hover:bg-bg-subtle transition-colors text-sm"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={formValues[cat.key]}
                            onChange={(e) =>
                              updateGoalValue(
                                cat.key,
                                parseInt(e.target.value) || 0
                              )
                            }
                            className="w-16 text-center px-2 py-1 text-sm bg-bg-base border border-border rounded-button text-text-primary focus:outline-none focus:border-accent-primary"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateGoalValue(cat.key, formValues[cat.key] + 1)
                            }
                            className="w-7 h-7 rounded-button border border-border text-text-muted hover:text-text-primary hover:bg-bg-subtle transition-colors text-sm"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-mono text-text-muted">
                          {progressValue} / {goalValue} {cat.unit}
                        </span>
                      )}
                    </div>

                    {/* Progress bar */}
                    {!isEditing && (
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-bg-elevated rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isComplete
                                ? "bg-status-success"
                                : "bg-accent-primary"
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span
                          className={`text-xs font-mono shrink-0 ${
                            isComplete
                              ? "text-status-success"
                              : "text-text-muted"
                          }`}
                        >
                          %{percentage}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Tüm hedefler 0 ise ve gösterim modundaysak */}
          {!isEditing &&
            categories.every((cat) => (goal?.[cat.key] ?? 0) === 0) && (
              <div className="text-center py-8 text-text-muted text-sm">
                Tüm hedefler 0 olarak ayarlanmış.
              </div>
            )}

          {/* Aksiyonlar */}
          <div className="flex items-center justify-center gap-3 pt-4">
            {isEditing ? (
              <>
                <Button variant="ghost" onClick={handleCancel}>
                  Vazgeç
                </Button>
                <Button onClick={handleSave} isLoading={upsertGoal.isPending}>
                  <Save size={16} />
                  Kaydet
                </Button>
              </>
            ) : (
              <Button variant="secondary" onClick={startEditing}>
                Hedefleri Düzenle
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
