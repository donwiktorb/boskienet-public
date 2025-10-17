"use client";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import Image from "next/image";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();

  return (
    <div>
      <div className="bg-background text-foreground min-h-screen">
        <header className="flex justify-between items-center p-4 border-b border-gray-800">
          <div className="flex gap-4 items-center">
            <Link href="/boskierp" className="hover:underline">
              Strona główna
            </Link>
            <Link href="/boskierp/garage" className="hover:underline">
              Garaż
            </Link>
            <Link href="/boskierp/select-character" className="hover:underline">
              Postać
            </Link>
            <Link href="/boskierp/request-garage" className="hover:underline">
              Zaproponuj auto
            </Link>

            <Link href="/boskierp/list" className="hover:underline">
              Lista oczekujacych
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            {session ? (
              <>
                <span className="text-sm text-gray-400">
                  {session.user?.name}
                </span>
                <Button
                  variant="outline"
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  Wyloguj się
                </Button>
              </>
            ) : (
              <button
                className="hover:scale-110 transition-all"
                onClick={() => signIn("steam")}
              >
                <Image
                  src="/steam.png"
                  alt="Zaloguj przez Steam"
                  width={150}
                  height={40}
                  className="object-contain"
                />
              </button>
            )}
          </div>
        </header>

        <main className="p-4">{children}</main>
      </div>
    </div>
  );
}
