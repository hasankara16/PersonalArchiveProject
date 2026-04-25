import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Koleksiyonlar",
  description: "Kişisel arşiv koleksiyonlarınız.",
};

export default function CollectionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
