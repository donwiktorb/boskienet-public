"use client";

import { signIn, useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Image from "next/image";
export default function Home() {
  const { data: session } = useSession();

  const isMissingDiscord = session?.user && !session.user.discordId;

  return (
    <div className="flex flex-col min-h-screen justify-between bg-background text-foreground">
      <header className="p-6 flex justify-between items-center">
        <h1 className="text-xl font-bold">Boskie Vehicles</h1>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center gap-8 text-center">
        <h1 className="text-4xl font-bold">Witaj w Boskie Vehicles</h1>
        <p className="max-w-xl text-muted-foreground text-lg">
          Zarządzaj swoimi pojazdami na serwerze RP. Zaloguj się przez Steam,
          aby mieć dostęp do swojej garażu.
        </p>

        {isMissingDiscord && (
          <div className="flex flex-col gap-4 items-center">
            <p className="text-muted-foreground">
              Aby otrzymywać powiadomienia o rolach lub aktualizacjach pojazdów,
              połącz konto Discord.
            </p>
            <Button size="lg" onClick={() => signIn("discord")}>
              Połącz z Discord
            </Button>
          </div>
        )}

        {!session && (
          <div className="flex flex-col gap-4 items-center">
            <button
              className="hover:scale-110 transition-all"
              onClick={() => signIn("steam")}
            >
              <Image
                src="/steam.png"
                alt="Sign in with Steam"
                width={150}
                height={40}
                className="object-contain"
              />
            </button>
            {/*<Link
              href="/vehicles"
              className="text-muted-foreground hover:underline text-sm"
            >
              Przeglądaj pojazdy bez konta →
            </Link>*/}
          </div>
        )}
      </main>

      <footer className="p-6 flex justify-center text-xs text-muted-foreground">
        <p>© 2025 BoskieRP.</p>
      </footer>
    </div>
  );
}
