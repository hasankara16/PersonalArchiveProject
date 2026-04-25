"use client";

import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from "lucide-react";
import type { Notification } from "@/stores/notificationStore";

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const colors = {
  success: "border-l-status-success",
  error: "border-l-status-error",
  warning: "border-l-status-warning",
  info: "border-l-status-info",
};

interface ToastProps {
  notification: Notification;
  onClose: () => void;
}

export function Toast({ notification, onClose }: ToastProps) {
  const Icon = icons[notification.type];

  return (
    <div
      role="alert"
      className={`
        animate-slide-in bg-bg-elevated border border-border
        border-l-[3px] ${colors[notification.type]}
        rounded-card p-4 flex items-start gap-3
        shadow-[0_2px_8px_rgba(0,0,0,0.3)]
      `}
    >
      <Icon size={18} className="text-text-secondary mt-0.5 shrink-0" />
      <p className="text-sm text-text-primary flex-1">{notification.message}</p>
      <button
        onClick={onClose}
        className="text-text-muted hover:text-text-primary transition-colors shrink-0"
        aria-label="Bildirimi kapat"
      >
        <X size={16} />
      </button>
    </div>
  );
}
