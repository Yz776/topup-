import { NextResponse } from "next/server";
import { db } from "@/lib/database";
import { PaymentStatus, TopupStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const orders = db.getOrders();
    const users = db.getUsers();
    const products = db.getProducts();

    const totalIncome = orders
      .filter(o => o.paymentStatus === PaymentStatus.PAID)
      .reduce((sum, o) => sum + o.price, 0);

    const pendingCount = orders.filter(o => o.paymentStatus === PaymentStatus.PENDING).length;
    const successCount = orders.filter(o => o.topupStatus === TopupStatus.SUCCESS).length;
    const failedCount = orders.filter(o => o.topupStatus === TopupStatus.FAILED).length;

    return NextResponse.json({
      totalIncome,
      totalOrdersCount: orders.length,
      usersCount: users.length,
      productsCount: products.length,
      statusCounts: {
        pending: pendingCount,
        success: successCount,
        failed: failedCount
      }
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
