import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "دستیار ایجنتی مستندات لیارا | Liara Agentic AI Assistant",
  description: "دستیار هوشمند و ایجنتی مبتنی بر هوش مصنوعی برای مستندات، استقرار، تولید کانفیگ و مدیریت سرویس‌های ابری لیارا",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary">
        {children}
      </body>
    </html>
  );
}
