import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions());
  if (!session?.user?.steamHex) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
    });
  }

  const { id } = await req.json();
  const charId = session.user.steamHex;
  const [existingVotes] = await db.query(
    "SELECT * FROM vehicle_votes WHERE vehicle_id = ? AND char_id = ?",
    [id, charId],
  );

  if ((existingVotes as any[]).length > 0) {
    return new Response(JSON.stringify({ error: "Already voted" }), {
      status: 409,
    });
  }

  // Register vote
  await db.query(
    "INSERT INTO vehicle_votes (vehicle_id, char_id) VALUES (?, ?)",
    [id, charId],
  );

  await db.query("UPDATE catalog_global SET votes = votes + 1 WHERE id = ?", [
    id,
  ]);

  return new Response(JSON.stringify({ success: true }));
}
