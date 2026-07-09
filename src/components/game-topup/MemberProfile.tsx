'use client'

import React, { useState, useEffect } from "react";
import { User, Order, PaymentStatus, TopupStatus } from "@/lib/types";
import { Wallet, KeyRound, PlusCircle, History, Clock, CheckCircle2, XCircle, ArrowRightLeft, ShieldAlert } from "lucide-react";

interface MemberProfileProps {
  currentUser: User | null;
  onLoginSuccess: (user: User) => void;
  onSelectOrder: (orderId: string) => void;
}

export default function MemberProfile({ currentUser, onLoginSuccess, onSelectOrder }: MemberProfileProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState("");
  
  // Balance topup simulation state
  const [depositAmount, setDepositAmount] = useState("50000");
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (currentUser) {
      fetchUserOrders();
    }
  }, [currentUser]);

  const fetchUserOrders = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/orders/member/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(isRegisterMode ? "Mendaftar..." : "Masuk...");

    const url = isRegisterMode ? "/api/auth/register" : "/api/auth/login";
    const body = isRegisterMode 
      ? { username, email, phone, password }
      : { username, password };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Terjadi kesalahan");
      }

      if (isRegisterMode) {
        setSuccess("Pendaftaran berhasil! Silakan masuk ke akun Anda.");
        setIsRegisterMode(false);
        setPassword("");
      } else {
        onLoginSuccess(data.user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading("");
    }
  };

  const handleSimulateDeposit = async () => {
    // Disabled in production: members cannot self-credit balance.
    // Deposits must be handled by admin via Admin Panel → Tambah Saldo Member,
    // or via a future Midtrans deposit flow.
    setError("Pengisian saldo dilakukan oleh Admin. Silakan hubungi CS untuk top-up saldo akun Anda.");
    setTimeout(() => setError(""), 5000);
  };

  const getPaymentBadge = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID:
        return <span className="bg-emerald-500/15 text-emerald-400 text-xs px-2 py-0.5 rounded font-semibold">Lunas</span>;
      case PaymentStatus.PENDING:
        return <span className="bg-amber-500/15 text-amber-400 text-xs px-2 py-0.5 rounded font-semibold">Menunggu</span>;
      default:
        return <span className="bg-rose-500/15 text-rose-400 text-xs px-2 py-0.5 rounded font-semibold">Batal</span>;
    }
  };

  const getTopupBadge = (status: TopupStatus) => {
    switch (status) {
      case TopupStatus.SUCCESS:
        return <span className="text-emerald-400 font-bold flex items-center space-x-1"><CheckCircle2 className="h-3.5 w-3.5" /> <span>Sukses</span></span>;
      case TopupStatus.PROCESSING:
        return <span className="text-blue-400 font-bold flex items-center space-x-1 animate-pulse"><Clock className="h-3.5 w-3.5 animate-spin" /> <span>Proses</span></span>;
      case TopupStatus.PENDING:
        return <span className="text-amber-400 font-bold flex items-center space-x-1"><Clock className="h-3.5 w-3.5" /> <span>Menunggu</span></span>;
      default:
        return <span className="text-rose-400 font-bold flex items-center space-x-1"><XCircle className="h-3.5 w-3.5" /> <span>Gagal</span></span>;
    }
  };

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 bg-blue-500/10 text-blue-500 rounded-2xl mb-3">
            <KeyRound className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {isRegisterMode ? "Daftar Akun Member" : "Masuk ke Akun Member"}
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Dapatkan diskon member 5-10% dan nikmati pembayaran kilat via saldo akun!
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-lg text-xs font-semibold">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-lg text-xs font-semibold">
            {success}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-lg py-2 px-3 text-sm transition outline-none"
              placeholder="Masukkan username"
            />
          </div>

          {isRegisterMode && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-lg py-2 px-3 text-sm transition outline-none"
                  placeholder="name@domain.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Nomor WhatsApp (Aktif untuk bot)
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-lg py-2 px-3 text-sm transition outline-none"
                  placeholder="Contoh: 0812345678"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-lg py-2 px-3 text-sm transition outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={!!loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm font-semibold transition shadow-lg shadow-blue-600/10 cursor-pointer disabled:opacity-50"
          >
            {loading || (isRegisterMode ? "Daftar Akun" : "Masuk Akun")}
          </button>
        </form>

        <div className="mt-6 text-center text-xs">
          <button
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setError("");
              setSuccess("");
            }}
            className="text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
          >
            {isRegisterMode 
              ? "Sudah punya akun? Masuk di sini" 
              : "Belum punya akun? Daftar sebagai member baru"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Banner / Profile Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Wallet balance */}
        <div className="md:col-span-2 bg-gradient-to-r from-blue-900/60 to-indigo-950/60 border border-blue-500/20 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="bg-blue-500/20 text-blue-300 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Akun Member Aktif
              </span>
              <h3 className="text-xl font-bold text-white mt-1">Halo, {currentUser.username}!</h3>
              <p className="text-slate-400 text-xs">{currentUser.email} • {currentUser.phone}</p>
            </div>
            <Wallet className="h-10 w-10 text-blue-400/80" />
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
            <div>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Saldo Tabungan</p>
              <p className="text-2xl font-black text-emerald-400 font-mono">
                Rp {currentUser.balance.toLocaleString("id-ID")}
              </p>
            </div>

            {/* Deposit info - admin-managed in production */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-slate-500 leading-tight">
                Hubungi Admin untuk isi saldo
              </span>
            </div>
          </div>
        </div>

        {/* Benefits panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <h4 className="text-sm font-extrabold text-white tracking-wide uppercase mb-3 flex items-center space-x-1.5">
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            <span>Keuntungan Member</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>Harga khusus (Potongan otomatis 5% s/d 10%).</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>Proses transaksi 1 detik lewat Saldo Wallet.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>Riwayat transaksi terekam otomatis dan rapi.</span>
            </li>
          </ul>
          <div className="mt-4 text-[10px] text-slate-500 leading-relaxed bg-slate-950 border border-slate-800 p-2 rounded">
            Saldo akun member dapat diisi oleh Administrator melalui menu Admin Panel → Tambah Saldo Member. Silakan hubungi tim Customer Service kami untuk melakukan deposit.
          </div>
        </div>
      </div>

      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-lg text-xs font-semibold">
          {success}
        </div>
      )}

      {/* Historic List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <History className="h-5 w-5 text-indigo-400" />
            <span>Riwayat Pemesanan Anda</span>
          </h3>
          <button 
            onClick={fetchUserOrders}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
          >
            Segarkan Tabel
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-10 bg-slate-950/40 rounded-xl border border-slate-800 border-dashed">
            <ArrowRightLeft className="h-8 w-8 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-sm font-semibold">Belum ada transaksi</p>
            <p className="text-slate-600 text-xs">Silakan beli diamonds untuk melihat riwayat pesanan Anda di sini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Game / Item</th>
                  <th className="p-3">Harga</th>
                  <th className="p-3">Status Bayar</th>
                  <th className="p-3">Status Topup</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-800/20 transition">
                    <td className="p-3 font-mono font-bold text-white">{o.id}</td>
                    <td className="p-3 text-slate-400">
                      {new Date(o.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </td>
                    <td className="p-3">
                      <span className="font-semibold block text-slate-200 capitalize">{o.game.replace("-", " ")}</span>
                      <span className="text-slate-500 text-[10px]">{o.productName}</span>
                    </td>
                    <td className="p-3 font-mono font-bold text-slate-200">
                      Rp {o.price.toLocaleString("id-ID")}
                    </td>
                    <td className="p-3">{getPaymentBadge(o.paymentStatus)}</td>
                    <td className="p-3">{getTopupBadge(o.topupStatus)}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => onSelectOrder(o.id)}
                        className="bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white px-2.5 py-1 rounded text-[11px] font-semibold transition cursor-pointer"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
