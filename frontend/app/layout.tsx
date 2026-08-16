import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  title: "Energy Intelligence Platform",
  description: "European electricity-mix data, comparisons, and renewables-share forecasting.",
};

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/countries", label: "Countries" },
  { href: "/compare", label: "Compare" },
  { href: "/forecast", label: "Forecast" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <header className="border-b border-rule">
          <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-baseline gap-2">
              <span className="font-semibold text-lg tracking-tight">Energy Intelligence</span>
              <span className="text-xs font-mono text-muted uppercase tracking-wide">Platform</span>
            </Link>
            <nav className="flex gap-6 text-sm">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="text-muted hover:text-accent-ink transition-colors">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
        <footer className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-6 py-6 text-xs text-muted font-mono flex justify-between">
            <span>Data: Our World in Data energy dataset (public domain)</span>
            <a href="https://github.com/Muhammad-Asad-45/energy-intelligence-platform" className="hover:text-accent-ink">
              github.com/Muhammad-Asad-45/energy-intelligence-platform
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
