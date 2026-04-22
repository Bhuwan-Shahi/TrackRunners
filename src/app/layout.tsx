import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Fishtail 100 Ultra — Runner Search Portal",
  description: "Internal runner search and admin upload portal for race-day operations.",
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
      <body suppressHydrationWarning className="min-h-full bg-[#f7f5f2] text-zinc-900">
        <div className="min-h-full">
          <header className="border-b border-orange-200 bg-[#E8580A] text-white">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 md:px-8">
              <div>
                <p className="text-xs uppercase tracking-wide text-orange-100">Fishtail 100 Ultra</p>
                <p className="text-lg font-semibold">Runner Search Portal</p>
              </div>
              <nav className="flex items-center gap-3 text-sm font-medium">
                <Link className="rounded-md bg-white/10 px-3 py-1 hover:bg-white/20" href="/">
                  Search
                </Link>
                <Link
                  className="rounded-md bg-black/20 px-3 py-1 hover:bg-black/30"
                  href="/admin"
                >
                  Admin
                </Link>
              </nav>
            </div>
          </header>

          {children}

          <footer className="border-t border-orange-200 bg-white">
            <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-zinc-600 md:px-8">
              <p>Fishtail 100 Ultra • Pokhara, Nepal</p>
              <p>Affiliations: ITRA Member • UTMB Index</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
