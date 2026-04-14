import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  title: "Prep. — AI Interview Simulator",
  description: "Practice behavioral, case, and situational interviews with AI-powered feedback.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <header className="w-full border-b border-[var(--border)] bg-[rgba(10,11,16,0.6)] backdrop-blur-sm sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-serif text-xl">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent-glow)]" />
              Prep.
            </Link>
            <nav className="flex items-center gap-5 text-sm">
              <Link href="/interview" className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                Practice
              </Link>
              <Link href="/profile" className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                Profile
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="max-w-6xl mx-auto px-6 py-10 text-xs text-[var(--muted)]">
          Built with Next.js and the Anthropic API.
        </footer>
      </body>
    </html>
  );
}
