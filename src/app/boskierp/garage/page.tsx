import { Char, getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db, server_db } from "@/lib/db";
import { Vehicle, VehicleData } from "@/types/vehicles";
import { getSelectedCharacterId } from "@/lib/chars";
import ClientVehicles from "./ClientGarage";

export default async function VehiclesPage() {
  const session = await getServerSession(getAuthOptions());
  if (!session) redirect("/boskierp");

  const characters = session.user.chars ?? [];
  const selectedCharId = session.user.steamHex;
  const userId = session.user.userId;
  if (!selectedCharId) redirect("/boskierp/select-character");
  const [result] = await server_db.query(
    `
  SELECT 
    ov.id,
    ov.vehicle,
    ov.state,
    JSON_UNQUOTE(JSON_EXTRACT(ov.vehicle, '$.model')) AS model,
    h.vehicle_code,
    c.category,
    n.vehicle_name
  FROM dwb_definitive.owned_vehicles ov
  LEFT JOIN boskie_vehicles.hashes h ON CAST(JSON_UNQUOTE(JSON_EXTRACT(ov.vehicle, '$.model')) AS SIGNED) = h.hash
  LEFT JOIN boskie_vehicles.categories c ON h.vehicle_code = c.vehicle_code
  LEFT JOIN boskie_vehicles.names n ON h.hash = n.hash
  WHERE ov.owner = ?
  `,
    [selectedCharId, userId, userId],
  );

  const rows = result as {
    id: number;
    vehicle: string;
    state: number;
    time: number;
    model: string;
    vehicle_code: string;
    category: string;
    vehicle_name: string;
  }[];
  const parsedVehicles: Vehicle[] = rows?.map((v) => {
    const data = JSON.parse(v.vehicle) as VehicleData;
    return {
      id: v.id,
      model: data.model,
      data: data,
      state: v.state,
      time: v.time,
      category: v.category ?? "GTA",
      displayName: v.vehicle_code,
      displayRealName: v.vehicle_name,
      vehicle: data,
    };
  });

  return (
    <main className="p-8 max-w-screen-lg mx-auto">
      <h1 className="text-3xl font-bold mb-6">Garaż dla {session.user.name}</h1>

      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-2">Postacie</h2>
        <ul className="flex gap-4">
          {characters.map((char: Char) => (
            <li key={char.id} className="border rounded p-2">
              <p>
                {char.firstname} {char.lastname}
              </p>
              <p>ID: {char.id}</p>
            </li>
          ))}
        </ul>
      </section>

      <ClientVehicles vehicles={parsedVehicles} />
    </main>
  );
}
