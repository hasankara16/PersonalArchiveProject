import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Diziler",
  description: "Dizi arşiviniz: sezon ve bölüm takibiyle izlediğiniz diziler.",
};

export default function SeriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
