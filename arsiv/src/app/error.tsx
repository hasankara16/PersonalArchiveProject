"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function Error({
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
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
      <div className="w-20 h-20 rounded-full bg-bg-surface border border-border flex items-center justify-center mb-6">
        <AlertTriangle size={32} className="text-status-error" />
      </div>
      <h2 className="font-display text-2xl text-text-primary mb-3">
        Bir şeyler ters gitti
      </h2>
      <p className="text-sm text-text-muted max-w-md mb-6">
        Beklenmeyen bir hata oluştu. Sayfayı yeniden yüklemeyi deneyin; sorun
        devam ederse daha sonra tekrar deneyebilirsiniz.
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-text-muted mb-6">
          Hata kodu: {error.digest}
        </p>
      )}
      <Button onClick={reset}>
        <RotateCcw size={16} />
        Tekrar Dene
      </Button>
    </div>
  );
}
