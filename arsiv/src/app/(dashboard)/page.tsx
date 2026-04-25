"use client";

import Image from "next/image";
import Link from "next/link";
import {
  BookOpen, Film, Tv, Sparkles, PenLine,
  Quote as QuoteIcon, Target, ArrowRight,
} from "lucide-react";
import {
  useDashboardStats, useRecentItems, useActiveItems,
  useSpotlightQuote, useCurrentUserEmail,
} from "@/hooks/useDashboard";
import { useGoal, useGoalProgress } from "@/hooks/useGoals";
import { formatDate, calculateProgress } from "@/lib/utils";

const typeLabels: Record<string, string> = {
  kitap: "Kitap", film: "Film", dizi: "Dizi", anime: "Anime", yazi: "Yazı",
};

const typeIcons: Record<string, React.ElementType> = {
  kitap: BookOpen, film: Film, dizi: Tv, anime: Sparkles, yazi: PenLine,
};

const sourceIcons: Record<string, React.ElementType> = {
  kitap: BookOpen, film: Film, dizi: Tv, anime: Sparkles,
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return "İyi geceler";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  if (hour < 22) return "İyi akşamlar";
  return "İyi geceler";
}

function formatTodayTr(): string {
  return new Intl.DateTimeFormat("tr-TR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(new Date());
}

export default function DashboardPage() {
  const currentYear = new Date().getFullYear();
  const { data: stats, isLoading: statsLoading } = useDashboardStats(currentYear);
  const { data: recentItems, isLoading: recentLoading } = useRecentItems();
  const { data: activeItems, isLoading: activeLoading } = useActiveItems();
  const { data: goal } = useGoal(currentYear);
  const { data: goalProgress } = useGoalProgress(currentYear);
  const { data: spotlight } = useSpotlightQuote();
  const { data: userEmail } = useCurrentUserEmail();

  const greeting = getGreeting();
  const displayName = userEmail ? userEmail.split("@")[0] : null;

  const statCards = [
    { label: "Kitap", count: stats?.totalBooks ?? 0, icon: BookOpen, href: "/books" },
    { label: "Film", count: stats?.totalMovies ?? 0, icon: Film, href: "/movies" },
    { label: "Dizi", count: stats?.totalSeries ?? 0, icon: Tv, href: "/series" },
    { label: "Anime", count: stats?.totalAnime ?? 0, icon: Sparkles, href: "/anime" },
    { label: "Yazı", count: stats?.totalWritings ?? 0, icon: PenLine, href: "/writings" },
  ];

  const goalRows = goal
    ? [
        { label: "Kitap", target: goal.book_goal, current: goalProgress?.books ?? 0 },
        { label: "Film", target: goal.movie_goal, current: goalProgress?.movies ?? 0 },
        { label: "Dizi", target: goal.series_goal, current: goalProgress?.series ?? 0 },
        { label: "Anime", target: goal.anime_goal, current: goalProgress?.anime ?? 0 },
        { label: "Yazı", target: goal.writing_goal, current: goalProgress?.writings ?? 0 },
      ].filter((g) => g.target > 0)
    : [];

  return (
    <div className="space-y-8">
      {/* Hoş geldin banner'ı */}
      <div className="relative overflow-hidden bg-bg-surface border border-border rounded-card p-6 md:p-8">
        <p className="text-xs font-mono text-text-muted uppercase tracking-[0.2em] mb-2">
          {formatTodayTr()}
        </p>
        <h1 className="font-display text-3xl md:text-4xl text-text-primary mb-2">
          {greeting}
          {displayName ? <span className="text-accent-primary">, {displayName}</span> : null}.
        </h1>
        <p className="text-sm md:text-base text-text-secondary italic font-display max-w-2xl">
          Tüm arşivinize buradan erişebilirsiniz.
        </p>
      </div>

      {/* Özet kartları */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-bg-surface border border-border rounded-card p-4 flex flex-col gap-3 hover:border-accent-primary/40 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="text-text-secondary font-mono text-xs tracking-wider uppercase">
                {card.label}
              </span>
              <card.icon size={16} className="text-text-muted group-hover:text-accent-primary transition-colors" />
            </div>
            {statsLoading ? (
              <div className="h-8 bg-bg-subtle rounded animate-pulse" />
            ) : (
              <span className="text-2xl font-display text-text-primary">
                {card.count}
              </span>
            )}
          </Link>
        ))}
      </div>

      {/* Yıllık hedefler widget'ı */}
      <div className="bg-bg-surface border border-border rounded-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target size={16} className="text-accent-primary" />
            <h2 className="font-display text-lg text-text-primary">
              {currentYear} Hedefleri
            </h2>
          </div>
          <Link
            href="/goals"
            className="text-xs text-text-secondary hover:text-accent-primary transition-colors flex items-center gap-1"
          >
            {goal ? "Düzenle" : "Hedef belirle"}
            <ArrowRight size={12} />
          </Link>
        </div>

        {goalRows.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-text-secondary mb-1">
              Bu yıl için henüz bir hedef belirlemediniz.
            </p>
            <p className="text-xs text-text-muted italic">
              &ldquo;Bir hedef olmadan, her okuduğunuz bir tesadüf kalır.&rdquo;
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {goalRows.map((row) => {
              const pct = calculateProgress(row.current, row.target);
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-text-secondary uppercase tracking-wider">
                      {row.label}
                    </span>
                    <span className="text-xs font-mono text-accent-primary">%{pct}</span>
                  </div>
                  <div className="w-full h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent-primary rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-text-muted font-mono">
                    {row.current} / {row.target}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* İki kolon: Son Eklenenler | Şu An Aktif */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="font-display text-lg text-text-primary mb-4">Son Eklenenler</h2>
          <div className="bg-bg-surface border border-border rounded-card divide-y divide-border">
            {recentLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4">
                  <div className="h-5 bg-bg-subtle rounded animate-pulse mb-2 w-3/4" />
                  <div className="h-4 bg-bg-subtle rounded animate-pulse w-1/3" />
                </div>
              ))
            ) : recentItems && recentItems.length > 0 ? (
              recentItems.map((item) => {
                const Icon = typeIcons[item.type];
                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="p-4 flex items-center gap-3 hover:bg-bg-subtle transition-colors"
                  >
                    {item.cover_url ? (
                      <div className="w-8 h-12 relative rounded-sm overflow-hidden shrink-0">
                        <Image src={item.cover_url} alt="" fill sizes="32px" className="object-cover" />
                      </div>
                    ) : (
                      <div className="w-8 h-12 bg-bg-elevated rounded-sm flex items-center justify-center shrink-0">
                        <Icon size={14} className="text-text-muted" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text-primary truncate">{item.title}</p>
                      <p className="text-xs text-text-secondary">
                        {typeLabels[item.type]} &middot; {formatDate(item.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center">
                <p className="text-text-secondary text-sm">Henüz içerik eklenmemiş.</p>
                <p className="text-text-muted text-xs mt-1">Arşivinizi oluşturmaya başlayın!</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="font-display text-lg text-text-primary mb-4">Şu An Aktif</h2>
          <div className="bg-bg-surface border border-border rounded-card divide-y divide-border">
            {activeLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="p-4">
                  <div className="h-5 bg-bg-subtle rounded animate-pulse mb-2 w-3/4" />
                  <div className="h-4 bg-bg-subtle rounded animate-pulse w-1/3" />
                </div>
              ))
            ) : activeItems && activeItems.length > 0 ? (
              activeItems.map((item) => {
                const Icon = typeIcons[item.type];
                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="p-4 flex items-center gap-3 hover:bg-bg-subtle transition-colors"
                  >
                    {item.cover_url ? (
                      <div className="w-8 h-12 relative rounded-sm overflow-hidden shrink-0">
                        <Image src={item.cover_url} alt="" fill sizes="32px" className="object-cover" />
                      </div>
                    ) : (
                      <div className="w-8 h-12 bg-bg-elevated rounded-sm flex items-center justify-center shrink-0">
                        <Icon size={14} className="text-text-muted" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text-primary truncate">{item.title}</p>
                      <p className="text-xs text-text-secondary">{typeLabels[item.type]}</p>
                    </div>
                    {item.progress && (
                      <span className="font-mono text-xs text-accent-primary shrink-0">
                        {item.progress}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center">
                <p className="text-text-secondary text-sm">Aktif okuma veya izleme yok.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alıntı spotlight */}
      {spotlight && (
        <div className="relative bg-bg-surface border border-border rounded-card p-6 md:p-8 overflow-hidden">
          <div className="flex items-center justify-between mb-4 relative">
            <div className="flex items-center gap-2">
              <QuoteIcon size={14} className="text-accent-primary" />
              <span className="text-xs font-mono text-text-secondary uppercase tracking-wider">
                Arşivden Bir Alıntı
              </span>
            </div>
            <Link
              href="/quotes"
              className="text-xs text-text-secondary hover:text-accent-primary transition-colors flex items-center gap-1"
            >
              Tüm alıntılar
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="flex flex-col md:flex-row gap-5 relative">
            {spotlight.coverUrl && (
              <div className="shrink-0 w-20 md:w-24 aspect-cover rounded-sm overflow-hidden bg-bg-elevated border border-border/60 relative">
                <Image
                  src={spotlight.coverUrl}
                  alt={spotlight.quote.source_title}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <blockquote className="text-base md:text-lg text-text-primary leading-relaxed italic font-display mb-4">
                &ldquo;{spotlight.quote.content}&rdquo;
              </blockquote>
              <div className="flex items-center gap-2 pt-3 border-t border-border/60">
                {(() => {
                  const SrcIcon = sourceIcons[spotlight.quote.source_type] ?? BookOpen;
                  return <SrcIcon size={13} className="text-accent-primary shrink-0" />;
                })()}
                <span className="text-sm text-text-secondary truncate">
                  {spotlight.quote.source_title}
                </span>
                {spotlight.quote.reference && (
                  <span className="text-xs text-text-muted font-mono ml-1">
                    · {spotlight.quote.reference}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
