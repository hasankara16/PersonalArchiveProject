import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notlar",
  description: "Arşivinizdeki içeriklere bıraktığınız notlar.",
};

export default function NotesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
