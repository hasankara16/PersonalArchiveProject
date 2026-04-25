import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Animeler",
  description: "Anime arşiviniz: stüdyo ve sezon bilgisiyle takibiniz.",
};

export default function AnimeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
