import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import ogs from "open-graph-scraper";
export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions());
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { link, message, type } = await req.json();

  if (type != "limit" && type != "catalog")
    return NextResponse.json(
      { error: "Nie wybrano typu do ktorej puli ma to trafic" },
      { status: 400 },
    );

  try {
    const url = new URL(link);
    if (!url.hostname.includes("gta5-mods.com")) {
      return NextResponse.json(
        { error: "Link must be from gta5-mods.com" },
        { status: 400 },
      );
    }
  } catch {
    return NextResponse.json({ error: "Invalid link" }, { status: 400 });
  }

  if (message && (message.includes("http") || message.length > 100)) {
    return NextResponse.json({ error: "Invalid message" }, { status: 400 });
  }

  const [existing] = await db.query(
    "SELECT id FROM vehicle_requests WHERE link = ? LIMIT 1",

    [link],
  );

  if (Array.isArray(existing) && existing.length > 0) {
    return NextResponse.json(
      { error: "Ten link został już zgłoszony." },
      { status: 400 },
    );
  }
  // Fetch Open Graph data
  const { result } = await ogs({ url: link });
  const title = result.ogTitle ?? null;
  const description = result.ogDescription ?? null;
  const image =
    Array.isArray(result.ogImage) && result.ogImage.length > 0
      ? result.ogImage[0].url
      : null;

  await db.query(
    `INSERT INTO vehicle_requests (user_id, link, message, title, description, image, type, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [
      session.user.userId,
      link,
      message ?? null,
      title,
      description,
      image,
      type,
    ],
  );
  return NextResponse.json({ success: true });
}
