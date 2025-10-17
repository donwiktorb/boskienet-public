import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
export async function GET(req: NextRequest) {
  const session = await getServerSession(getAuthOptions(req));

  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const token = jwt.sign(
    {
      id: session.user.id,
      name: session.user.name,
    },

    process.env.NEXTAUTH_SECRET!,
    { expiresIn: "1h" },
  );

  return new Response(JSON.stringify({ token }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
