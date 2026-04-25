import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Filmler",
  description: "Film arşiviniz: izlenen ve izlenecek filmler.",
};

export default function MoviesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
