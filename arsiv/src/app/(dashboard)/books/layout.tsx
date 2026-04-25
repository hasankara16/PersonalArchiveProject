import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kitaplar",
  description: "Kitap: okunan, okunmakta olan ve okunacak kitaplar.",
};

export default function BooksLayout({ children }: { children: React.ReactNode }) {
  return children;
}
