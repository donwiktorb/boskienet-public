import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions());
  if (!session?.user?.is_admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  await db.query(
    "UPDATE vehicle_requests SET status = 'approved' WHERE id = ?",
    [id],
  );
  return NextResponse.json({ success: true });
}
