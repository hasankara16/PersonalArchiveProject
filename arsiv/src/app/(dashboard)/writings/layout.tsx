import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yazılar",
  description: "Kendi yazılarınız: taslaklar ve yayındaki blog yazıları.",
};

export default function WritingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
