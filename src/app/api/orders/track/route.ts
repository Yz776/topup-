import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");
  if (!query) return NextResponse.json({ error: "Query pencarian kosong" }, { status: 400 });

  const q = query.trim().toLowerCase();
  const allOrders = db.getOrders();

  const filtered = allOrders.filter(o =>
    o.id.toLowerCase() === q ||
    o.customerPhone.includes(q) ||
    (o.targetId && o.targetId.toLowerCase() === q)
  );

  return NextResponse.json(filtered.slice(0, 15));
}
