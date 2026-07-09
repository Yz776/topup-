import { NextRequest, NextResponse } from "next/server";
import { verifyGameAccount } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { game, targetId, zoneId } = await req.json();
    if (!game || !targetId) {
      return NextResponse.json({ error: "Game dan ID Target wajib diisi" }, { status: 400 });
    }

    const verifiedNickname = await verifyGameAccount(game, targetId, zoneId);
    return NextResponse.json({ verifiedNickname });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
