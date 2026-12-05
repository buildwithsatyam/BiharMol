import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import { DemoUserProvider } from "@/context/DemoUserContext";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BiharMol — Bihar Kisan Group-Selling Platform",
  description:
    "Bihar ke chhote kisanon ke liye group-selling platform: bade buyer ka sahi rate, verified quality aur seedha bank payment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${notoDevanagari.variable}`}>
      <body className="min-h-screen font-sans antialiased bg-[#FAF8F5] text-[#1C1917]">
        <DemoUserProvider>{children}</DemoUserProvider>
      </body>
    </html>
  );
}
