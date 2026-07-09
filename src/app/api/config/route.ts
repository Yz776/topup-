import { NextResponse } from "next/server";
import { db } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = db.getConfig();
  return NextResponse.json({
    maintenanceMode: config.maintenanceMode || false,
    maintenanceMessage: config.maintenanceMessage || "",
    priceMarkupPercent: config.priceMarkupPercent ?? 8
  });
}
