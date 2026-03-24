import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aetheria | Ultra-High-End 3D Agency",
  description: "A cinematic multi-page 3D agency experience built with Next.js.",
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
    >
      <body className="aetheria-glow min-h-full bg-[#050508] text-white">
        {/* VIGNETTE OVERLAY:
          This sits behind the Navbar but above the 3D content.
          It ensures the top of the page is always dark enough to see the links.
        */}
        <div className="pointer-events-none fixed inset-0 z-[45] select-none">
          {/* Top Shadow */}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/80 via-black/20 to-transparent" />
          {/* Bottom Shadow */}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        </div>

        <Navbar />

        <main className="relative min-h-screen pt-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
