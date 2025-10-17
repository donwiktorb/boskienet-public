import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

import { cookies } from "next/headers";
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name } = body;

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const cookieStore = await cookies();
    const linkAccountUserId = cookieStore.get("linkAccountUserId")?.value;
    const hashed = await bcrypt.hash(password, 10);

    if (linkAccountUserId) {
      await db.query(
        "UPDATE users SET email = ?, password = ?, name = ? WHERE id = ?",
        [email, hashed, name, linkAccountUserId],
      );

      return NextResponse.json({
        success: true,
        userId: Number(linkAccountUserId),
      });
    }
    const [rows] = await db.query("SELECT id FROM users WHERE email = ?", [
      email,
    ]);
    if (Array.isArray(rows) && rows.length > 0) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 },
      );
    }

    await db.query(
      "INSERT INTO users (email, password, name) VALUES (?, ?, ?)",
      [email, hashed, name],
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Register Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
