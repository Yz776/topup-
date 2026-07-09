export enum PaymentStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  EXPIRED = "EXPIRED",
  FAILED = "FAILED"
}

export enum TopupStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED"
}

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: "admin" | "member";
  balance: number;
  createdAt: string;
}

export interface GameProduct {
  code: string; // Product code in apigames.id (e.g., ML86, FF50)
  name: string; // e.g. 86 Diamonds
  game: string; // e.g. mobile-legends
  price: number; // Selling price
  originalPrice: number; // apigames.id cost price
  status: "active" | "inactive";
}

export interface Order {
  id: string;
  userId?: string; // Optional for guest topups
  game: string; // e.g. mobile-legends
  targetId: string; // Game account ID
  targetZoneId?: string; // Zone ID if MLBB
  verifiedNickname?: string; // Checked nickname of the game user
  productCode: string;
  productName: string;
  price: number;
  paymentMethod: string; // e.g. midtrans, balance
  paymentStatus: PaymentStatus;
  topupStatus: TopupStatus;
  snapToken?: string;
  snapRedirectUrl?: string;
  customerPhone: string;
  customerEmail: string;
  providerSn?: string; // Serial Number from apigames.id
  providerNote?: string; // Status message from apigames.id
  appliedPromoCode?: string;
  discountAmount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SystemConfig {
  midtransServerKey: string;
  midtransClientKey: string;
  midtransIsProduction: boolean;
  apigamesMerchantId: string;
  apigamesSecretKey: string;
  waBotApiUrl: string;
  waBotToken: string;
  waBotNumber: string;
  appBaseUrl: string; // Public base URL of the deployment, used for Midtrans finish callback
  priceMarkupPercent?: number; // Automatic markup / fee percentage
  maintenanceMode?: boolean; // Global maintenance toggle
  maintenanceMessage?: string; // Custom maintenance message
}

export interface WhatsAppLog {
  id: string;
  orderId: string;
  phone: string;
  message: string;
  status: "success" | "failed";
  timestamp: string;
}
