import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import ChangeVehicleClient from "./ChangeGarageClient";
import { getSelectedCharacterId } from "@/lib/chars";

interface VehicleRequest {
  id: number;
  link: string;
  title?: string;
  description?: string;
  image?: string;
  reason?: string;
  votes: number;
}

export default async function Page() {
  const session = await getServerSession(getAuthOptions());
  if (!session || !session.user) return notFound();

  const selectedCharId = session.user.steamHex;
  if (!selectedCharId) return redirect("/boskierp/select-character");

  let pendingVehicles: VehicleRequest[] = [];

  const result = (await db.query(
    "SELECT id, link, title, description, image, votes FROM vehicle_requests WHERE status = 'pending' AND type = 'limit'",
  )) as unknown as [VehicleRequest[]];
  pendingVehicles = result[0];

  let pendingVehiclesCatalog: VehicleRequest[] = [];

  const result5 = (await db.query(
    "SELECT id, link, title, description, image, votes FROM vehicle_requests WHERE status = 'pending' AND type = 'catalog'",
  )) as unknown as [VehicleRequest[]];
  pendingVehiclesCatalog = result5[0];

  return (
    <ChangeVehicleClient
      vehicleId={55555}
      pendingVehicles={pendingVehicles}
      pendingVehiclesCatalog={pendingVehiclesCatalog}
    />
  );
}
