import { server_db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import ClientSelectComponent from "./ClientSelectComponent";
import { redirect } from "next/navigation";
import { Character, CharacterInfo } from "@/types/characters";

export default async function SelectCharacterPage() {
  const session = await getServerSession(getAuthOptions());
  if (!session || !session.user) return redirect("/boskierp");

  const characters = (session.user.chars ?? []) as {
    id: number;
    firstname: string;
    lastname: string;
  }[];

  const enrichedChars: Character[] = await Promise.all(
    characters.map(async (char) => {
      const [charInfo] = (await server_db.query(
        "SELECT bank, money, skin,loadout, inventory, job, job_grade, position FROM users WHERE identifier = ?",
        [session.user.steamHex],
      )) as unknown as [CharacterInfo[]];

      const [vehiclesResult] = (await server_db.query(
        "SELECT COUNT(*) as count FROM owned_vehicles WHERE owner = ?",
        [char.id],
      )) as unknown as [{ count: number }[]];

      return {
        ...char,
        money: 0,
        vehicles: vehiclesResult?.[0]?.count ?? 0,
        charInfo: charInfo?.[0] ?? {
          inventory: "[]",
          position: "{}",
          skin: "{}",
          jobs: "[]",

          loadout: "[]",
        },
      };
    }),
  );

  return <ClientSelectComponent characters={enrichedChars} />;
}
