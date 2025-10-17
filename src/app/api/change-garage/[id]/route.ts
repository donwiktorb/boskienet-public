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
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [requests] = (await conn.query(
      "SELECT link, status FROM vehicle_requests WHERE id = ? FOR UPDATE",
      [requestId],
    )) as unknown as [VehicleRequest[]];

    if (!requests || requests.length === 0) {
      await conn.rollback();
      return NextResponse.json(
        { error: "Nieprawidłowe zgłoszenie pojazdu." },
        { status: 400 },
      );
    }

    const [replacedVehicles] = (await conn.query(
      "SELECT * FROM vehicle_replaced WHERE user_id = ? AND vehicle_id =?",
      [session.user.userId, id],
    )) as unknown as [VehicleReplaced[]];

    if (replacedVehicles && replacedVehicles.length > 0) {
      await conn.rollback();
      return NextResponse.json(
        { error: "Pojazd został już wcześniej zmieniony." },
        { status: 400 },
      );
    }

    const selectedCharacterId = session.user.steamHex;
    if (!selectedCharacterId) {
      await conn.rollback();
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
      await conn.rollback();
      return NextResponse.json(
        { error: "To nie jest twój pojazd." },
        { status: 400 },
      );
    }
    const data = JSON.parse(ownedVehicles[0].vehicle) as VehicleData;

    const [categoryRow] = (await conn.query(
      `
  SELECT c.category
  FROM hashes h
  LEFT JOIN categories c ON h.vehicle_code = c.vehicle_code
  WHERE h.hash = ?
  `,
      [data.model],
    )) as unknown as [[{ category: string }]];
    const category = categoryRow[0]?.category;
    if (category !== "limit" && category !== "limitupdate") {
      await conn.rollback();
      return NextResponse.json(
        { error: "To nie jest limitka." },
        { status: 400 },
      );
    }

    const vehicleLink = requests[0].link;
    if (requests[0].status === "taken") {
      await conn.rollback();
      return NextResponse.json(
        { error: "Ten pojazd został już przypisany." },
        { status: 403 },
      );
    }

    await conn.query("UPDATE vehicle_requests SET status = ? WHERE id = ?", [
      "taken",
      requestId,
    ]);
    await conn.query(
      "INSERT INTO vehicle_replaced (user_id, vehicle_id, vehicle_link) VALUES (?, ?, ?)",
      [session.user.userId, id, vehicleLink],
    );

    await conn.commit();

    return NextResponse.json({ success: true });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return NextResponse.json({ error: "Coś poszło nie tak." }, { status: 500 });
  } finally {
    if (conn) await conn.release();
  }
}
