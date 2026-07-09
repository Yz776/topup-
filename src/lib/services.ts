import crypto from "crypto";
import { db } from "./database";
import { Order, PaymentStatus, TopupStatus } from "./types";

// Generate MD5 hash (apigames.id uses MD5 for all signatures)
function md5(str: string): string {
  return crypto.createHash("md5").update(str).digest("hex");
}

// Game code mapping for apigames.id cek-akun API.
// apigames.id supports: "mobilelegend" and "freefire" for nickname verification.
const GAME_CHECKER_CODES: Record<string, string> = {
  "mobile-legends": "mobilelegend",
  "free-fire": "freefire",
};

// apigames.id product code prefixes per game.
// apigames.id uses custom product codes — the application stores product codes
// like ML86, FF50, PUBG60, etc. apigames.id accepts these directly as the "produk"
// field (or with AG prefix like AGML80). We pass the product code as-is; the
// merchant must ensure the codes match their apigames.id product catalog.
// For ML, the "tujuan" (destination) is userID and "server_id" is the zone/server ID.

/**
 * Real game account verification via apigames.id cek-username API.
 * Currently supports Mobile Legends and Free Fire.
 * Throws an error if credentials are missing or the API call fails.
 */
export async function verifyGameAccount(game: string, targetId: string, targetZoneId?: string): Promise<string> {
  if (!targetId || targetId.trim().length < 3) {
    throw new Error("ID Game tidak valid (terlalu pendek)");
  }

  const config = db.getConfig();

  if (!config.apigamesMerchantId || !config.apigamesSecretKey) {
    throw new Error("Verifikasi akun game tidak tersedia. Silakan konfigurasikan kredensial apigames.id di Admin Panel → Kunci API.");
  }

  const gameCode = GAME_CHECKER_CODES[game];
  if (!gameCode) {
    // For games without a cek-username endpoint (PUBG, Genshin, Valorant),
    // return the raw target ID — no nickname verification available.
    return targetId;
  }

  // apigames.id cek-username signature: md5(merchant_id + secret_key)
  // NOTE: for cek-username it's a DIRECT CONCATENATION (no separator),
  // different from the transaction signature which uses ":" separator.
  const signature = md5(config.apigamesMerchantId + config.apigamesSecretKey);

  // For ML, the user_id parameter format is: userID + serverID (e.g., 123456781234)
  const userId = game === "mobile-legends" && targetZoneId
    ? `${targetId}${targetZoneId}`
    : targetId;

  const url = `https://v1.apigames.id/merchant/${config.apigamesMerchantId}/cek-username/${gameCode}?user_id=${encodeURIComponent(userId)}&signature=${signature}`;

  console.log(`[apigames.id Cek-Akun] Verifying ${game} account: ${userId}`);

  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`apigames.id Cek-Akun API Error: ${response.status} - ${errText}`);
  }

  const data = await response.json();

  // apigames.id response:
  // { status: 1, rc: 0, message: "Data Found"|"Data Not Found", data: { is_valid: bool, username: string }, ts: ... }
  if (data.status !== 1) {
    throw new Error(data.error_msg || "Respon apigames.id tidak valid");
  }

  if (data.data && data.data.is_valid && data.data.username) {
    return data.data.username;
  }

  throw new Error(data.message || "ID Game tidak ditemukan atau tidak valid. Periksa kembali ID dan Server ID Anda.");
}

/**
 * Real Midtrans Snap payment integration.
 * Creates a Snap transaction and returns the redirect URL for the customer.
 * Throws an error if Midtrans Server Key is not configured or the API call fails.
 */
export async function chargeMidtransPayment(order: Order): Promise<{ snapToken: string; redirectUrl: string }> {
  const config = db.getConfig();

  if (!config.midtransServerKey) {
    throw new Error("Midtrans Server Key belum dikonfigurasi. Silakan atur di Admin Panel → Kunci API.");
  }

  const isProd = config.midtransIsProduction;
  const baseUrl = isProd
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";

  const authHeader = "Basic " + Buffer.from(config.midtransServerKey + ":").toString("base64");

  // Build the finish URL so Midtrans redirects the customer back to our tracker after payment
  const appBaseUrl = config.appBaseUrl || "http://localhost:3003";
  const finishUrl = `${appBaseUrl}/?tab=track&order=${order.id}`;

  const payload = {
    transaction_details: {
      order_id: order.id,
      gross_amount: Math.round(order.price),
    },
    item_details: [{
      id: order.productCode,
      price: Math.round(order.price),
      quantity: 1,
      name: `${order.game.toUpperCase()} - ${order.productName}`.substring(0, 50),
    }],
    customer_details: {
      email: order.customerEmail || "customer@example.com",
      phone: order.customerPhone,
      first_name: order.customerPhone,
    },
    credit_card: { secure: true },
    callbacks: {
      finish: finishUrl,
    },
  };

  console.log(`[Midtrans] Creating Snap transaction for order ${order.id} amount ${order.price}`);

  const response = await fetch(baseUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Authorization": authHeader,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Midtrans API Error: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  return {
    snapToken: data.token,
    redirectUrl: data.redirect_url,
  };
}

/**
 * Real apigames.id top-up integration.
 * Sends a transaction request to apigames.id to deliver the game item.
 * Throws an error if credentials are not configured or the API call fails.
 */
export interface ApigamesResult {
  status: TopupStatus;
  sn?: string;
  note?: string;
}

export async function triggerApigamesTopup(order: Order): Promise<ApigamesResult> {
  const config = db.getConfig();

  if (!config.apigamesMerchantId || !config.apigamesSecretKey) {
    throw new Error("apigames.id credentials belum dikonfigurasi. Silakan atur di Admin Panel → Kunci API.");
  }

  // apigames.id transaction signature: md5(merchant_id:secret_key:ref_id)
  // NOTE: uses ":" as separator (different from cek-username which uses direct concat)
  const signature = md5(`${config.apigamesMerchantId}:${config.apigamesSecretKey}:${order.id}`);

  // For ML, "tujuan" is userID and "server_id" is the zone/server ID.
  // For other games, "tujuan" is the target ID and "server_id" is "" (empty string).
  const tujuan = order.targetId;
  const serverId = order.targetZoneId || "";

  const payload = {
    ref_id: order.id,
    merchant_id: config.apigamesMerchantId,
    produk: order.productCode,
    tujuan,
    server_id: serverId,
    signature,
  };

  console.log(`[apigames.id] Sending top-up request for order ${order.id}`, payload);

  const response = await fetch("https://v1.apigames.id/v2/transaksi", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`apigames.id API Error: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  console.log(`[apigames.id] API Response for ${order.id}:`, data);

  // apigames.id error response: { error_msg: "...", status: 0 }
  if (data.status === 0) {
    return {
      status: TopupStatus.FAILED,
      note: data.error_msg || "Transaksi ditolak oleh apigames.id",
    };
  }

  // apigames.id success response: { data: { status, sn, message, trx_id, ... }, status: 1 }
  const digiData = data.data;
  if (!digiData) {
    throw new Error("Format respon apigames.id tidak valid: Data kosong");
  }

  // Status values from apigames.id: "Pending" | "Sukses" | "Gagal"
  const statusStr = (digiData.status || "").toLowerCase();

  let status = TopupStatus.PROCESSING;
  if (statusStr === "sukses") {
    status = TopupStatus.SUCCESS;
  } else if (statusStr === "gagal") {
    status = TopupStatus.FAILED;
  }

  return {
    status,
    sn: digiData.sn || undefined,
    note: digiData.message || undefined,
  };
}

/**
 * Real WhatsApp Bot notification service.
 * Sends a WhatsApp message to the customer's phone number.
 * Compatible with Fonnte / Wapanels / generic WA Bot APIs that accept
 * { token, phone, message, sender } in the JSON body.
 *
 * Returns false (and logs to DB as failed) if the WA Bot is not configured
 * or the API call fails. Order processing is NOT blocked by WA failures.
 */
export async function sendWhatsAppNotification(phone: string, message: string, orderId: string): Promise<boolean> {
  const config = db.getConfig();
  if (!phone) return false;

  if (!config.waBotApiUrl || !config.waBotToken) {
    console.warn(`[WA Bot] Tidak dikonfigurasi. Pesanan ${orderId} tidak dapat mengirim notifikasi WhatsApp.`);
    return false;
  }

  // Normalize phone number (convert 08xxx to 628xxx)
  let normalizedPhone = phone.trim().replace(/[^0-9]/g, "");
  if (normalizedPhone.startsWith("0")) {
    normalizedPhone = "62" + normalizedPhone.substring(1);
  }

  const cleanMessage = `[GameTopup] \n\n${message}\n\nTerima kasih telah menggunakan layanan Game Topup Portal.`;

  console.log(`[WA Bot] Sending to ${normalizedPhone} for order ${orderId}`);

  try {
    const payload: Record<string, string> = {
      token: config.waBotToken,
      phone: normalizedPhone,
      message: cleanMessage,
      sender: config.waBotNumber,
    };

    const response = await fetch(config.waBotApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      db.logWhatsApp(orderId, normalizedPhone, cleanMessage, "success");
      return true;
    }

    const text = await response.text();
    console.warn(`[WA Bot] Error sending message: ${response.status} - ${text}`);
    db.logWhatsApp(orderId, normalizedPhone, cleanMessage, "failed");
    return false;
  } catch (err: any) {
    console.error("[WA Bot Error]", err);
    db.logWhatsApp(orderId, normalizedPhone, cleanMessage, "failed");
    return false;
  }
}

/**
 * Orchestrator helper: Sends alerts when order status changes
 */
export async function handleOrderStatusNotifications(order: Order, type: "created" | "paid" | "topup_completed" | "topup_failed") {
  let message = "";
  const formattedPrice = "Rp " + order.price.toLocaleString("id-ID");

  switch (type) {
    case "created": {
      const methodLabel = order.paymentMethod === "midtrans" ? "ONLINE PAYMENT (QRIS/VA)" : "BALANCE WALLET";
      message = `Halo! Pesanan ${order.id} telah dibuat.\n\n` +
        `Game: ${order.game.toUpperCase()}\n` +
        `Item: ${order.productName}\n` +
        `ID Game: ${order.targetId} ${order.targetZoneId ? `(${order.targetZoneId})` : ""}\n` +
        `Nama Akun: ${order.verifiedNickname || "-"}\n` +
        `Total Tagihan: ${formattedPrice}\n` +
        `Metode: ${methodLabel}\n\n` +
        `Silakan selesaikan pembayaran agar saldo/diamonds langsung terkirim secara otomatis.`;
      break;
    }

    case "paid":
      message = `PEMBAYARAN DITERIMA! Pesanan ${order.id} telah lunas.\n\n` +
        `Game: ${order.game.toUpperCase()}\n` +
        `Item: ${order.productName}\n` +
        `Nama Akun: ${order.verifiedNickname || "-"}\n\n` +
        `Sistem sedang mengirim top-up ke akun Anda secara otomatis. Mohon tunggu beberapa saat.`;
      break;

    case "topup_completed":
      message = `TOP-UP BERHASIL! Pesanan ${order.id} selesai dikirim.\n\n` +
        `Game: ${order.game.toUpperCase()}\n` +
        `Item: ${order.productName}\n` +
        `ID Game: ${order.targetId}\n` +
        `Nama Akun: ${order.verifiedNickname || "-"}\n` +
        `SN: ${order.providerSn || "-"}\n\n` +
        `Terima kasih sudah berbelanja!`;
      break;

    case "topup_failed":
      message = `TOP-UP GAGAL. Mohon maaf, pesanan ${order.id} tidak dapat diselesaikan.\n\n` +
        `Game: ${order.game.toUpperCase()}\n` +
        `Item: ${order.productName}\n` +
        `Catatan: ${order.providerNote || "Ada gangguan provider"}\n\n` +
        `Uang Anda aman. Tim CS kami akan segera menghubungi Anda untuk refund atau pengiriman ulang.`;
      break;
  }

  await sendWhatsAppNotification(order.customerPhone, message, order.id);
}

// Re-export for convenience
export { PaymentStatus, TopupStatus };
