import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { username, amount } = await req.json();
    if (!username || !amount) {
      return NextResponse.json({ error: "Username dan Jumlah wajib diisi" }, { status: 400 });
    }

    const user = db.getUserByUsername(username);
    if (!user) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    db.updateUserBalance(user.id, Number(amount));
    return NextResponse.json({
      message: `Berhasil menambahkan saldo Rp ${Number(amount).toLocaleString()} ke ${username}`,
      user: db.getUserByUsername(username)
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
