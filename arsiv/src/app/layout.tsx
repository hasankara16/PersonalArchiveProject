import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { ServiceWorkerRegister } from "@/components/providers/ServiceWorkerRegister";
import { NotificationProvider } from "@/components/notifications/NotificationProvider";

export const metadata: Metadata = {
  title: {
    default: "Kişisel Arşiv",
    template: "%s | Kişisel Arşiv",
  },
  description:
    "Kitaplar, filmler, diziler, animeler, yazılar ve alıntılar için kişisel kültürel arşiviniz.",
  manifest: "/manifest.json",
  applicationName: "Kişisel Arşiv",
  keywords: [
    "kişisel arşiv",
    "kitap takip",
    "film takip",
    "dizi takip",
    "anime takip",
    "okuma listesi",
    "alıntılar",
  ],
  authors: [{ name: "Kişisel Arşiv" }],
  creator: "Kişisel Arşiv",
  formatDetection: {
    telephone: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Kişisel Arşiv",
    startupImage: ["/icons/icon-512.svg"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }],
    shortcut: ["/icon.svg"],
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Kişisel Arşiv",
    title: "Kişisel Arşiv",
    description:
      "Kitaplar, filmler, diziler, animeler, yazılar ve alıntılar için kişisel kültürel arşiviniz.",
  },
  twitter: {
    card: "summary",
    title: "Kişisel Arşiv",
    description: "Kişisel kültürel arşiviniz.",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c0e12" },
    { media: "(prefers-color-scheme: light)", color: "#f5efe4" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <QueryProvider>
            <NotificationProvider />
            <ServiceWorkerRegister />
            {children}
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
