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

interface PageParams {
  params: { slug: string };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getServerSession(getAuthOptions());
  if (!session || !session.user) return notFound();
  const { slug } = await params;
  const vehicleId = parseInt(slug);
  if (!vehicleId || isNaN(vehicleId)) return notFound();

  const selectedCharId = session.user.steamHex;
  if (!selectedCharId) return redirect("/boskierp/select-character");

  const [approved] = (await db.query(
    "SELECT id, link, title, description, image, votes FROM vehicle_requests WHERE status = 'approved' AND type = 'catalog'",
  )) as unknown as [VehicleRequest[]];

  let pendingVehicles: VehicleRequest[] = [];

  if (session.user.is_admin) {
    const result = (await db.query(
      "SELECT id, link, title, description, image, votes FROM vehicle_requests WHERE status = 'pending' AND type = 'catalog'",
    )) as unknown as [VehicleRequest[]];
    pendingVehicles = result[0];
  }

  const deniedResult = (await db.query(
    "SELECT id, link, title, description, image, reason, votes FROM vehicle_requests WHERE status = 'denied' AND user_id = ? AND type = 'catalog'",
    [session.user.userId],
  )) as unknown as [VehicleRequest[]];

  const denied = deniedResult[0];

  return (
    <ChangeVehicleClient
      vehicleId={vehicleId}
      pendingVehicles={pendingVehicles}
      approvedVehicles={approved}
      deniedRequests={denied}
    />
  );
}
