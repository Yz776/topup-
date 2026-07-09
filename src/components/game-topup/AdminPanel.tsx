'use client'

import React, { useState, useEffect } from "react";
import { SystemConfig, WhatsAppLog, GameProduct, PaymentStatus, TopupStatus } from "@/lib/types";
import { 
  Settings, Key, AlertCircle, RefreshCw, BarChart2, Shield, DollarSign, Percent,
  ShoppingBag, Users, Layers, MessageSquare, Save, XCircle, Trash2 
} from "lucide-react";

interface AdminPanelProps {
  onNotify: (msg: string, type: "success" | "error") => void;
  currentUser: any;
}

export default function AdminPanel({ onNotify, currentUser }: AdminPanelProps) {
  const [stats, setStats] = useState<any>(null);
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [waLogs, setWaLogs] = useState<WhatsAppLog[]>([]);
  const [products, setProducts] = useState<GameProduct[]>([]);
  const [editingProductCode, setEditingProductCode] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"stats" | "config" | "products" | "wa">("stats");

  // Balance control state
  const [userToTopup, setUserToTopup] = useState("");
  const [topupAmount, setTopupAmount] = useState("");

  useEffect(() => {
    fetchStats();
    fetchConfig();
    fetchWaLogs();
    fetchProducts();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch("/api/admin/config");
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWaLogs = async () => {
    try {
      const res = await fetch("/api/admin/wa-logs");
      if (res.ok) {
        const data = await res.json();
        setWaLogs(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setLoading(true);

    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });

      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
        onNotify("Konfigurasi sistem berhasil disimpan!", "success");
      } else {
        onNotify("Gagal menyimpan konfigurasi", "error");
      }
    } catch (err: any) {
      onNotify(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePrice = async (code: string) => {
    try {
      const priceVal = Number(editingPrice);
      if (isNaN(priceVal) || priceVal <= 0) {
        onNotify("Harga jual harus angka valid dan lebih dari 0", "error");
        return;
      }

      const res = await fetch("/api/products/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, price: priceVal })
      });

      if (res.ok) {
        onNotify("Harga produk berhasil diperbarui!", "success");
        setEditingProductCode(null);
        fetchProducts();
        fetchStats();
      } else {
        onNotify("Gagal memperbarui harga", "error");
      }
    } catch (err: any) {
      onNotify(err.message, "error");
    }
  };

  const handleTopupBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userToTopup || !topupAmount) return;

    try {
      const res = await fetch("/api/admin/topup-balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: userToTopup, amount: Number(topupAmount) })
      });

      const data = await res.json();
      if (res.ok) {
        onNotify(data.message, "success");
        setUserToTopup("");
        setTopupAmount("");
        fetchStats();
      } else {
        onNotify(data.error || "Gagal menambah saldo", "error");
      }
    } catch (err: any) {
      onNotify(err.message, "error");
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
      {/* Admin header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 mb-6 gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-2xl border border-rose-500/20">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
              <span>Admin Control Panel</span>
              <span className="bg-rose-500/20 text-rose-400 text-[10px] px-2 py-0.5 rounded font-black uppercase tracking-widest">
                Developer Mode
              </span>
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">
              Atur integrasi API, pantau logs WhatsApp, sesuaikan harga jual, dan kelola saldo pengguna.
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab("stats")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "stats" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Statistik
          </button>
          <button
            onClick={() => setActiveTab("config")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "config" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Kunci API
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "products" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Atur Harga
          </button>
          <button
            onClick={() => setActiveTab("wa")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "wa" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Bot WhatsApp ({waLogs.length})
          </button>
        </div>
      </div>

      {/* ==================== TAB: STATISTIK ==================== */}
      {activeTab === "stats" && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Total Pendapatan</span>
                <DollarSign className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-black text-emerald-400 font-mono">
                Rp {stats.totalIncome.toLocaleString("id-ID")}
              </p>
              <p className="text-[10px] text-slate-500 mt-1">Akumulasi pembayaran Gateway & Saldo</p>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Total Transaksi</span>
                <ShoppingBag className="h-4 w-4 text-blue-400" />
              </div>
              <p className="text-2xl font-black text-white font-mono">{stats.totalOrdersCount}</p>
              <p className="text-[10px] text-slate-500 mt-1">Pending, Sukses, maupun Gagal</p>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Total Anggota</span>
                <Users className="h-4 w-4 text-indigo-400" />
              </div>
              <p className="text-2xl font-black text-white font-mono">{stats.usersCount}</p>
              <p className="text-[10px] text-slate-500 mt-1">Terdaftar dalam database</p>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Varian Produk</span>
                <Layers className="h-4 w-4 text-amber-400" />
              </div>
              <p className="text-2xl font-black text-white font-mono">{stats.productsCount}</p>
              <p className="text-[10px] text-slate-500 mt-1">Item diamond aktif di sistem</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Quick manual wallet credit topup */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-1.5">
                <Users className="h-4 w-4 text-emerald-400" />
                <span>Tambah Saldo Member</span>
              </h3>
              <form onSubmit={handleTopupBalance} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Username Member</label>
                  <input
                    type="text"
                    required
                    value={userToTopup}
                    onChange={(e) => setUserToTopup(e.target.value)}
                    placeholder="Contoh: admin"
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Jumlah Deposit (Rp)</label>
                  <input
                    type="number"
                    required
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    placeholder="Contoh: 150000"
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer"
                >
                  Kirim Deposit Saldo
                </button>
              </form>
            </div>

            {/* Quick status report */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Ringkasan Topup Game</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Pembelian Menunggu Pembayaran:</span>
                    <span className="bg-amber-500/25 text-amber-400 font-extrabold font-mono px-2 py-0.5 rounded">
                      {stats.statusCounts.pending}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Pengiriman Diamond Sukses (Otomatis):</span>
                    <span className="bg-emerald-500/25 text-emerald-400 font-extrabold font-mono px-2 py-0.5 rounded">
                      {stats.statusCounts.success}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Pengiriman Gagal / Dibatalkan:</span>
                    <span className="bg-rose-500/25 text-rose-400 font-extrabold font-mono px-2 py-0.5 rounded">
                      {stats.statusCounts.failed}
                    </span>
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-800/80 pt-4 mt-4 flex justify-between">
                <button
                  onClick={() => {
                    fetchStats();
                    fetchWaLogs();
                    fetchProducts();
                    onNotify("Statistik berhasil dimutakhirkan!", "success");
                  }}
                  className="flex items-center space-x-1 text-xs text-blue-400 hover:text-blue-300 font-bold"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Segarkan Data</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB: CONFIGS ==================== */}
      {activeTab === "config" && config && (
        <form onSubmit={handleSaveConfig} className="space-y-6">
          <div className="bg-blue-500/10 border border-blue-500/20 text-blue-400 p-3 rounded-lg text-xs flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Konfigurasi Produksi</p>
              <p className="mt-0.5 leading-relaxed">
                Masukkan seluruh kredensial API asli Anda di bawah ini. Sistem akan langsung terhubung ke Midtrans, apigames.id, dan WhatsApp Bot tanpa mode simulasi. Pastikan webhook callback Midtrans dan apigames.id sudah diarahkan ke URL publik deployment Anda.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Midtrans Configs */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-black uppercase text-blue-400 tracking-wider flex items-center space-x-1.5">
                <Key className="h-4 w-4" />
                <span>Midtrans Payment Gateway</span>
              </h3>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Server Key</label>
                <input
                  type="password"
                  value={config.midtransServerKey}
                  onChange={(e) => setConfig({ ...config, midtransServerKey: e.target.value })}
                  placeholder="SB-Mid-server-..."
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Client Key</label>
                <input
                  type="text"
                  value={config.midtransClientKey}
                  onChange={(e) => setConfig({ ...config, midtransClientKey: e.target.value })}
                  placeholder="SB-Mid-client-..."
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                <span className="text-xs text-slate-300 font-medium">Mode Produksi (Production)</span>
                <input
                  type="checkbox"
                  checked={config.midtransIsProduction}
                  onChange={(e) => setConfig({ ...config, midtransIsProduction: e.target.checked })}
                  className="h-4 w-4 rounded text-blue-600 bg-slate-900 border-slate-800 cursor-pointer"
                />
              </div>
            </div>

            {/* apigames.id Configs */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center space-x-1.5">
                <Key className="h-4 w-4" />
                <span>apigames.id Provider</span>
              </h3>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Merchant ID</label>
                <input
                  type="text"
                  value={config.apigamesMerchantId}
                  onChange={(e) => setConfig({ ...config, apigamesMerchantId: e.target.value })}
                  placeholder="M220718CYXXXXX3KFF"
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Secret Key</label>
                <input
                  type="password"
                  value={config.apigamesSecretKey}
                  onChange={(e) => setConfig({ ...config, apigamesSecretKey: e.target.value })}
                  placeholder="Masukkan Secret Key apigames.id"
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                />
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                  Dapatkan Merchant ID & Secret Key di <code className="text-indigo-400">member.apigames.id/pengaturan/secret-key</code>
                </p>
              </div>
            </div>

            {/* WhatsApp Bot API Config */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-black uppercase text-emerald-400 tracking-wider flex items-center space-x-1.5">
                <MessageSquare className="h-4 w-4" />
                <span>WhatsApp Notification Bot Gateway</span>
              </h3>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">WhatsApp API Endpoint URL</label>
                <input
                  type="text"
                  value={config.waBotApiUrl}
                  onChange={(e) => setConfig({ ...config, waBotApiUrl: e.target.value })}
                  placeholder="https://api.fonente.com/send"
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Token Bot / API Key</label>
                  <input
                    type="password"
                    value={config.waBotToken}
                    onChange={(e) => setConfig({ ...config, waBotToken: e.target.value })}
                    placeholder="bot_api_token"
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nomor Pengirim / Sender</label>
                  <input
                    type="text"
                    value={config.waBotNumber}
                    onChange={(e) => setConfig({ ...config, waBotNumber: e.target.value })}
                    placeholder="628xxx"
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Price Markup Percent Config */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center space-x-1.5">
                <Percent className="h-4 w-4" />
                <span>Markup Margin Harga Retail</span>
              </h3>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Fee / Markup Persentase (%)</label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={config.priceMarkupPercent ?? 8}
                    onChange={(e) => setConfig({ ...config, priceMarkupPercent: Number(e.target.value) })}
                    placeholder="Contoh: 8"
                    className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 pr-8 text-xs outline-none font-bold font-mono"
                  />
                  <span className="absolute right-3 top-2 text-xs text-slate-500 font-bold">%</span>
                </div>
              </div>

              <p className="text-[10px] text-slate-500 leading-normal">
                Sistem secara dinamis menambahkan persentase ini ke harga modal yang dilaporkan oleh provider (original price) untuk menghasilkan harga jual di katalog.
              </p>
            </div>

            {/* Global Maintenance Mode Config */}
            <div className="bg-amber-950/20 border border-amber-500/20 p-5 rounded-2xl space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center space-x-1.5 mb-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>Sistem Pemeliharaan (Maintenance Mode)</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  Apabila diaktifkan, seluruh pengguna regular akan diblokir oleh halaman penutup pemeliharaan sistem. Hanya akun dengan akses Administrator yang dapat mengakses website secara normal.
                </p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-amber-500/10 pb-3">
                    <span className="text-xs text-amber-300 font-bold">Aktifkan Maintenance Mode</span>
                    <input
                      type="checkbox"
                      checked={!!config.maintenanceMode}
                      onChange={(e) => setConfig({ ...config, maintenanceMode: e.target.checked })}
                      className="h-5 w-5 rounded text-amber-600 bg-slate-900 border-amber-800 cursor-pointer focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Pesan Pemeliharaan</label>
                    <textarea
                      value={config.maintenanceMessage || ""}
                      onChange={(e) => setConfig({ ...config, maintenanceMessage: e.target.value })}
                      placeholder="Tulis pesan pemeliharaan untuk pengguna..."
                      rows={2}
                      className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none resize-none font-medium"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* App Base URL Config */}
            <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-black uppercase text-cyan-400 tracking-wider flex items-center space-x-1.5">
                <Settings className="h-4 w-4" />
                <span>URL Deployment (App Base URL)</span>
              </h3>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Public Base URL</label>
                <input
                  type="text"
                  value={config.appBaseUrl}
                  onChange={(e) => setConfig({ ...config, appBaseUrl: e.target.value })}
                  placeholder="https://yourdomain.com"
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none"
                />
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                  URL publik deployment Anda. Digunakan untuk redirect Midtrans Snap finish URL dan harus dapat diakses dari internet. Contoh: <code className="text-cyan-400">https://topup.yourdomain.com</code>
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-800">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow-lg shadow-blue-600/25 transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? "Menyimpan..." : "Simpan Konfigurasi"}</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================== TAB: PRODUCTS PRICE SETTINGS ==================== */}
      {activeTab === "products" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Atur Harga Jual Retail</h3>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                Harga jual dihitung otomatis dari: <span className="text-amber-400 font-extrabold font-mono">Harga Modal + Markup ({config?.priceMarkupPercent ?? 8}%)</span>.
                Anda juga dapat merubah harga modal / manual di bawah.
              </p>
            </div>
            <span className="text-xs text-slate-400 font-bold shrink-0">Total Varian: {products.length} Paket</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="p-3">SKU Code</th>
                  <th className="p-3">Kategori Game</th>
                  <th className="p-3">Nama Paket Diamond</th>
                  <th className="p-3">Harga Modal apigames.id</th>
                  <th className="p-3">Harga Jual Retail</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {products.map((p) => (
                  <tr key={p.code} className="hover:bg-slate-800/10 transition">
                    <td className="p-3 font-mono font-bold text-white">{p.code}</td>
                    <td className="p-3 text-slate-400 capitalize">{p.game.replace("-", " ")}</td>
                    <td className="p-3 font-semibold text-slate-200">{p.name}</td>
                    <td className="p-3 font-mono font-bold text-slate-400">
                      Rp {p.originalPrice.toLocaleString("id-ID")}
                    </td>
                    <td className="p-3 font-mono font-black text-emerald-400">
                      {editingProductCode === p.code ? (
                        <input
                          type="number"
                          value={editingPrice}
                          onChange={(e) => setEditingPrice(e.target.value)}
                          className="w-24 bg-slate-950 border border-slate-700 text-white rounded p-1 text-xs outline-none"
                          autoFocus
                        />
                      ) : (
                        `Rp ${p.price.toLocaleString("id-ID")}`
                      )}
                    </td>
                    <td className="p-3 text-right">
                      {editingProductCode === p.code ? (
                        <div className="flex justify-end space-x-1.5">
                          <button
                            onClick={() => handleUpdatePrice(p.code)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded text-[10px] font-bold transition"
                          >
                            Simpan
                          </button>
                          <button
                            onClick={() => setEditingProductCode(null)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-400 px-2 py-1 rounded text-[10px] transition"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingProductCode(p.code);
                            setEditingPrice(p.price.toString());
                          }}
                          className="bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white px-2.5 py-1 rounded text-[10px] font-bold transition cursor-pointer"
                        >
                          Ubah Harga
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB: WHATSAPP BOT LOGS ==================== */}
      {activeTab === "wa" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <MessageSquare className="h-4 w-4 text-emerald-400" />
              <span>Log Bot WhatsApp Outbox</span>
            </h3>
            <button
              onClick={() => {
                fetchWaLogs();
                onNotify("Log WhatsApp disinkronkan!", "success");
              }}
              className="text-xs text-blue-400 hover:text-blue-300 font-bold"
            >
              Segarkan Log
            </button>
          </div>

          {waLogs.length === 0 ? (
            <div className="text-center py-12 bg-slate-950/40 rounded-xl border border-slate-800 border-dashed text-slate-400 text-xs">
              Belum ada pesan WhatsApp yang dikirimkan oleh sistem bot.
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {waLogs.map((log) => (
                <div key={log.id} className="bg-slate-950 border border-slate-800/80 p-4 rounded-xl space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900 pb-2 text-[10px]">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-400 uppercase">Order:</span>
                      <span className="font-mono text-white font-bold">{log.orderId}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-400 uppercase">Tujuan:</span>
                      <span className="font-mono text-blue-400">{log.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {log.status === "success" ? (
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold uppercase text-[9px]">
                          Delivered
                        </span>
                      ) : (
                        <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded font-bold uppercase text-[9px]">
                          Failed
                        </span>
                      )}
                      <span className="text-slate-500 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString("id-ID")}
                      </span>
                    </div>
                  </div>
                  <pre className="text-slate-300 font-mono text-[11px] whitespace-pre-wrap leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-900">
                    {log.message}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}


    </div>
  );
}
