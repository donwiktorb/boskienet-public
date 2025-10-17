import NextAuth from "next-auth";

declare module "next-auth" {
  interface Char {
    id: number;
    firstname: string;
    lastname: string;
  }
  interface Session {
    user: {
      id: string;
      userId: string;
      accountId?: string | null;
      discordId?: string | null;
      steamId?: string | null;
      steamHex?: string | null;
      chars?: Char[] | null;
      is_admin?: boolean;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface User {
    id: string;
    userId?: string;
    accountId?: string | null;
    discordId?: string | null;
    steamId?: string | null;
    steamHex?: string | null;
    chars?: Char[] | null;
    is_admin?: boolean;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  }

  interface JWT {
    userId?: string;
    accountId?: string | null;
    discordId?: string | null;
    steamId?: string | null;
    steamHex?: string | null;
    chars?: Char[] | null;
    is_admin?: boolean;
    email?: string | null;
    name?: string | null;
  }
}
