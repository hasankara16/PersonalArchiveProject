import { useNotificationStore } from "@/stores/notificationStore";

export function useNotification() {
  const addNotification = useNotificationStore((s) => s.addNotification);

  return {
    success: (message: string) => addNotification("success", message),
    error: (message: string) => addNotification("error", message),
    warning: (message: string) => addNotification("warning", message),
    info: (message: string) => addNotification("info", message),
  };
}
