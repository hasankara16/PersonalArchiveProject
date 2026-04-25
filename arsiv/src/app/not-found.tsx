import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-bg-base">
      <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
        <FileQuestion size={32} className="text-text-muted" />
      </div>
      <h1 className="font-display text-4xl text-text-primary mb-3">404</h1>
      <h2 className="font-display text-xl text-text-primary mb-3">
        Sayfa bulunamadı
      </h2>
      <p className="text-sm text-text-muted max-w-md mb-6">
        Aradığınız sayfa taşınmış, silinmiş veya hiç var olmamış olabilir.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-4 py-2 bg-accent-primary text-text-inverse rounded-button text-sm font-medium hover:bg-accent-hover transition-colors"
      >
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}
