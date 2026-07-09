import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  return NextResponse.json(db.getProductsByGame(game));
}
