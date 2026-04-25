"use client";

import { useNotificationStore } from "@/stores/notificationStore";
import { Toast } from "./Toast";

export function NotificationProvider() {
  const notifications = useNotificationStore((s) => s.notifications);
  const removeNotification = useNotificationStore((s) => s.removeNotification);

  return (
    <div
      aria-live="polite"
      aria-label="Bildirimler"
      className="fixed top-4 right-4 z-50 flex flex-col gap-3 w-80"
    >
      {notifications.map((notification) => (
        <Toast
          key={notification.id}
          notification={notification}
          onClose={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
}
