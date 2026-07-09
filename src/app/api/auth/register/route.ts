import { NextRequest, NextResponse } from "next/server";
import { db, hashPassword } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { username, email, phone, password } = await req.json();

    if (!username || !email || !phone || !password) {
      return NextResponse.json({ error: "Semua kolom wajib diisi" }, { status: 400 });
    }

    const existingUser = db.getUserByUsername(username);
    if (existingUser) {
      return NextResponse.json({ error: "Username sudah digunakan" }, { status: 400 });
    }

    const hash = hashPassword(password);
    const newUser = db.createUser({
      username,
      email,
      phone,
      passwordHash: hash,
      role: "member",
      balance: 0
    });

    const { passwordHash, ...userResponse } = newUser;
    return NextResponse.json({ message: "Registrasi berhasil", user: userResponse }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
