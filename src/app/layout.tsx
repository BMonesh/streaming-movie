import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import "./globals.css";
import { SearchBar } from "@/components/SearchBar";
import { NavLink } from "@/components/NavLink";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Streamr — Discover & Watch",
  description: "Discover trending movies and TV shows, then watch instantly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-surface font-sans antialiased">
        <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-surface/70 backdrop-blur-xl backdrop-saturate-150">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="group shrink-0 text-xl font-black tracking-tight"
            >
              <span className="text-brand transition-colors group-hover:text-brand-light">
                STREAM
              </span>
              <span className="text-hi">r</span>
            </Link>

            <nav className="hidden gap-1 text-sm sm:flex">
              <NavLink href="/">Home</NavLink>
              <NavLink href="/search">Search</NavLink>
            </nav>

            <div className="ml-auto w-full max-w-xs">
              <Suspense fallback={<div className="h-9" />}>
                <SearchBar />
              </Suspense>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6">{children}</main>

        <footer className="border-t border-white/5 py-8 text-center text-xs text-lo">
          Metadata by TMDB. This product uses the TMDB API but is not endorsed or
          certified by TMDB.
        </footer>
      </body>
    </html>
  );
}
