import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="w-full border-b px-4 py-3 flex items-center justify-between bg-background">
      <Link href="/" className="font-bold text-lg">
        BoskieVehicles
      </Link>
      <NavigationMenu>
        <NavigationMenuList className="gap-4">
          <NavigationMenuItem>
            <Link href="/vehicles">Vehicles</Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link href="/forums">Forum</Link>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {session ? (
          <Button variant="outline" onClick={() => signOut()}>
            Logout
          </Button>
        ) : (
          <Button onClick={() => signIn()}>Login</Button>
        )}
      </div>
    </header>
  );
}
