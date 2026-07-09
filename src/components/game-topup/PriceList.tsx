'use client'

import React, { useState, useEffect } from "react";
import { GameProduct } from "@/lib/types";
import { Search, Gamepad2, Sparkles, TrendingUp } from "lucide-react";

export default function PriceList() {
  const [products, setProducts] = useState<GameProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.game.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl border border-blue-500/20">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
              <span>Daftar Harga Voucher Game</span>
              <span className="bg-emerald-500/15 text-emerald-400 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider animate-pulse">
                Terupdate
              </span>
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">
              Lihat perbedaan tarif reguler tamu dengan diskon spesial untuk akun member terdaftar.
            </p>
          </div>
        </div>

        {/* Local search bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari paket atau game..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-xl py-2 px-3 pl-9 text-xs transition outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="h-8 w-8 animate-spin border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-slate-400 text-xs">Memuat daftar harga terbaru...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-xs font-semibold">
          Produk tidak ditemukan. Silakan masukkan kata kunci pencarian lainnya.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="p-3">SKU Code</th>
                <th className="p-3">Kategori Game</th>
                <th className="p-3">Nama Item / Diamond</th>
                <th className="p-3">Harga Tamu</th>
                <th className="p-3">Harga Member (Hemat 5%)</th>
                <th className="p-3 text-right">Keuntungan Agen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProducts.map((p) => {
                const memberPrice = Math.round(p.price * 0.95);
                const savings = p.price - memberPrice;

                return (
                  <tr key={p.code} className="hover:bg-slate-800/10 transition">
                    <td className="p-3 font-mono font-bold text-slate-400">{p.code}</td>
                    <td className="p-3 text-slate-300 capitalize flex items-center space-x-1.5 font-medium">
                      <Gamepad2 className="h-3.5 w-3.5 text-blue-500" />
                      <span>{p.game.replace("-", " ")}</span>
                    </td>
                    <td className="p-3 font-semibold text-slate-100">{p.name}</td>
                    <td className="p-3 font-mono font-bold text-slate-300">
                      Rp {p.price.toLocaleString("id-ID")}
                    </td>
                    <td className="p-3 font-mono font-black text-emerald-400 flex items-center space-x-1">
                      <span>Rp {memberPrice.toLocaleString("id-ID")}</span>
                      <Sparkles className="h-3 w-3 text-emerald-400" />
                    </td>
                    <td className="p-3 text-right font-mono text-[11px] font-extrabold text-blue-400">
                      Hemat Rp {savings.toLocaleString("id-ID")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
