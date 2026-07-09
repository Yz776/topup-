'use client'

import React, { useState } from "react";
import { Order, PaymentStatus, TopupStatus } from "@/lib/types";
import { Search, HelpCircle, CheckCircle2, Clock, XCircle, Copy, AlertTriangle, ArrowRight, ShieldCheck, MessageSquare } from "lucide-react";
import confetti from "canvas-confetti";

interface TransactionTrackerProps {
  onNotify: (msg: string, type: "success" | "error") => void;
  selectedOrderId?: string;
}

export default function TransactionTracker({ onNotify, selectedOrderId }: TransactionTrackerProps) {
  const [searchQuery, setSearchQuery] = useState(selectedOrderId || "");
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [searching, setSearching] = useState(false);
  const [firedConfettiFor, setFiredConfettiFor] = useState<string | null>(null);

  // Trigger confetti celebration
  const triggerConfetti = () => {
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 },
        colors: ["#10b981", "#3b82f6", "#f59e0b", "#6366f1", "#ec4899"]
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 },
        colors: ["#10b981", "#3b82f6", "#f59e0b", "#6366f1", "#ec4899"]
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  // Watch for successful transaction to fire confetti
  React.useEffect(() => {
    if (activeOrder && activeOrder.topupStatus === TopupStatus.SUCCESS && firedConfettiFor !== activeOrder.id) {
      setFiredConfettiFor(activeOrder.id);
      triggerConfetti();
    }
  }, [activeOrder, firedConfettiFor]);

  // If a selectedOrderId prop is provided, fetch it immediately
  React.useEffect(() => {
    if (selectedOrderId) {
      setSearchQuery(selectedOrderId);
      handleSearch(selectedOrderId);
    }
  }, [selectedOrderId]);

  const handleSearch = async (forcedQuery?: string) => {
    const q = (forcedQuery || searchQuery).trim();
    if (!q) return;

    setSearching(true);
    setOrders([]);
    setActiveOrder(null);

    try {
      // If it's a specific order ID query
      if (q.startsWith("TRX")) {
        const res = await fetch(`/api/orders/details/${q}`);
        if (res.ok) {
          const data = await res.json();
          setOrders([data]);
          setActiveOrder(data);
          setSearching(false);
          return;
        }
      }

      // Fallback search by Phone or Game ID
      const res = await fetch(`/api/orders/track?query=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
        if (data.length === 1) {
          setActiveOrder(data[0]);
        }
      }
    } catch (err) {
      console.error(err);
      onNotify("Gagal mencari transaksi", "error");
    } finally {
      setSearching(false);
    }
  };

  const copyToClipboard = (text: string, msg: string) => {
    navigator.clipboard.writeText(text);
    onNotify(msg, "success");
  };

  const getPaymentBadge = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID:
        return <span className="bg-emerald-500/15 text-emerald-400 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">LUNAS</span>;
      case PaymentStatus.PENDING:
        return <span className="bg-amber-500/15 text-amber-400 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">MENUNGGU PEMBAYARAN</span>;
      case PaymentStatus.EXPIRED:
        return <span className="bg-slate-500/15 text-slate-400 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">KEDALUWARSA</span>;
      default:
        return <span className="bg-rose-500/15 text-rose-400 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">BATAL / GAGAL</span>;
    }
  };

  const getTopupBadge = (status: TopupStatus) => {
    switch (status) {
      case TopupStatus.SUCCESS:
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">TOP-UP SUKSES</span>;
      case TopupStatus.PROCESSING:
        return <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider animate-pulse">PROSES KIRIM</span>;
      case TopupStatus.PENDING:
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">MENUNGGU BAYAR</span>;
      default:
        return <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">TOP-UP GAGAL</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Input Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 glow-primary">
        <h3 className="text-lg font-bold text-white mb-2 flex items-center space-x-2">
          <Search className="h-5 w-5 text-blue-500" />
          <span>Lacak Pesanan Otomatis Anda</span>
        </h3>
        <p className="text-slate-400 text-xs mb-4">
          Masukkan Order ID (Contoh: TRX...), Nomor WhatsApp, atau Game ID Anda untuk mengecek status pembayaran & serial number (SN) diamond Anda.
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Masukkan TRX ID atau Nomor Ponsel..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-xl py-3 pl-11 pr-4 text-sm transition outline-none"
            />
          </div>
          <button
            onClick={() => handleSearch()}
            disabled={searching}
            className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm py-3 px-6 rounded-xl shadow-lg shadow-blue-600/10 transition cursor-pointer disabled:opacity-50"
          >
            {searching ? "Mencari..." : "Lacak Transaksi"}
          </button>
        </div>
      </div>

      {searching && (
        <div className="text-center py-10 bg-slate-900/40 rounded-3xl border border-slate-800">
          <div className="h-8 w-8 animate-spin border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-slate-400 text-xs">Mencari detail pesanan di database...</p>
        </div>
      )}

      {/* Multiple Results List */}
      {!searching && orders.length > 1 && !activeOrder && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <h4 className="text-sm font-extrabold text-white tracking-wider uppercase mb-3 text-slate-400">
            Ditemukan ({orders.length}) Transaksi Terkait
          </h4>
          <div className="space-y-2">
            {orders.map((o) => (
              <button
                key={o.id}
                onClick={() => setActiveOrder(o)}
                className="w-full bg-slate-950 border border-slate-800/80 p-4 rounded-xl text-left hover:border-slate-700 hover:bg-slate-950 transition flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-black text-white">{o.id}</span>
                    <span className="text-[10px] bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded capitalize">
                      {o.game.replace("-", " ")}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 font-semibold">
                    {o.productName} • {new Date(o.createdAt).toLocaleDateString("id-ID")}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className="font-mono font-extrabold text-xs text-white">
                    Rp {o.price.toLocaleString("id-ID")}
                  </span>
                  {getPaymentBadge(o.paymentStatus)}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Order Dashboard View */}
      {!searching && activeOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Timeline & Delivery Card */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
            
            {/* Header summary */}
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Detail Alur Otomatisasi</span>
                <h4 className="text-lg font-black text-white mt-0.5 flex items-center space-x-2">
                  <span>No Resi:</span>
                  <span className="font-mono text-blue-400 font-black">{activeOrder.id}</span>
                </h4>
              </div>
              
              <div className="text-right">
                <span className="text-[10px] text-slate-500 font-mono block">
                  {new Date(activeOrder.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  })}
                </span>
                <span className="mt-1 inline-block">{getTopupBadge(activeOrder.topupStatus)}</span>
              </div>
            </div>

            {/* PROCESS PROGRESS TIMELINE BAR */}
            <div className="relative flex flex-col space-y-8 pl-6 border-l border-slate-800/80">
              
              {/* Step 1: Created */}
              <div className="relative">
                <span className="absolute -left-[31px] top-0 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 ring-4 ring-slate-900">
                  <CheckCircle2 className="h-3.5 w-3.5 text-slate-900" />
                </span>
                <div>
                  <h5 className="text-xs font-extrabold text-white">Pesanan Berhasil Dibuat</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Sistem mendeteksi transaksi pembelian {activeOrder.productName} ke ID {activeOrder.targetId}.
                  </p>
                  <p className="text-[9px] text-slate-500 font-mono mt-1 flex items-center space-x-1">
                    <MessageSquare className="h-3 w-3 text-emerald-400" />
                    <span>WhatsApp Bot: Invoice Tagihan terkirim</span>
                  </p>
                </div>
              </div>

              {/* Step 2: Paid */}
              <div className="relative">
                <span className={`absolute -left-[31px] top-0 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-slate-900 ${
                  activeOrder.paymentStatus === PaymentStatus.PAID
                    ? "bg-emerald-500"
                    : activeOrder.paymentStatus === PaymentStatus.PENDING
                    ? "bg-amber-500"
                    : "bg-slate-700"
                }`}>
                  {activeOrder.paymentStatus === PaymentStatus.PAID ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-slate-900" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 text-slate-900" />
                  )}
                </span>
                <div>
                  <h5 className="text-xs font-extrabold text-white">Verifikasi Pembayaran (Automatic Payment Gateway)</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {activeOrder.paymentStatus === PaymentStatus.PAID
                      ? `Lunas terverifikasi otomatis via ${activeOrder.paymentMethod.toUpperCase()}!`
                      : "Sistem menunggu sinyal konfirmasi pelunasan dari jaringan pembayaran."}
                  </p>
                  {activeOrder.paymentStatus === PaymentStatus.PENDING && (
                    <div className="mt-2.5 flex items-center space-x-2">
                      {activeOrder.snapRedirectUrl && (
                        <a
                          href={activeOrder.snapRedirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow transition inline-flex items-center space-x-1"
                        >
                          <span>Bayar Sekarang</span>
                          <ArrowRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Step 3: Topup Delivered */}
              <div className="relative">
                <span className={`absolute -left-[31px] top-0 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-slate-900 ${
                  activeOrder.topupStatus === TopupStatus.SUCCESS
                    ? "bg-emerald-500"
                    : activeOrder.topupStatus === TopupStatus.PROCESSING
                    ? "bg-blue-500"
                    : activeOrder.topupStatus === TopupStatus.FAILED
                    ? "bg-rose-500"
                    : "bg-slate-700"
                }`}>
                  {activeOrder.topupStatus === TopupStatus.SUCCESS ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-slate-900" />
                  ) : activeOrder.topupStatus === TopupStatus.FAILED ? (
                    <XCircle className="h-3.5 w-3.5 text-slate-900" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 text-slate-900" />
                  )}
                </span>
                <div>
                  <h5 className="text-xs font-extrabold text-white">Pengiriman Item Otomatis (Instant Delivery)</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {activeOrder.topupStatus === TopupStatus.SUCCESS
                      ? "Sistem pengiriman kami berhasil menyuntikkan item game secara instan! Akun Anda berhasil di-topup."
                      : activeOrder.topupStatus === TopupStatus.FAILED
                      ? `Gagal melakukan top-up: ${activeOrder.providerNote || "Ada kendala pada nomor tujuan atau provider"}`
                      : activeOrder.topupStatus === TopupStatus.PROCESSING
                      ? "Pencairan voucher sedang dikirimkan ke provider game secara otomatis..."
                      : "Menunggu pelunasan pembayaran sebelum memproses saldo voucher."}
                  </p>

                  {/* Voucher serial number reveal */}
                  {activeOrder.topupStatus === TopupStatus.SUCCESS && activeOrder.providerSn && (
                    <div className="mt-3 bg-slate-950 border border-slate-800 p-3 rounded-2xl flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[9px] text-slate-500 font-bold uppercase block tracking-wider">
                          Serial Number (SN) / Kode Bukti Pengiriman
                        </span>
                        <code className="text-xs font-mono font-bold text-emerald-400 block mt-1 break-all">
                          {activeOrder.providerSn}
                        </code>
                      </div>
                      <button
                        onClick={() => copyToClipboard(activeOrder.providerSn!, "Serial Number (SN) berhasil disalin!")}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white p-2 rounded-lg transition shrink-0 border border-slate-800"
                        title="Salin SN"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Refund banner if topup fails */}
            {activeOrder.topupStatus === TopupStatus.FAILED && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-2xl text-xs space-y-1">
                <p className="font-extrabold flex items-center space-x-1.5">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Ada Kendala Pengiriman? Jaminan Garansi 100% Aman</span>
                </p>
                <p className="leading-relaxed text-slate-300">
                  Pembayaran Anda telah sukses diverifikasi oleh sistem, namun server gagal menyuntikkan voucher 
                  (kemungkinan karena ID tujuan tidak dikenal atau kendala gangguan). Tim bantuan kami telah mendapat sinyal notifikasi kegagalan 
                  dan akan menghubungi nomor WhatsApp Anda (<span className="font-mono text-white font-bold">{activeOrder.customerPhone}</span>) 
                  untuk melakukan perbaikan data atau pengembalian dana 100% penuh.
                </p>
              </div>
            )}
          </div>

          {/* Right sidebar details receipt */}
          <div className="lg:col-span-1 space-y-4">
            
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center space-x-2">
                <ShieldCheck className="h-4 w-4 text-blue-500" />
                <span>Bukti Kwitansi Transaksi</span>
              </h4>

              <div className="space-y-3 text-xs leading-relaxed">
                <div className="flex justify-between items-center text-slate-400">
                  <span>ID Transaksi:</span>
                  <span className="font-mono text-white font-bold text-right">{activeOrder.id}</span>
                </div>

                <div className="flex justify-between items-center text-slate-400">
                  <span>Nama Game:</span>
                  <span className="font-extrabold text-white capitalize text-right">
                    {activeOrder.game.replace("-", " ")}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-400">
                  <span>Tujuan ID:</span>
                  <span className="font-mono font-bold text-amber-400 text-right">
                    {activeOrder.targetId} {activeOrder.targetZoneId ? `(${activeOrder.targetZoneId})` : ""}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-400">
                  <span>Nama Nick:</span>
                  <span className="font-extrabold text-emerald-400 text-right">
                    {activeOrder.verifiedNickname || "-"}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-400">
                  <span>Varian Paket:</span>
                  <span className="font-bold text-white text-right">{activeOrder.productName}</span>
                </div>

                <hr className="border-slate-800" />

                <div className="flex justify-between items-center text-slate-400">
                  <span>Total Tagihan:</span>
                  <span className="font-mono font-black text-white text-right">
                    Rp {activeOrder.price.toLocaleString("id-ID")}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-400">
                  <span>Status Bayar:</span>
                  <span className="text-right">{getPaymentBadge(activeOrder.paymentStatus)}</span>
                </div>
              </div>

              {orders.length > 1 && (
                <button
                  onClick={() => setActiveOrder(null)}
                  className="w-full text-center text-xs text-blue-400 hover:text-blue-300 font-extrabold border border-slate-800 py-2 rounded-xl bg-slate-950/40 hover:bg-slate-950 transition cursor-pointer"
                >
                  Kembali ke Hasil Pencarian
                </button>
              )}
            </div>

            {/* WA Support info */}
            <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-2xl text-[10px] text-slate-500 leading-relaxed text-center">
              Punya pertanyaan mengenai invoice ini? Tim CS VoucherKita siap mendampingi Anda di jalur WhatsApp Bot resmi 24/7.
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
