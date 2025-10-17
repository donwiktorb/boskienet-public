import { NextResponse } from "next/server";
import { db, server_db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { getSelectedCharacterId } from "@/lib/chars";
import type { VehicleRequest, OwnedVehicle, VehicleReplaced } from "@/types/db";
import { VehicleData } from "@/types/vehicles";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "Missing vehicle id." }, { status: 400 });
  }

  const session = await getServerSession(getAuthOptions());
  if (!session || !session.user) {
    return NextResponse.json({ error: "Brak autoryzacji." }, { status: 401 });
  }

  const { requestId } = await req.json();
  if (!requestId) {
    return NextResponse.json(
      { error: "Nieprawidłowe żądanie." },
      { status: 400 },
    );
  }

  const [requests] = (await db.query(
    "SELECT link, status FROM vehicle_requests WHERE id = ?",
    [requestId],
  )) as unknown as [VehicleRequest[]];

  if (!requests || requests.length === 0) {
    return NextResponse.json(
      { error: "Nieprawidłowe zgłoszenie pojazdu." },
      { status: 400 },
    );
  }

  const [replacedVehicles] = (await db.query(
    "SELECT * FROM vehicle_replaced_catalog WHERE user_id = ? AND vehicle_id =?",
    [session.user.userId, id],
  )) as unknown as [VehicleReplaced[]];

  if (replacedVehicles && replacedVehicles.length > 0) {
    return NextResponse.json(
      { error: "Pojazd został już wcześniej zmieniony." },
      { status: 400 },
    );
  }

  const selectedCharacterId = session.user.steamHex;
  if (!selectedCharacterId) {
    return NextResponse.json(
      { error: "Nie wybrano postaci." },
      { status: 400 },
    );
  }

  const [ownedVehicles] = (await server_db.query(
    "SELECT * FROM owned_vehicles WHERE id = ? AND owner =?",
    [id, selectedCharacterId],
  )) as unknown as [OwnedVehicle[]];

  if (!ownedVehicles || ownedVehicles.length <= 0) {
    return NextResponse.json(
      { error: "To nie jest twój pojazd." },
      { status: 400 },
    );
  }
  const data = JSON.parse(ownedVehicles[0].vehicle) as VehicleData;

  const [categoryRow] = (await db.query(
    `
  SELECT c.category
  FROM hashes h
  LEFT JOIN categories c ON h.vehicle_code = c.vehicle_code
  WHERE h.hash = ?
  `,
    [data.model],
  )) as unknown as [[{ category: string }]];
  const category = categoryRow[0]?.category;
  if (category !== "catalog") {
    return NextResponse.json(
      { error: "To nie jest limitka." },
      { status: 400 },
    );
  }

  const vehicleLink = requests[0].link;
  if (requests[0].status === "taken") {
    return NextResponse.json(
      { error: "Ten pojazd został już przypisany." },
      { status: 403 },
    );
  }

  await db.query(
    "INSERT INTO vehicle_replaced_catalog (user_id, vehicle_id, vehicle_link) VALUES (?, ?, ?)",
    [session.user.userId, id, vehicleLink],
  );

  //await db.query("UPDATE vehicle_requests SET status = ? WHERE id = ?", [
  //  "taken",
  //  requestId,
  //]);

  return NextResponse.json({ success: true });
}
