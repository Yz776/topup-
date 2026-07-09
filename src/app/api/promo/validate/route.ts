import { NextRequest, NextResponse } from "next/server";
import { PROMO_CODES } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { code, price } = await req.json();
    if (!code || !price) {
      return NextResponse.json({ error: "Kode promo dan harga wajib disertakan" }, { status: 400 });
    }

    const uppercaseCode = code.trim().toUpperCase();
    const promo = PROMO_CODES[uppercaseCode];

    if (!promo) {
      return NextResponse.json({ error: "Kode promo tidak valid atau telah kedaluwarsa" }, { status: 400 });
    }

    const discountPercent = promo.percent;
    let discountAmount = Math.round((price * discountPercent) / 100);
    if (promo.maxDiscount && discountAmount > promo.maxDiscount) {
      discountAmount = promo.maxDiscount;
    }

    return NextResponse.json({
      valid: true,
      code: uppercaseCode,
      percent: discountPercent,
      discountAmount,
      description: promo.description
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
