"use client";

import { Clock, X } from "lucide-react";
import type { Writing } from "@/types/app";
import { estimateReadingTime, formatDate } from "@/lib/utils";
import { MarkdownPreview } from "@/components/writings/MarkdownPreview";

interface WritingReadModalProps {
  isOpen: boolean;
  onClose: () => void;
  writing: Writing | null;
}

export function WritingReadModal({ isOpen, onClose, writing }: WritingReadModalProps) {
  if (!isOpen || !writing) return null;

  const readingTime = estimateReadingTime(writing.content);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-bg-base/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Content */}
      <div className="relative w-full max-w-[720px] mx-4 my-8 bg-bg-surface border border-border rounded-card shadow-lg">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-button text-text-muted hover:text-text-primary hover:bg-bg-subtle transition-colors z-10"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="px-8 pt-8 pb-6 border-b border-border">
          {writing.category && (
            <span className="text-xs font-mono text-accent-primary uppercase tracking-wider">
              {writing.category}
            </span>
          )}
          <h1 className="font-display text-2xl text-text-primary mt-2 pr-8">
            {writing.title}
          </h1>
          <div className="flex items-center gap-4 mt-3 text-xs text-text-muted font-mono">
            <span>{formatDate(writing.created_at)}</span>
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {readingTime} dk okuma
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="px-8 py-6">
          <MarkdownPreview content={writing.content} />
        </div>
      </div>
    </div>
  );
}
