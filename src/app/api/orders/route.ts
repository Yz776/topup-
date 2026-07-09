import { NextRequest, NextResponse } from "next/server";
import { db, PROMO_CODES } from "@/lib/database";
import {
  chargeMidtransPayment,
  triggerApigamesTopup,
  handleOrderStatusNotifications
} from "@/lib/services";
import { PaymentStatus, TopupStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const {
      userId,
      game,
      targetId,
      zoneId,
      verifiedNickname,
      productCode,
      paymentMethod,
      customerPhone,
      customerEmail,
      promoCode
    } = await req.json();

    if (!game || !targetId || !productCode || !customerPhone) {
      return NextResponse.json({ error: "Parameter pesanan tidak lengkap" }, { status: 400 });
    }

    const product = db.getProductByCode(productCode);
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan atau tidak aktif" }, { status: 400 });
    }

    // Check user if member
    const memberUser = userId ? db.getUserById(userId) : undefined;

    // Base price is discounted 5% for logged-in members
    const basePrice = memberUser ? Math.round(product.price * 0.95) : product.price;

    // Apply promo/coupon code discount if any
    let appliedPromoCode: string | undefined = undefined;
    let discountAmount = 0;

    if (promoCode) {
      const cleanCode = promoCode.trim().toUpperCase();
      const promo = PROMO_CODES[cleanCode];
      if (promo) {
        appliedPromoCode = cleanCode;
        discountAmount = Math.round((basePrice * promo.percent) / 100);
        if (promo.maxDiscount && discountAmount > promo.maxDiscount) {
          discountAmount = promo.maxDiscount;
        }
      }
    }

    const finalPrice = basePrice - discountAmount;

    // Handle pay-with-balance option
    if (paymentMethod === "balance") {
      if (!memberUser) {
        return NextResponse.json(
          { error: "Silakan login untuk membayar menggunakan Saldo Akun" },
          { status: 400 }
        );
      }
      if (memberUser.balance < finalPrice) {
        return NextResponse.json({ error: "Saldo Akun tidak mencukupi" }, { status: 400 });
      }
    }

    // Create internal order
    const order = db.createOrder({
      userId: memberUser?.id,
      game,
      targetId,
      targetZoneId: zoneId,
      verifiedNickname: verifiedNickname || undefined,
      productCode,
      productName: product.name,
      price: finalPrice,
      paymentMethod,
      paymentStatus: PaymentStatus.PENDING,
      topupStatus: TopupStatus.PENDING,
      customerPhone,
      customerEmail: customerEmail || "customer@example.com",
      appliedPromoCode,
      discountAmount
    });

    // Handle Instant Balance payment
    if (paymentMethod === "balance" && memberUser) {
      // Deduct balance instantly
      db.updateUserBalance(memberUser.id, -finalPrice);

      // Mark as paid instantly
      db.updateOrder(order.id, {
        paymentStatus: PaymentStatus.PAID,
        topupStatus: TopupStatus.PROCESSING
      });

      const updatedOrder = db.getOrderById(order.id)!;

      // Trigger alerts
      await handleOrderStatusNotifications(updatedOrder, "created");
      await handleOrderStatusNotifications(updatedOrder, "paid");

      // Direct apigames.id Topup Trigger asynchronously (fire-and-forget with error logging)
      triggerApigamesTopup(updatedOrder)
        .then(async (digiRes) => {
          db.updateOrder(updatedOrder.id, {
            topupStatus: digiRes.status,
            providerSn: digiRes.sn,
            providerNote: digiRes.note
          });

          const finalOrder = db.getOrderById(updatedOrder.id)!;
          if (digiRes.status === TopupStatus.SUCCESS) {
            await handleOrderStatusNotifications(finalOrder, "topup_completed");
          } else if (digiRes.status === TopupStatus.FAILED) {
            await handleOrderStatusNotifications(finalOrder, "topup_failed");
          }
        })
        .catch(async (err: any) => {
          console.error(`[apigames.id Async Error] Order ${updatedOrder.id}:`, err.message);
          db.updateOrder(updatedOrder.id, {
            topupStatus: TopupStatus.FAILED,
            providerNote: "Gagal terhubung ke apigames.id: " + err.message
          });
          const failedOrder = db.getOrderById(updatedOrder.id)!;
          await handleOrderStatusNotifications(failedOrder, "topup_failed");
        });

      return NextResponse.json(
        { message: "Pembelian sukses menggunakan saldo akun!", order: db.getOrderById(order.id) },
        { status: 201 }
      );
    }

    // Handle Midtrans Snap Payment Link creation
    const payDetails = await chargeMidtransPayment(order);

    // Update order details with SNAP Token and Redirect URL
    const finalOrder = db.updateOrder(order.id, {
      snapToken: payDetails.snapToken,
      snapRedirectUrl: payDetails.redirectUrl
    });

    // Trigger initial created WhatsApp notification
    await handleOrderStatusNotifications(finalOrder!, "created");

    return NextResponse.json(
      { message: "Pesanan berhasil dibuat, silakan lakukan pembayaran", order: finalOrder },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Order creation error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
