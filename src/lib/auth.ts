import type { NextAuthOptions } from "next-auth";
import type { NextRequest } from "next/server";
import Discord from "next-auth/providers/discord";
import Credentials from "next-auth/providers/credentials";
import Steam from "next-auth-steam";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db, server_db } from "@/lib/db";
import { getServerSession } from "next-auth";
import type {
  DBUser,
  LinkedAccount,
  ServerUser,
  Character,
} from "@/types/auth";

export const getAuthOptions = (req?: NextRequest): NextAuthOptions => ({
  providers: !req
    ? []
    : [
        Steam(req, { clientSecret: process.env.STEAM_SECRET! }),
        Discord({
          clientId: process.env.DISCORD_CLIENT_ID!,
          clientSecret: process.env.DISCORD_SECRET!,
        }),
        Credentials({
          name: "Credentials",
          credentials: {
            email: { label: "Email", type: "text" },
            password: { label: "Password", type: "password" },
          },
          async authorize(credentials) {
            const [rows] = await db.query(
              "SELECT * FROM users WHERE email = ? LIMIT 1",
              [credentials?.email],
            );
            const users = rows as DBUser[];
            if (!users || users.length === 0) return null;
            const user = users[0];
            const isValid = await bcrypt.compare(
              credentials?.password!,
              user.password,
            );
            if (!isValid) return null;
            return {
              id: user.id.toString(),
              name: user.name,
              email: user.email,
            };
          },
        }),
      ],

  callbacks: {
    async signIn({ account, user }) {
      const provider = account?.provider;
      const accountId = account?.providerAccountId;
      const email = user.email ?? null;
      const name = user.name ?? "Unnamed";

      const cookieStore = await cookies();
      const steamUserId =
        provider === "discord"
          ? cookieStore.get("linkAccountUserId")?.value
          : null;
      let userId = steamUserId;
      let is_admin = false;

      const [existingLinkRows] = await db.query(
        "SELECT user_id FROM users_accounts WHERE provider = ? AND account_id = ?",
        [provider, accountId],
      );
      const existingLink = existingLinkRows as LinkedAccount[];
      if (existingLink.length > 0) userId = existingLink[0].user_id.toString();

      const [isAdminRows] = email
        ? await db.query("SELECT is_admin FROM users WHERE email = ? LIMIT 1", [
            email,
          ])
        : [null];
      const isAdminResult = isAdminRows as { is_admin: boolean }[];
      if (isAdminResult && isAdminResult.length > 0)
        is_admin = isAdminResult[0].is_admin;

      if (!userId) {
        const [foundRows] = email
          ? await db.query(
              "SELECT id, is_admin FROM users WHERE email = ? LIMIT 1",
              [email],
            )
          : [null];
        const found = foundRows as DBUser[];
        if (found && found.length > 0) {
          userId = found[0].id.toString();
          is_admin = found[0].is_admin;
        } else {
          const [res] = await db.query(
            "INSERT INTO users (name, email) VALUES (?, ?)",
            [name, email],
          );
          const result = res as { insertId: number };
          userId = result.insertId.toString();
        }
      }

      if (!(existingLink && existingLink.length > 0)) {
        await db.query(
          "INSERT INTO users_accounts (user_id, provider, account_id) VALUES (?, ?, ?)",
          [userId, provider, accountId],
        );
      }

      const [linkRows] = await db.query(
        "SELECT * FROM users_accounts WHERE user_id = ?",
        [userId],
      );
      const links = linkRows as LinkedAccount[];

      links.forEach((link) => {
        if (link.provider === "discord") user.discordId = link.account_id;
        if (link.provider === "steam") {
          user.steamId = link.account_id;
          user.steamHex = `steam:${BigInt(link.account_id).toString(16)}`;
        }
      });

      user.id = userId!.toString();
      user.accountId = accountId;

      cookieStore.set("linkAccountUserId", userId!.toString(), {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      let chars: Character[] = [];
      if (user.steamHex) {
        const [serverUserRows] = await server_db.query(
          "SELECT * FROM users WHERE identifier = ?",
          [user.steamHex],
        );
        const serverUser = serverUserRows;

        const [charsRows] = await server_db.query(
          "SELECT * FROM characters WHERE identifier = ?",
          [user.steamHex],
        );
        chars = charsRows as Character[];
        //const serverUser = serverUserRows as ServerUser[];
        //if (serverUser && serverUser[0]) {
        //  const data = JSON.parse(serverUser[0].data);
        //  if (Array.isArray(data.chars)) chars = data.chars as Character[];
        //}
      }

      user.chars = chars;
      user.is_admin = is_admin;
      return true;
    },

    async session({ session, token }) {
      session.user = {
        ...session.user,
        userId: token?.userId as string,
        accountId: token?.accountId as string,
        discordId: token?.discordId as string,
        steamId: token?.steamId as string,
        steamHex: token?.steamHex as string,
        chars: token?.chars as Character[],
        is_admin: token?.is_admin as boolean,
      };
      return session;
    },

    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.accountId = user.accountId;
        token.email = user.email;
        token.name = user.name;
        token.discordId = user.discordId;
        token.steamId = user.steamId;
        token.steamHex = user.steamHex;
        token.is_admin = user.is_admin;
        token.chars = user.chars;
      }
      return token;
    },

    async redirect() {
      return "/boskierp";
    },
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  secret: process.env.NEXTAUTH_SECRET,
});

export async function requireAuth() {
  const session = await getServerSession(getAuthOptions());
  if (!session || !session.user) throw new Error("UNAUTHORIZED");
  return session;
}
