import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/database";
import {
  triggerApigamesTopup,
  handleOrderStatusNotifications
} from "@/lib/services";
import { PaymentStatus, TopupStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    console.log("[Midtrans Callback Received]", payload);

    const orderId = payload.order_id;
    const transactionStatus = payload.transaction_status;
    const fraudStatus = payload.fraud_status;

    const order = db.getOrderById(orderId);
    if (!order) {
      console.warn(`[Midtrans Callback] Order ${orderId} not found in database.`);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check payment completion status
    const isSettled =
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && fraudStatus === "accept");

    if (isSettled && order.paymentStatus !== PaymentStatus.PAID) {
      console.log(`[Midtrans Callback] Order ${orderId} successfully PAID!`);

      // 1. Update order status to paid
      db.updateOrder(orderId, {
        paymentStatus: PaymentStatus.PAID,
        topupStatus: TopupStatus.PROCESSING
      });

      const paidOrder = db.getOrderById(orderId)!;

      // 2. Send WA alert
      await handleOrderStatusNotifications(paidOrder, "paid");

      // 3. Fire immediate top-up request to apigames.id
      const digiRes = await triggerApigamesTopup(paidOrder);

      // 4. Update order with provider results
      db.updateOrder(orderId, {
        topupStatus: digiRes.status,
        providerSn: digiRes.sn,
        providerNote: digiRes.note
      });

      // 5. Notify outcome
      const finalizedOrder = db.getOrderById(orderId)!;
      if (digiRes.status === TopupStatus.SUCCESS) {
        await handleOrderStatusNotifications(finalizedOrder, "topup_completed");
      } else {
        await handleOrderStatusNotifications(finalizedOrder, "topup_failed");
      }
    } else if (transactionStatus === "expire" || transactionStatus === "cancel") {
      db.updateOrder(orderId, {
        paymentStatus: PaymentStatus.EXPIRED,
        topupStatus: TopupStatus.FAILED,
        providerNote: `Sistem dibatalkan oleh Midtrans: ${transactionStatus}`
      });
    } else if (transactionStatus === "deny") {
      db.updateOrder(orderId, {
        paymentStatus: PaymentStatus.FAILED,
        topupStatus: TopupStatus.FAILED,
        providerNote: "Pembayaran ditolak (Deny) oleh Midtrans"
      });
    }

    return NextResponse.json({ status: "success" });
  } catch (err: any) {
    console.error("[Midtrans Callback processing error]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
