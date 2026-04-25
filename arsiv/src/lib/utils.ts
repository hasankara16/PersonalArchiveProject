import { type ClassValue, clsx } from "clsx";

// Tailwind sinif birlestiricisi
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Puan formatla (8.5 -> "8.5")
export function formatRating(rating: number | null): string {
  if (rating === null) return "—";
  return rating.toFixed(1);
}

// Okuma suresi hesapla (kelime sayisi / 200 dk)
export function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

// Ilerleme yuzdesi
export function calculateProgress(current: number, total: number | null): number {
  if (!total || total === 0) return 0;
  return Math.min(100, Math.round((current / total) * 100));
}

// Tarih formatla
export function formatDate(date: string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// 0.0 - 10.0 arasi 0.5 adimli puan secenekleri
export function generateRatingOptions(): number[] {
  const options: number[] = [];
  for (let i = 0; i <= 20; i++) {
    options.push(i * 0.5);
  }
  return options;
}

// Form input'tan gelen degeri nullable sayiya donustur (NaN ve null'u guvenli sekilde ele alir)
export function toNullableNumber(v: unknown): number | null {
  if (v === "" || v === null || v === undefined) return null;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isNaN(n) ? null : n;
}

// Form input'tan gelen degeri nullable tam sayiya donustur
export function toNullableInt(v: unknown): number | null {
  if (v === "" || v === null || v === undefined) return null;
  const n = typeof v === "number" ? v : parseInt(String(v), 10);
  return Number.isNaN(n) ? null : n;
}

// Form input'tan gelen degeri tam sayiya donustur, bos/gecersizse fallback dondur
export function toIntWithFallback(v: unknown, fallback: number): number {
  if (v === "" || v === null || v === undefined) return fallback;
  const n = typeof v === "number" ? v : parseInt(String(v), 10);
  return Number.isNaN(n) ? fallback : n;
}
