import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import FeedbackProvider from "@/components/FeedbackProvider";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "🐾 喵喵の調味粉食譜筆記本",
  description: "記錄各種調味粉可以做出的美味食譜",
  icons: { icon: "/cat-paw.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen">
        <FeedbackProvider>
          <a href="#main-content" className="skip-link">跳至主要內容</a>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="max-w-6xl mx-auto px-4 py-8">
            {children}
          </main>
        </FeedbackProvider>
      </body>
    </html>
  );
}
