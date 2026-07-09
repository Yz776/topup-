import { NextRequest, NextResponse } from "next/server";
import { db, hashPassword } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) {
      return NextResponse.json({ error: "Username dan Password wajib diisi" }, { status: 400 });
    }

    const user = db.getUserByUsername(username);
    if (!user) {
      return NextResponse.json({ error: "Username atau Password salah" }, { status: 400 });
    }

    const hash = hashPassword(password);
    if (user.passwordHash !== hash) {
      return NextResponse.json({ error: "Username atau Password salah" }, { status: 400 });
    }

    const { passwordHash, ...userResponse } = user;
    return NextResponse.json({ message: "Login berhasil", user: userResponse });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
