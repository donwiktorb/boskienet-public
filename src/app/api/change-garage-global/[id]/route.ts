import { NextResponse } from "next/server";
import { db, server_db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { getSelectedCharacterId } from "@/lib/chars";

import type {
  VehicleRequest,
  OwnedVehicle,
  VehicleReplaced,
  GlobalV,
} from "@/types/db";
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

    const [replaceV] = (await conn.query(
      "SELECT * FROM catalog_global WHERE id = ?",
      [requestId],
    )) as unknown as [GlobalV[]];

    if (!replaceV || replaceV.length === 0) {
      await conn.rollback();
      return NextResponse.json(
        { error: "Nieprawidłowe zgłoszenie pojazdu." },
        { status: 400 },
      );
    }
    const replacedV = replaceV[0];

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
    const ownedVeh = ownedVehicles[0];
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
    if (
      category !== "limit" &&
      category !== "limitupdate" &&
      category !== "catalog" &&
      category !== "catalog-global"
    ) {
      await conn.rollback();
      return NextResponse.json(
        { error: "To nie jest limitka ani katalog." },
        { status: 400 },
      );
    }
    const isLimit = category === "limit" || category === "limitupdate";

    // lock history rows to avoid races
    const [[stat]] = (await conn.query(
      `SELECT COUNT(*) AS cnt,
          TIMESTAMPDIFF(HOUR, MAX(created_at), NOW()) AS since_last_h,
          TIMESTAMPDIFF(HOUR, MIN(created_at), NOW()) AS since_first_h
   FROM vehicle_replaced
   WHERE user_id = ? AND vehicle_id = ?
   FOR UPDATE`,
      [session.user.userId, id],
    )) as unknown as [
        [
          {
            cnt: number;
            since_last_h: number | null;
            since_first_h: number | null;
          },
        ],
      ];

    // enforce limits
    if (isLimit) {
      // max 2 total, but the 2nd must be within 24h of the 1st
      if (
        stat.cnt >= 2 ||
        (stat.cnt === 1 && (stat.since_first_h ?? 999) > 24)
      ) {
        await conn.rollback();
        return NextResponse.json(
          {
            error:
              "Limitka: możesz zmienić jeszcze raz tylko w ciągu 24h od pierwszej zmiany.",
          },
          { status: 400 },
        );
      }
    } else {
      // non-limit: allow again only if the last change was ≤ 24h ago
      if (stat.cnt >= 1 && (stat.since_last_h ?? 999) > 24) {
        await conn.rollback();
        return NextResponse.json(
          {
            error:
              "Możesz zmienić ponownie tylko w ciągu 24h od ostatniej zmiany.",
          },
          { status: 400 },
        );
      }
    }

    let vdata2 = JSON.parse(ownedVeh.vehicle) as VehicleData;
    const oldModel2 = vdata2.model;
    vdata2.model = replacedV.hash;

    const randInt = (n: number) => {



  return Math.floor(Math.random() * n);
    };

    function genDWB(): string {
      const num = randInt(1000); 
      const three = num.toString().padStart(3, "0");
      return `DWB ${three}`; 
    }

    const [res] = await server_db.query(
      `INSERT INTO owned_vehicles (owner, state, plate, vehicle, stored, model) VALUES(?,?,?,?,?,?)`,
      [
        selectedCharacterId,
        1,
        genDWB(),
        JSON.stringify(vdata2),
        1,
        vdata2.model,
      ],
    );

    if (isLimit) {
      await server_db.query(
        `INSERT INTO owned_vehicles (owner, state, plate, vehicle, stored, model) VALUES(?,?,?,?,?,?)`,
        [
          selectedCharacterId,
          1,
          genDWB(),
          JSON.stringify(vdata2),
          1,
          vdata2.model,
        ],
      );
    }
    const newId = (res as any).insertId;

    await server_db.query("UPDATE owned_vehicles SET owner =? WHERE id = ?", [
      "DWB_REPLACED",
      id,
    ]);

    // history
    await conn.query(
      "INSERT INTO vehicle_replaced (user_id, vehicle_id, vehicle_link, old_model, new_model) VALUES (?, ?, ?, ?, ?)",
      [session.user.userId, newId, "NONE", oldModel2, vdata2.model],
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
