"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors">
      <header className="p-6 flex justify-between items-center border-b border-border transition-colors">
        <h1 className="text-xl font-bold tracking-wide">Boskie Net</h1>
        <ThemeToggle />
      </header>

      <main className="flex-grow flex flex-col items-center justify-center gap-10 text-center px-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-5xl font-extrabold leading-tight">
            Dołącz, Graj, Zarządzaj
          </h1>
          <p className="text-muted-foreground text-lg">
            Dołącz do naszych serwerów, zarządzaj swoim kontem, pojazdami i
            postaciami. Grasz na BoskieRP, MilitaryRP lub innych? Wszystko masz
            w jednym miejscu.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
            <a
              href="http://dc.boskierp.pl"
              target="_blank"
              className="px-6 py-3 rounded bg-blue-600 hover:bg-blue-700 transition text-sm"
            >
              Dołącz do Discord BRP
            </a>
            <a
              href="http://dc.militaryrp.pl"
              target="_blank"
              className="px-6 py-3 rounded bg-green-600 hover:bg-green-700 transition text-sm"
            >
              Dołącz do Discord MRP
            </a>
          </div>

          <div className="mt-10">
            <Link
              href="/boskierp"
              className="inline-block px-6 py-3 rounded border border-border hover:bg-accent hover:text-accent-foreground transition text-sm"
            >
              Zarządzaj postacią na BRP
            </Link>
          </div>
        </div>
      </main>

      <footer className="p-6 flex justify-center text-xs text-muted-foreground border-t border-border transition-colors">
        <p>
          © 2025 BoskieNet. Wszystko czego potrzebujesz do Roleplay i serwerów
          społecznościowych.
        </p>
      </footer>
    </div>
  );
}
