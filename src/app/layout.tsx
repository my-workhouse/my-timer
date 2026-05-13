import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import RootClient from "@/components/RootClient";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "TimeTools — Free Online Countdown, Stopwatch, Timer & Date Calculator",
    template: "%s | TimeTools",
  },
  description:
    "Free online time tools: create beautiful countdowns with shareable links, use a stopwatch, set a timer, or calculate dates. All free, no sign-up required.",
  keywords: [
    "countdown timer",
    "online stopwatch",
    "timer",
    "date calculator",
    "free countdown",
    "shareable countdown",
  ],
  openGraph: {
    title: "TimeTools — Free Online Time Tools",
    description:
      "Create beautiful countdowns, use a stopwatch, set a timer, or calculate dates. All free.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <RootClient>{children}</RootClient>
      </body>
    </html>
  );
}
