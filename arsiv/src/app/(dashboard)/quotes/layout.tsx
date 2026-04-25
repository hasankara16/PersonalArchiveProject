import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Alıntılar",
  description: "Arşivinizdeki içeriklerden topladığınız alıntılar.",
};

export default function QuotesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
