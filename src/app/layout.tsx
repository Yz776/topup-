import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VoucherKita - Top-Up Game Otomatis & Instan",
  description: "Platform top-up game otomatis terintegrasi dengan instant payment gateway, notifikasi WhatsApp Bot, dan database pengguna untuk verifikasi instan.",
  keywords: ["topup game", "voucher game", "diamond", "UC", "mobile legends", "free fire", "pubg", "genshin", "valorant", "VoucherKita"],
  authors: [{ name: "VoucherKita" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "VoucherKita - Top-Up Game Otomatis",
    description: "Top-up game favorit Anda secara otomatis, instan & aman 100%.",
    siteName: "VoucherKita",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
