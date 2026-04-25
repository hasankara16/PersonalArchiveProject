import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "İstatistikler",
  description: "Arşivinizin görsel özeti: grafikler, dağılımlar ve yıllık raporlar.",
};

export default function StatisticsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
