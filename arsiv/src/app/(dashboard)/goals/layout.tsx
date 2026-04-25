import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hedefler",
  description: "Yıllık okuma, izleme ve yazma hedefleriniz.",
};

export default function GoalsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
