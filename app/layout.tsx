import type { Metadata } from "next";
import { Inter, Fraunces, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Prep. — AI Interview Simulator",
  description: "Practice behavioral, case, and situational interviews with AI-powered feedback.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}>
      <body>
        <header className="fixed top-0 left-0 right-0 z-50 flex items-start justify-between px-8 pt-8 pointer-events-none">
          <Link href="/" className="pointer-events-auto font-mono text-[11px] tracking-[0.2em] uppercase">
            PREP. ARCHIVE
          </Link>
          <nav className="pointer-events-auto font-mono text-[11px] tracking-[0.2em] uppercase text-right leading-relaxed">
            <div><Link href="/interview" className="hover:opacity-60 transition">PRACTICE</Link></div>
            <div><Link href="/profile" className="hover:opacity-60 transition">PROFILE</Link></div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
