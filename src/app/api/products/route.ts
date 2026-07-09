import { NextResponse } from "next/server";
import { db } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(db.getProducts());
}
