'use client'

import React, { useState, useEffect } from "react";
import { GameProduct, User } from "@/lib/types";
import { 
  Gamepad2, Check, UserCheck, HelpCircle, ShieldCheck, ShoppingCart, 
  CreditCard, Wallet, Smartphone, Mail, AlertTriangle, ArrowRight, Sparkles,
  Ticket, Tag
} from "lucide-react";

interface GameDetailsProps {
  gameId: string;
  gameName: string;
  gameBannerUrl: string;
  currentUser: User | null;
  onOrderSuccess: (order: any) => void;
  onNotify: (msg: string, type: "success" | "error") => void;
}

export default function GameDetails({ 
  gameId, 
  gameName, 
  gameBannerUrl, 
  currentUser, 
  onOrderSuccess, 
  onNotify 
}: GameDetailsProps) {
  // Products
  const [products, setProducts] = useState<GameProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");

  // Form states
  const [targetId, setTargetId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [checkingAccount, setCheckingAccount] = useState(false);
  const [verifiedNickname, setVerifiedNickname] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<GameProduct | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"midtrans" | "balance">("midtrans");
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || "");
  const [buying, setBuying] = useState(false);

  // Promo states
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number; discountAmount: number; description: string } | null>(null);
  const [promoError, setPromoError] = useState("");
  const [validatingPromo, setValidatingPromo] = useState(false);

  // Recalculate discount if selected product changes
  useEffect(() => {
    if (appliedPromo && selectedProduct) {
      const basePrice = getProductPrice(selectedProduct);
      const newDiscountAmount = Math.round((basePrice * appliedPromo.percent) / 100);
      setAppliedPromo({
        ...appliedPromo,
        discountAmount: newDiscountAmount
      });
    } else {
      setAppliedPromo(null);
    }
    setPromoError("");
  }, [selectedProduct]);

  const handleApplyPromo = async () => {
    if (!selectedProduct) {
      setPromoError("Silakan pilih nominal topup terlebih dahulu di Langkah 2");
      return;
    }
    if (!promoCodeInput.trim()) {
      setPromoError("Masukkan kode voucher terlebih dahulu");
      return;
    }

    setPromoError("");
    setValidatingPromo(true);

    try {
      const basePrice = getProductPrice(selectedProduct);
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoCodeInput.trim(),
          price: basePrice
        })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal menerapkan kode voucher");
      }

      setAppliedPromo({
        code: data.code,
        percent: data.percent,
        discountAmount: data.discountAmount,
        description: data.description
      });
      onNotify(`Voucher ${data.code} berhasil dipasang!`, "success");
    } catch (err: any) {
      setPromoError(err.message);
      setAppliedPromo(null);
    } finally {
      setValidatingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoCodeInput("");
    setPromoError("");
    onNotify("Kode voucher dihapus", "success");
  };

  useEffect(() => {
    fetchProducts();
    // Pre-fill phone/email on user login change
    if (currentUser) {
      setCustomerPhone(currentUser.phone);
      setCustomerEmail(currentUser.email);
    }
  }, [gameId, currentUser]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    setSelectedProduct(null);
    try {
      const res = await fetch(`/api/products/${gameId}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleVerifyAccount = async () => {
    if (!targetId.trim()) {
      onNotify("ID Game tidak boleh kosong", "error");
      return;
    }
    setCheckingAccount(true);
    setVerifiedNickname("");

    try {
      const res = await fetch("/api/game/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game: gameId, targetId, zoneId })
      });
      const data = await res.json();

      if (res.ok) {
        setVerifiedNickname(data.verifiedNickname);
        onNotify(`ID Akun terverifikasi sebagai: ${data.verifiedNickname}`, "success");
      } else {
        throw new Error(data.error || "Gagal verifikasi ID");
      }
    } catch (err: any) {
      onNotify(err.message, "error");
    } finally {
      setCheckingAccount(false);
    }
  };

  const handleCreateOrder = async () => {
    if (!targetId.trim()) {
      onNotify("Lengkapi ID Akun Game Anda di Langkah 1", "error");
      return;
    }
    if (!selectedProduct) {
      onNotify("Silakan pilih nominal topup di Langkah 2", "error");
      return;
    }
    if (!customerPhone.trim()) {
      onNotify("Nomor WhatsApp wajib diisi di Langkah 4", "error");
      return;
    }

    setBuying(true);

    try {
      const orderBody = {
        userId: currentUser?.id,
        game: gameId,
        targetId,
        zoneId: zoneId || undefined,
        verifiedNickname: verifiedNickname || undefined,
        productCode: selectedProduct.code,
        paymentMethod,
        customerPhone,
        customerEmail,
        promoCode: appliedPromo ? appliedPromo.code : undefined
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderBody)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat pesanan");
      }

      onNotify(data.message || "Pesanan berhasil dibuat!", "success");
      setAppliedPromo(null);
      setPromoCodeInput("");
      setPromoError("");
      onOrderSuccess(data.order);
    } catch (err: any) {
      onNotify(err.message, "error");
    } finally {
      setBuying(false);
    }
  };

  // Helper pricing
  const getProductPrice = (p: GameProduct) => {
    if (currentUser) {
      // Members get 5% discount automatically
      return Math.round(p.price * 0.95);
    }
    return p.price;
  };

  const hasML = gameId === "mobile-legends";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* LEFT FORM FLOW */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Game Banner Header */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 glow-primary">
          <div className="relative h-24 w-24 shrink-0 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
            {gameBannerUrl ? (
              <img referrerPolicy="no-referrer" src={gameBannerUrl} alt={gameName} className="h-full w-full object-cover" />
            ) : (
              <Gamepad2 className="h-10 w-10 text-blue-500" />
            )}
          </div>
          
          <div className="space-y-1.5 text-center md:text-left">
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">{gameName}</h1>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Top-up {gameName} otomatis langsung masuk 1 detik. Cukup masukkan ID akun Anda, pilih jumlah diamond, selesaikan pembayaran, dan diamonds akan langsung dikirim oleh sistem.
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-2 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              <span className="bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md flex items-center space-x-1">
                <ShieldCheck className="h-3 w-3" />
                <span>Garansi Aman 100%</span>
              </span>
              <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2.5 py-1 rounded-md">
                Proses Otomatis
              </span>
            </div>
          </div>
        </div>

        {/* STEP 1: ACCOUNT DETAIL */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center space-x-3 border-b border-slate-800/60 pb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-black text-white shadow-md shadow-blue-600/20">
              1
            </span>
            <h3 className="text-md font-extrabold text-white">Masukkan ID Akun Game</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                {hasML ? "User ID" : "ID Game"}
              </label>
              <input
                type="text"
                required
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-xl py-2.5 px-3 text-sm transition outline-none"
                placeholder={hasML ? "Contoh: 12345678" : "Masukkan ID game Anda"}
              />
            </div>

            {hasML && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Zone ID
                </label>
                <input
                  type="text"
                  required
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-xl py-2.5 px-3 text-sm transition outline-none"
                  placeholder="Contoh: 1234"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <button
              onClick={handleVerifyAccount}
              disabled={checkingAccount}
              className="bg-blue-600/15 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs font-bold px-4 py-2 rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              {checkingAccount ? (
                <>
                  <span className="h-3 w-3 animate-spin border-2 border-current border-t-transparent rounded-full" />
                  <span>Memeriksa Akun...</span>
                </>
              ) : (
                <>
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Cek Nickname</span>
                </>
              )}
            </button>

            {verifiedNickname ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 py-1.5 px-3 rounded-xl text-xs font-bold flex items-center space-x-1.5 animate-bounce">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Nick: {verifiedNickname}</span>
              </div>
            ) : (
              <p className="text-[10px] text-slate-500 leading-relaxed max-w-xs">
                *Sangat disarankan memeriksa nickname sebelum membayar agar voucher tidak salah sasaran.
              </p>
            )}
          </div>
        </div>

        {/* STEP 2: SELECT NOMINAL */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/60 pb-3 gap-3">
            <div className="flex items-center space-x-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-black text-white shadow-md shadow-blue-600/20">
                2
              </span>
              <h3 className="text-md font-extrabold text-white">Pilih Nominal Topup</h3>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              {currentUser && (
                <span className="bg-indigo-500/15 text-indigo-300 text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center space-x-1 animate-pulse">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Diskon Member Aktif!</span>
                </span>
              )}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 text-slate-300 text-[11px] rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-medium cursor-pointer"
              >
                <option value="default">Default</option>
                <option value="price-asc">Harga: Terendah ke Tertinggi</option>
                <option value="price-desc">Harga: Tertinggi ke Terendah</option>
              </select>
            </div>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-24 bg-slate-950 rounded-2xl animate-pulse border border-slate-800/60" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-6 text-slate-500 text-xs font-medium">
              Maaf, varian produk untuk game ini sedang tidak tersedia.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[...products]
                .sort((a, b) => {
                  const pA = getProductPrice(a);
                  const pB = getProductPrice(b);
                  if (sortBy === "price-asc") return pA - pB;
                  if (sortBy === "price-desc") return pB - pA;
                  return 0;
                })
                .map((prod) => {
                  const finalPrice = getProductPrice(prod);
                  const isSelected = selectedProduct?.code === prod.code;

                  return (
                    <button
                      key={prod.code}
                      onClick={() => setSelectedProduct(prod)}
                      className={`relative text-left p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-28 cursor-pointer select-none group ${
                        isSelected
                          ? "bg-blue-600/10 border-blue-500 text-white shadow-lg shadow-blue-500/10"
                          : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-950"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between">
                          <span className="font-extrabold text-xs sm:text-sm tracking-tight text-white leading-tight">
                            {prod.name}
                          </span>
                          {isSelected && (
                            <span className="bg-blue-500 text-white rounded-full p-0.5 shrink-0 shadow-md">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1 font-mono uppercase tracking-wider">
                          {prod.code}
                        </p>
                      </div>

                      <div className="space-y-0.5 border-t border-slate-900 pt-2 w-full mt-2">
                        {currentUser ? (
                          <>
                            <p className="text-[10px] text-slate-500 line-through leading-none font-mono">
                              Rp {prod.price.toLocaleString("id-ID")}
                            </p>
                            <p className="text-xs font-black text-emerald-400 font-mono">
                              Rp {finalPrice.toLocaleString("id-ID")}
                            </p>
                          </>
                        ) : (
                          <p className="text-xs font-black text-blue-400 font-mono">
                            Rp {prod.price.toLocaleString("id-ID")}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        {/* STEP 3: SELECT PAYMENT METHOD */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center space-x-3 border-b border-slate-800/60 pb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-black text-white shadow-md shadow-blue-600/20">
              3
            </span>
            <h3 className="text-md font-extrabold text-white">Pilih Metode Pembayaran</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Midtrans Option */}
            <button
              onClick={() => setPaymentMethod("midtrans")}
              className={`p-4 rounded-2xl border text-left flex items-start space-x-3 cursor-pointer transition ${
                paymentMethod === "midtrans"
                  ? "bg-blue-600/10 border-blue-500 text-white"
                  : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
              }`}
            >
              <CreditCard className={`h-5 w-5 shrink-0 mt-0.5 ${paymentMethod === "midtrans" ? "text-blue-400" : "text-slate-500"}`} />
              <div>
                <p className="text-xs font-extrabold text-white">Otomatis / Payment Gateway</p>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  Bayar instan via QRIS, Bank Transfer, Virtual Account, & E-Wallet. Terverifikasi 100% otomatis oleh sistem payment gateway.
                </p>
                <span className="inline-block mt-2 bg-slate-900 border border-slate-800 text-slate-500 font-bold text-[9px] px-1.5 py-0.5 rounded uppercase">
                  Fee: Rp 1.000
                </span>
              </div>
            </button>

            {/* Wallet Balance Option */}
            <button
              onClick={() => setPaymentMethod("balance")}
              disabled={!currentUser}
              className={`p-4 rounded-2xl border text-left flex items-start space-x-3 cursor-pointer transition ${
                !currentUser ? "opacity-40 cursor-not-allowed" : ""
              } ${
                paymentMethod === "balance"
                  ? "bg-blue-600/10 border-blue-500 text-white"
                  : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
              }`}
            >
              <Wallet className={`h-5 w-5 shrink-0 mt-0.5 ${paymentMethod === "balance" ? "text-emerald-400" : "text-slate-500"}`} />
              <div>
                <p className="text-xs font-extrabold text-white flex items-center space-x-1">
                  <span>Potong Saldo Wallet</span>
                  {currentUser && (
                    <span className="bg-emerald-500/20 text-emerald-400 text-[8px] px-1 py-0.2 rounded font-black uppercase">
                      Kilat 1 Detik
                    </span>
                  )}
                </p>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  {currentUser 
                    ? `Gunakan saldo tabungan Anda (Sisa Saldo: Rp ${currentUser.balance.toLocaleString("id-ID")}). Tanpa biaya admin!`
                    : "Silakan mendaftar / login akun member untuk mengaktifkan pembayaran kilat potong saldo."}
                </p>
                <span className="inline-block mt-2 bg-slate-900 border border-slate-800 text-emerald-400/80 font-bold text-[9px] px-1.5 py-0.5 rounded uppercase">
                  Fee: Bebas Biaya
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* STEP 4: WHATSAPP BOT ALERT DETAIL */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center space-x-3 border-b border-slate-800/60 pb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-black text-white shadow-md shadow-blue-600/20">
              4
            </span>
            <h3 className="text-md font-extrabold text-white">Detail Kontak WhatsApp Notifikasi</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Nomor WhatsApp (Aktif)
              </label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-xl py-2.5 pl-10 pr-3 text-sm transition outline-none"
                  placeholder="Contoh: 08123456789"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Alamat Email (Bukti Transaksi)
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-xl py-2.5 pl-10 pr-3 text-sm transition outline-none"
                  placeholder="customer@email.com"
                />
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-500 leading-relaxed">
            *Bot WhatsApp otomatis kami akan mengirimkan invoice secara instan setelah pesanan dibuat, pemberitahuan pembayaran lunas, dan serial number (SN) langsung ke nomor WhatsApp Anda secara aman.
          </p>
        </div>

      </div>

      {/* RIGHT SIDEBAR: INVOICE BILLING BREAKDOWN */}
      <div className="lg:col-span-1">
        <div className="sticky top-20 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 glow-primary">
          <h3 className="text-md font-extrabold text-white border-b border-slate-800/80 pb-3 flex items-center space-x-2">
            <ShoppingCart className="h-5 w-5 text-blue-500" />
            <span>Detail Tagihan Pembelian</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center text-slate-400">
              <span>Game Terpilih:</span>
              <span className="font-extrabold text-white capitalize">{gameId.replace("-", " ")}</span>
            </div>

            <div className="flex justify-between items-center text-slate-400">
              <span>ID Akun Game:</span>
              <span className="font-mono font-bold text-white">
                {targetId || "-"} {zoneId ? `(${zoneId})` : ""}
              </span>
            </div>

            <div className="flex justify-between items-center text-slate-400">
              <span>Nama Akun (Nick):</span>
              <span className="font-extrabold text-emerald-400">
                {verifiedNickname || "Belum Diverifikasi"}
              </span>
            </div>

            <div className="flex justify-between items-center text-slate-400">
              <span>Produk / Paket:</span>
              <span className="font-bold text-white text-right">
                {selectedProduct ? selectedProduct.name : "-"}
              </span>
            </div>

            <hr className="border-slate-800" />

            <div className="flex justify-between items-center text-slate-400">
              <span>Subtotal Paket:</span>
              <span className="font-mono font-bold text-white">
                Rp {selectedProduct ? getProductPrice(selectedProduct).toLocaleString("id-ID") : "0"}
              </span>
            </div>

            {/* Promo Code Input Area */}
            <div className="border-t border-slate-800/60 pt-3.5 mt-2">
              <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2 flex items-center space-x-1">
                <Tag className="h-3 w-3 text-amber-500" />
                <span>Punya Kode Voucher / Promo?</span>
              </label>

              {appliedPromo ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3 flex items-start justify-between gap-2 animate-fade-in">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5">
                      <Ticket className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span className="font-black font-mono text-xs text-emerald-400 uppercase tracking-wider">{appliedPromo.code}</span>
                      <span className="bg-emerald-500/20 text-emerald-300 text-[9px] font-bold px-1.5 py-0.2 rounded">
                        -{appliedPromo.percent}%
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">{appliedPromo.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="text-slate-500 hover:text-slate-300 transition text-[10px] font-bold uppercase tracking-wider cursor-pointer select-none bg-slate-900 border border-slate-800 hover:border-slate-700 px-2 py-1 rounded-xl shrink-0"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value)}
                      placeholder="Masukkan kode, e.g. DISKON10"
                      className="flex-1 min-w-0 bg-slate-950 border border-slate-800 text-white placeholder-slate-600 rounded-xl px-3 py-2 text-xs uppercase font-bold tracking-wider outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={validatingPromo}
                      className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer select-none shrink-0"
                    >
                      {validatingPromo ? "Proses..." : "Gunakan"}
                    </button>
                  </div>
                  
                  {promoError && (
                    <p className="text-[10px] text-rose-400 font-semibold leading-normal">{promoError}</p>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[9px] text-slate-500 font-bold uppercase mr-1">Rekomendasi:</span>
                    {["DISKON10", "VOUCHERKITA", "MEMBERBARU"].map(code => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setPromoCodeInput(code);
                          setPromoError("");
                        }}
                        className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition text-[9px] font-bold px-2 py-0.5 rounded-lg cursor-pointer select-none font-mono"
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {appliedPromo && (
              <div className="flex justify-between items-center text-emerald-400 border-t border-slate-800/60 pt-3">
                <span className="flex items-center space-x-1">
                  <Ticket className="h-3.5 w-3.5" />
                  <span>Potongan Voucher ({appliedPromo.code}):</span>
                </span>
                <span className="font-mono font-bold">
                  - Rp {appliedPromo.discountAmount.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center text-slate-400 border-t border-slate-800/60 pt-3">
              <span>Biaya Transaksi:</span>
              <span className="font-mono text-white">
                {paymentMethod === "midtrans" ? "Rp 1.000" : "Rp 0 (Bebas Biaya)"}
              </span>
            </div>

            <hr className="border-slate-800" />

            <div className="flex justify-between items-center">
              <span className="text-slate-300 font-extrabold">Total Pembayaran:</span>
              <span className="text-lg font-black text-blue-400 font-mono">
                Rp {selectedProduct 
                  ? (getProductPrice(selectedProduct) - (appliedPromo ? appliedPromo.discountAmount : 0) + (paymentMethod === "midtrans" ? 1000 : 0)).toLocaleString("id-ID") 
                  : "0"
                }
              </span>
            </div>
          </div>

          {paymentMethod === "balance" && currentUser && selectedProduct && currentUser.balance < (getProductPrice(selectedProduct) - (appliedPromo ? appliedPromo.discountAmount : 0)) && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-[10px] flex items-start space-x-1.5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Saldo akun Anda tidak mencukupi. Pilih metode Payment Gateway atau topup saldo dompet di member profile Anda.</span>
            </div>
          )}

          <button
            onClick={handleCreateOrder}
            disabled={buying || !selectedProduct}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3 px-4 rounded-xl shadow-lg shadow-blue-600/15 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{buying ? "Sedang Memproses..." : "Lanjut ke Pembayaran"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
