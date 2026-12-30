import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rapihin — Manajemen Tugas Personal",
  description:
    "Kelola tugas dan aktivitas personal Anda lebih rapi, terstruktur, dan fokus bersama Rapihin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F3F7F4] font-sans text-[#16241F] selection:bg-[#E3EFE9] selection:text-[#2C5E4F]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
