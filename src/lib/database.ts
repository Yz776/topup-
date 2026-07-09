import fs from "fs";
import path from "path";
import crypto from "crypto";
import { User, GameProduct, Order, SystemConfig, WhatsAppLog, PaymentStatus, TopupStatus } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

interface DBState {
  users: User[];
  products: GameProduct[];
  orders: Order[];
  config: SystemConfig;
  waLogs: WhatsAppLog[];
}

// Simple SHA-256 password hashing helper
export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

const DEFAULT_CONFIG: SystemConfig = {
  midtransServerKey: process.env.MIDTRANS_SERVER_KEY || "",
  midtransClientKey: process.env.MIDTRANS_CLIENT_KEY || "",
  midtransIsProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
  apigamesMerchantId: process.env.APIGAMES_MERCHANT_ID || "",
  apigamesSecretKey: process.env.APIGAMES_SECRET_KEY || "",
  waBotApiUrl: process.env.WA_BOT_API_URL || "",
  waBotToken: process.env.WA_BOT_TOKEN || "",
  waBotNumber: process.env.WA_BOT_NUMBER || "",
  appBaseUrl: process.env.APP_BASE_URL || "http://localhost:3003",
  priceMarkupPercent: Number(process.env.PRICE_MARKUP_PERCENT) || 8,
  maintenanceMode: false,
  maintenanceMessage: "Mohon maaf, sistem kami sedang dalam pemeliharaan rutin untuk meningkatkan kualitas layanan. Kami akan segera kembali dalam beberapa menit."
};

const DEFAULT_PRODUCTS: GameProduct[] = [
  // ==================== Mobile Legends (MLBB) ====================
  { code: "ML86", name: "86 Diamonds", game: "mobile-legends", price: 20000, originalPrice: 18500, status: "active" },
  { code: "ML172", name: "172 Diamonds", game: "mobile-legends", price: 40000, originalPrice: 37000, status: "active" },
  { code: "ML257", name: "257 Diamonds", game: "mobile-legends", price: 60000, originalPrice: 55000, status: "active" },
  { code: "ML344", name: "344 Diamonds", game: "mobile-legends", price: 80000, originalPrice: 74000, status: "active" },
  { code: "ML706", name: "706 Diamonds", game: "mobile-legends", price: 160000, originalPrice: 148000, status: "active" },
  { code: "ML1412", name: "1412 Diamonds", game: "mobile-legends", price: 300000, originalPrice: 275000, status: "active" },
  { code: "ML2195", name: "2195 Diamonds", game: "mobile-legends", price: 480000, originalPrice: 440000, status: "active" },
  { code: "ML3688", name: "3688 Diamonds", game: "mobile-legends", price: 800000, originalPrice: 735000, status: "active" },
  { code: "MLTW", name: "Weekly Diamond Pass", game: "mobile-legends", price: 28000, originalPrice: 26000, status: "active" },
  { code: "MLTM", name: "Monthly Diamond Pass", game: "mobile-legends", price: 155000, originalPrice: 145000, status: "active" },

  // ==================== Free Fire ====================
  { code: "FF5", name: "5 Diamonds", game: "free-fire", price: 1000, originalPrice: 900, status: "active" },
  { code: "FF50", name: "50 Diamonds", game: "free-fire", price: 8000, originalPrice: 7200, status: "active" },
  { code: "FF70", name: "70 Diamonds", game: "free-fire", price: 10000, originalPrice: 9100, status: "active" },
  { code: "FF140", name: "140 Diamonds", game: "free-fire", price: 20000, originalPrice: 18200, status: "active" },
  { code: "FF355", name: "355 Diamonds", game: "free-fire", price: 50000, originalPrice: 45500, status: "active" },
  { code: "FF720", name: "720 Diamonds", game: "free-fire", price: 100000, originalPrice: 91000, status: "active" },
  { code: "FF1450", name: "1450 Diamonds", game: "free-fire", price: 200000, originalPrice: 182000, status: "active" },
  { code: "FF2180", name: "2180 Diamonds", game: "free-fire", price: 300000, originalPrice: 273000, status: "active" },
  { code: "FF3640", name: "3640 Diamonds", game: "free-fire", price: 500000, originalPrice: 455000, status: "active" },
  { code: "FFMM", name: "Membership Mingguan", game: "free-fire", price: 30000, originalPrice: 28000, status: "active" },
  { code: "FFMB", name: "Membership Bulanan", game: "free-fire", price: 100000, originalPrice: 92000, status: "active" },

  // ==================== PUBG Mobile ====================
  { code: "PUBG60", name: "60 UC", game: "pubg-mobile", price: 14000, originalPrice: 12500, status: "active" },
  { code: "PUBG325", name: "325 UC", game: "pubg-mobile", price: 70000, originalPrice: 62500, status: "active" },
  { code: "PUBG660", name: "660 UC", game: "pubg-mobile", price: 140000, originalPrice: 125000, status: "active" },
  { code: "PUBG1800", name: "1800 UC", game: "pubg-mobile", price: 350000, originalPrice: 312500, status: "active" },
  { code: "PUBG3850", name: "3850 UC", game: "pubg-mobile", price: 700000, originalPrice: 625000, status: "active" },
  { code: "PUBG8100", name: "8100 UC", game: "pubg-mobile", price: 1400000, originalPrice: 1250000, status: "active" },
  { code: "PUBGRP", name: "Royal Pass (RP)", game: "pubg-mobile", price: 140000, originalPrice: 125000, status: "active" },

  // ==================== Genshin Impact ====================
  { code: "GI60", name: "60 Genesis Crystals", game: "genshin-impact", price: 15000, originalPrice: 13500, status: "active" },
  { code: "GI300", name: "300 Genesis Crystals", game: "genshin-impact", price: 75000, originalPrice: 68000, status: "active" },
  { code: "GI980", name: "980 Genesis Crystals", game: "genshin-impact", price: 220000, originalPrice: 198000, status: "active" },
  { code: "GI1980", name: "1980 Genesis Crystals", game: "genshin-impact", price: 440000, originalPrice: 396000, status: "active" },
  { code: "GI3280", name: "3280 Genesis Crystals", game: "genshin-impact", price: 720000, originalPrice: 648000, status: "active" },
  { code: "GIWELKIN", name: "Blessing of the Welkin Moon", game: "genshin-impact", price: 75000, originalPrice: 67000, status: "active" },
  { code: "GIBP", name: "Battle Pass Genshin Impact", game: "genshin-impact", price: 165000, originalPrice: 148000, status: "active" },

  // ==================== Valorant ====================
  { code: "VALO475", name: "475 VP", game: "valorant", price: 55000, originalPrice: 50000, status: "active" },
  { code: "VALO1000", name: "1000 VP", game: "valorant", price: 110000, originalPrice: 100000, status: "active" },
  { code: "VALO2050", name: "2050 VP", game: "valorant", price: 220000, originalPrice: 200000, status: "active" },
  { code: "VALO3650", name: "3650 VP", game: "valorant", price: 380000, originalPrice: 350000, status: "active" },
  { code: "VALO5350", name: "5350 VP", game: "valorant", price: 550000, originalPrice: 500000, status: "active" },
  { code: "VALO11000", name: "11000 VP", game: "valorant", price: 1100000, originalPrice: 1000000, status: "active" },

  // ==================== Honor of Kings ====================
  { code: "HOK60", name: "60 Tokens", game: "honor-of-kings", price: 15000, originalPrice: 13500, status: "active" },
  { code: "HOK300", name: "300 Tokens", game: "honor-of-kings", price: 75000, originalPrice: 68000, status: "active" },
  { code: "HOK980", name: "980 Tokens", game: "honor-of-kings", price: 220000, originalPrice: 198000, status: "active" },
  { code: "HOK1980", name: "1980 Tokens", game: "honor-of-kings", price: 440000, originalPrice: 396000, status: "active" },

  // ==================== Call of Duty Mobile ====================
  { code: "CODM80", name: "80 CP", game: "cod-mobile", price: 15000, originalPrice: 13500, status: "active" },
  { code: "CODM400", name: "400 CP", game: "cod-mobile", price: 75000, originalPrice: 68000, status: "active" },
  { code: "CODM800", name: "800 CP", game: "cod-mobile", price: 140000, originalPrice: 125000, status: "active" },
  { code: "CODM2000", name: "2000 CP", game: "cod-mobile", price: 350000, originalPrice: 312500, status: "active" },
  { code: "CODM5000", name: "5000 CP", game: "cod-mobile", price: 750000, originalPrice: 680000, status: "active" },

  // ==================== League of Legends: Wild Rift ====================
  { code: "WR525", name: "525 Wild Cores", game: "wild-rift", price: 55000, originalPrice: 50000, status: "active" },
  { code: "WR1100", name: "1100 Wild Cores", game: "wild-rift", price: 110000, originalPrice: 100000, status: "active" },
  { code: "WR2250", name: "2250 Wild Cores", game: "wild-rift", price: 220000, originalPrice: 200000, status: "active" },
  { code: "WR4000", name: "4000 Wild Cores", game: "wild-rift", price: 380000, originalPrice: 350000, status: "active" },

  // ==================== Arena of Valor ====================
  { code: "AOV40", name: "40 Vouchers", game: "arena-of-valor", price: 10000, originalPrice: 9100, status: "active" },
  { code: "AOV200", name: "200 Vouchers", game: "arena-of-valor", price: 50000, originalPrice: 45500, status: "active" },
  { code: "AOV410", name: "410 Vouchers", game: "arena-of-valor", price: 100000, originalPrice: 91000, status: "active" },
  { code: "AOV840", name: "840 Vouchers", game: "arena-of-valor", price: 200000, originalPrice: 182000, status: "active" },

  // ==================== One Punch Man: The Strongest ====================
  { code: "OPM60", name: "60 Diamonds", game: "one-punch-man", price: 15000, originalPrice: 13500, status: "active" },
  { code: "OPM300", name: "300 Diamonds", game: "one-punch-man", price: 75000, originalPrice: 68000, status: "active" },
  { code: "OPM980", name: "980 Diamonds", game: "one-punch-man", price: 220000, originalPrice: 198000, status: "active" },

  // ==================== Saint Seiya: Awakening ====================
  { code: "SSA60", name: "60 Diamonds", game: "saint-seiya", price: 15000, originalPrice: 13500, status: "active" },
  { code: "SSA300", name: "300 Diamonds", game: "saint-seiya", price: 75000, originalPrice: 68000, status: "active" },
  { code: "SSA980", name: "980 Diamonds", game: "saint-seiya", price: 220000, originalPrice: 198000, status: "active" },

  // ==================== LifeAfter ====================
  { code: "LA300", name: "300 Gold", game: "life-after", price: 50000, originalPrice: 45500, status: "active" },
  { code: "LA980", name: "980 Gold", game: "life-after", price: 150000, originalPrice: 137000, status: "active" },
  { code: "LA1980", name: "1980 Gold", game: "life-after", price: 300000, originalPrice: 273000, status: "active" },

  // ==================== Onmyoji ====================
  { code: "OJ60", name: "60 Jade", game: "onmyoji", price: 15000, originalPrice: 13500, status: "active" },
  { code: "OJ300", name: "300 Jade", game: "onmyoji", price: 75000, originalPrice: 68000, status: "active" },
  { code: "OJ980", name: "980 Jade", game: "onmyoji", price: 220000, originalPrice: 198000, status: "active" },

  // ==================== Marvel Super War ====================
  { code: "MSW100", name: "100 Starstones", game: "marvel-super-war", price: 25000, originalPrice: 22800, status: "active" },
  { code: "MSW500", name: "500 Starstones", game: "marvel-super-war", price: 110000, originalPrice: 100000, status: "active" },
  { code: "MSW1080", name: "1080 Starstones", game: "marvel-super-war", price: 220000, originalPrice: 200000, status: "active" },

  // ==================== Clash of Clans ====================
  { code: "COC500", name: "500 Gems", game: "clash-of-clans", price: 75000, originalPrice: 68000, status: "active" },
  { code: "COC1200", name: "1200 Gems", game: "clash-of-clans", price: 165000, originalPrice: 148000, status: "active" },
  { code: "COC2500", name: "2500 Gems", game: "clash-of-clans", price: 330000, originalPrice: 297000, status: "active" },

  // ==================== Brawl Stars ====================
  { code: "BS30", name: "30 Gems", game: "brawl-stars", price: 10000, originalPrice: 9100, status: "active" },
  { code: "BS170", name: "170 Gems", game: "brawl-stars", price: 50000, originalPrice: 45500, status: "active" },
  { code: "BS360", name: "360 Gems", game: "brawl-stars", price: 100000, originalPrice: 91000, status: "active" },
  { code: "BS950", name: "950 Gems", game: "brawl-stars", price: 250000, originalPrice: 227500, status: "active" },

  // ==================== Roblox ====================
  { code: "RBLX80", name: "80 Robux", game: "roblox", price: 15000, originalPrice: 13500, status: "active" },
  { code: "RBLX400", name: "400 Robux", game: "roblox", price: 75000, originalPrice: 68000, status: "active" },
  { code: "RBLX800", name: "800 Robux", game: "roblox", price: 140000, originalPrice: 125000, status: "active" },
  { code: "RBLX1700", name: "1700 Robux", game: "roblox", price: 300000, originalPrice: 273000, status: "active" }
];

class Database {
  private state: DBState;

  constructor() {
    this.state = {
      users: [],
      products: [],
      orders: [],
      config: { ...DEFAULT_CONFIG },
      waLogs: []
    };
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        this.state = JSON.parse(raw);

        // Backwards compatibility or merging missing sections
        if (!this.state.users) this.state.users = [];
        if (!this.state.products || this.state.products.length === 0) this.state.products = [...DEFAULT_PRODUCTS];
        if (!this.state.orders) this.state.orders = [];
        if (!this.state.config) this.state.config = { ...DEFAULT_CONFIG };
        if (!this.state.waLogs) this.state.waLogs = [];
      } catch (err) {
        console.error("Failed to read database, creating new one", err);
        this.resetToDefaults();
      }
    } else {
      this.resetToDefaults();
    }
  }

  private resetToDefaults() {
    const defaultAdmin: User = {
      id: crypto.randomUUID(),
      username: "admin",
      email: "admin@example.com",
      phone: "08123456789",
      passwordHash: hashPassword("admin123"), // Default admin password
      role: "admin",
      balance: 1000000,
      createdAt: new Date().toISOString()
    };

    this.state = {
      users: [defaultAdmin],
      products: [...DEFAULT_PRODUCTS],
      orders: [],
      config: { ...DEFAULT_CONFIG },
      waLogs: []
    };
    this.save();
  }

  private save() {
    try {
      const tempFile = `${DB_FILE}.tmp`;
      fs.writeFileSync(tempFile, JSON.stringify(this.state, null, 2), "utf-8");
      fs.renameSync(tempFile, DB_FILE);
    } catch (err) {
      console.error("Failed to write to database file", err);
    }
  }

  // --- Users Table ---
  getUsers(): User[] {
    return this.state.users;
  }

  getUserById(id: string): User | undefined {
    return this.state.users.find(u => u.id === id);
  }

  getUserByUsername(username: string): User | undefined {
    return this.state.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  }

  createUser(user: Omit<User, "id" | "createdAt">): User {
    const newUser: User = {
      ...user,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    this.state.users.push(newUser);
    this.save();
    return newUser;
  }

  updateUserBalance(id: string, amount: number): boolean {
    const user = this.getUserById(id);
    if (!user) return false;
    user.balance += amount;
    this.save();
    return true;
  }

  // --- Products Table ---
  getProducts(): GameProduct[] {
    const markup = this.state.config.priceMarkupPercent ?? 8;
    return this.state.products.map(p => ({
      ...p,
      price: Math.round(p.originalPrice * (1 + markup / 100))
    }));
  }

  getProductsByGame(game: string): GameProduct[] {
    const markup = this.state.config.priceMarkupPercent ?? 8;
    return this.state.products
      .filter(p => p.game === game && p.status === "active")
      .map(p => ({
        ...p,
        price: Math.round(p.originalPrice * (1 + markup / 100))
      }));
  }

  getProductByCode(code: string): GameProduct | undefined {
    const prod = this.state.products.find(p => p.code === code);
    if (!prod) return undefined;
    const markup = this.state.config.priceMarkupPercent ?? 8;
    return {
      ...prod,
      price: Math.round(prod.originalPrice * (1 + markup / 100))
    };
  }

  updateProductPrice(code: string, price: number): boolean {
    const prod = this.state.products.find(p => p.code === code);
    if (!prod) return false;
    prod.price = price;
    this.save();
    return true;
  }

  createProduct(product: GameProduct): GameProduct {
    const existing = this.state.products.find(p => p.code === product.code);
    if (existing) {
      Object.assign(existing, product);
    } else {
      this.state.products.push(product);
    }
    this.save();
    return product;
  }

  // --- Orders Table ---
  getOrders(): Order[] {
    return this.state.orders;
  }

  getOrderById(id: string): Order | undefined {
    return this.state.orders.find(o => o.id === id);
  }

  getOrdersByUserId(userId: string): Order[] {
    return this.state.orders.filter(o => o.userId === userId);
  }

  createOrder(order: Omit<Order, "id" | "createdAt" | "updatedAt">): Order {
    const newOrder: Order = {
      ...order,
      id: "TRX" + crypto.randomBytes(4).toString("hex").toUpperCase(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.state.orders.push(newOrder);
    this.save();
    return newOrder;
  }

  updateOrder(id: string, updates: Partial<Order>): Order | undefined {
    const idx = this.state.orders.findIndex(o => o.id === id);
    if (idx === -1) return undefined;

    this.state.orders[idx] = {
      ...this.state.orders[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return this.state.orders[idx];
  }

  // --- Config Table ---
  getConfig(): SystemConfig {
    return this.state.config;
  }

  updateConfig(updates: Partial<SystemConfig>): SystemConfig {
    this.state.config = {
      ...this.state.config,
      ...updates
    };
    this.save();
    return this.state.config;
  }

  // --- WhatsApp Logs ---
  getWaLogs(): WhatsAppLog[] {
    return this.state.waLogs;
  }

  logWhatsApp(orderId: string, phone: string, message: string, status: "success" | "failed") {
    const newLog: WhatsAppLog = {
      id: crypto.randomUUID(),
      orderId,
      phone,
      message,
      status,
      timestamp: new Date().toISOString()
    };
    this.state.waLogs.unshift(newLog); // Put new logs at the top
    if (this.state.waLogs.length > 200) {
      this.state.waLogs.pop(); // Cap at 200 logs
    }
    this.save();
    return newLog;
  }
}

// Singleton - in Next.js we must use globalThis to avoid creating new instances per request
const globalForDb = globalThis as unknown as { __gameTopupDb?: Database };

if (!globalForDb.__gameTopupDb) {
  globalForDb.__gameTopupDb = new Database();
}

export const db = globalForDb.__gameTopupDb;

// Promo codes used by API routes
export const PROMO_CODES: Record<string, { percent: number; description: string; maxDiscount?: number }> = {
  "DISKON10": { percent: 10, description: "Potongan harga 10% untuk semua item!" },
  "VOUCHERKITA": { percent: 15, description: "Diskon Spesial VoucherKita 15%!" },
  "HEMAT50": { percent: 5, description: "Hemat 5% spesial transaksi hari ini!" },
  "MEMBERBARU": { percent: 12, description: "Promo Member Baru potongan 12%!" },
  "MERDEKA": { percent: 17, description: "Diskon Merdeka 17% spesial kemerdekaan!" }
};
