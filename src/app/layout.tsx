import type { Metadata } from "next";

import { StartOver } from "@/components/start-over";

import "./globals.css";

export const metadata: Metadata = { title: "RBI Circular Intelligence — demo", description: "Each RBI agent, step by step." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-10 border-b border-line bg-card">
          <div className="mx-auto flex h-12 max-w-5xl items-center gap-3 px-6">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-brand text-sm font-semibold text-white">₹</span>
            <span className="text-[15px] font-semibold">RBI Circular Intelligence</span>
            <span className="text-sm text-faint">Compliance desk · demo</span>
            <StartOver />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
