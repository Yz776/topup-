import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { code, price, originalPrice, status, name, game } = await req.json();
    if (!code) return NextResponse.json({ error: "Product code required" }, { status: 400 });

    const prod = db.createProduct({
      code,
      name: name || "Diamond Package",
      game: game || "mobile-legends",
      price: Number(price),
      originalPrice: Number(originalPrice || price * 0.9),
      status: status || "active"
    });

    return NextResponse.json({ message: "Produk berhasil diperbarui", product: prod });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
