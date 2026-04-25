"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-5">
        <AlertTriangle size={24} className="text-status-error" />
      </div>
      <h2 className="font-display text-xl text-text-primary mb-2">
        Bu sayfa yüklenemedi
      </h2>
      <p className="text-sm text-text-muted max-w-sm mb-5">
        Veriler getirilirken bir hata oluştu. Lütfen tekrar deneyin.
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-text-muted mb-5">
          {error.digest}
        </p>
      )}
      <Button onClick={reset}>
        <RotateCcw size={16} />
        Tekrar Dene
      </Button>
    </div>
  );
}
