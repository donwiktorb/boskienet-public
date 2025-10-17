import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions());
  if (!session?.user?.is_admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, reason } = await req.json();
  if (!id || !reason)
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });

  await db.query(
    "UPDATE vehicle_requests SET status = 'denied', reason = ? WHERE id = ?",
    [reason, id],
  );
  return NextResponse.json({ success: true });
}
