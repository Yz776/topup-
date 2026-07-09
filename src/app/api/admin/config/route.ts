import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(db.getConfig());
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const config = db.updateConfig(body);
    return NextResponse.json({ message: "Konfigurasi sistem berhasil disimpan!", config });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
