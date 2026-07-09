import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/database";
import { handleOrderStatusNotifications } from "@/lib/services";
import { TopupStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * apigames.id Webhook / Report Callback.
 *
 * apigames.id sends a POST request to this endpoint when a transaction
 * status changes (e.g., from "Pending" to "Sukses" or "Gagal").
 *
 * The merchant must configure this webhook URL in the apigames.id member
 * dashboard. The URL should be: https://yourdomain.com/api/callback/apigames
 *
 * Expected payload (apigames.id format):
 * {
 *   "ref_id": "TRXxxxx",
 *   "status": "Sukses" | "Gagal" | "Pending",
 *   "sn": "serial number",
 *   "message": "status message",
 *   "trx_id": "apigames internal trx id",
 *   ...
 * }
 *
 * NOTE: apigames.id may send the payload either at the root level or nested
 * under a "data" key. We handle both formats for robustness.
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    console.log("[apigames.id Callback Received]", payload);

    // apigames.id webhook payload can be at root or under "data"
    const data = payload.data || payload;
    const refId = data.ref_id || payload.ref_id;
    const status = (data.status || payload.status || "").toString().toLowerCase();
    const sn = data.sn || payload.sn;
    const message = data.message || payload.message;

    if (!refId) {
      return NextResponse.json({ error: "Ref ID required" }, { status: 400 });
    }

    const order = db.getOrderById(refId);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    let topupStatus = TopupStatus.PROCESSING;
    if (status === "sukses") {
      topupStatus = TopupStatus.SUCCESS;
    } else if (status === "gagal") {
      topupStatus = TopupStatus.FAILED;
    }

    // Update database with provider results
    db.updateOrder(refId, {
      topupStatus,
      providerSn: sn || order.providerSn,
      providerNote: message || order.providerNote
    });

    const updatedOrder = db.getOrderById(refId)!;

    // Only send notification if status transitioned
    if (topupStatus === TopupStatus.SUCCESS && order.topupStatus !== TopupStatus.SUCCESS) {
      await handleOrderStatusNotifications(updatedOrder, "topup_completed");
    } else if (topupStatus === TopupStatus.FAILED && order.topupStatus !== TopupStatus.FAILED) {
      await handleOrderStatusNotifications(updatedOrder, "topup_failed");
    }

    return NextResponse.json({ status: "processed" });
  } catch (err: any) {
    console.error("[apigames.id Callback error]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
