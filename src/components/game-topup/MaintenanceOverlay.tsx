'use client'

import React, { useState } from "react";
import { Hammer, Lock, ShieldCheck, AlertCircle } from "lucide-react";
import { User } from "@/lib/types";

interface MaintenanceOverlayProps {
  message: string;
  onLoginSuccess: (user: User) => void;
}

export default function MaintenanceOverlay({ message, onLoginSuccess }: MaintenanceOverlayProps) {
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Username atau password salah");
      }

      if (data.user?.role !== "admin") {
        throw new Error("Akses Ditolak: Hanya Akun Administrator yang dapat masuk saat ini.");
      }

      // Success, call success handler
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      
      {/* Decorative gradient glow backgrounds */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 h-72 w-72 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="w-full max-w-lg bg-slate-900/60 border border-slate-800/80 rounded-3xl p-8 shadow-2xl relative z-10 text-center space-y-6">
        
        {/* Animated Icon Container */}
        <div className="mx-auto h-20 w-20 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-3xl flex items-center justify-center relative shadow-lg shadow-amber-500/5">
          <Hammer className="h-10 w-10 animate-bounce" />
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500"></span>
          </span>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <span className="bg-amber-500/15 border border-amber-500/25 text-[10px] text-amber-400 font-black px-3 py-1 rounded-full uppercase tracking-widest font-mono inline-block">
            PEMELIHARAAN SISTEM
          </span>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Situs Sedang Diperbarui
          </h2>
        </div>

        {/* Message Container */}
        <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl text-left shadow-inner">
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            {message || "Mohon maaf atas ketidaknyamanan Anda. Server kami sedang mengalami pemeliharaan terjadwal dan akan kembali aktif dalam waktu dekat."}
          </p>
        </div>

        {/* Status Line */}
        <div className="flex items-center justify-center space-x-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">
          <span>Otomasi Gateway:</span>
          <span className="text-amber-400">Siaga (Standby)</span>
        </div>

        {/* Divider & Admin Access option */}
        <div className="pt-4 border-t border-slate-800/80">
          {!showAdminForm ? (
            <button
              onClick={() => setShowAdminForm(true)}
              className="text-slate-500 hover:text-slate-300 text-xs font-semibold flex items-center justify-center space-x-1 mx-auto transition cursor-pointer"
            >
              <Lock className="h-3 w-3" />
              <span>Akses Administrator</span>
            </button>
          ) : (
            <form onSubmit={handleAdminSubmit} className="space-y-3 max-w-sm mx-auto text-left animate-fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-black uppercase text-indigo-400 tracking-wider flex items-center space-x-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Autentikasi Admin</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminForm(false);
                    setError("");
                  }}
                  className="text-[10px] text-slate-500 hover:text-slate-300 font-bold"
                >
                  Batal
                </button>
              </div>

              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl flex items-start space-x-1.5 text-[10px] text-rose-400 font-bold">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username Admin"
                  required
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none focus:border-indigo-500"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-lg p-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs py-2 rounded-lg shadow-lg shadow-indigo-600/15 transition cursor-pointer"
              >
                {loading ? "Memverifikasi..." : "Masuk Mode Admin"}
              </button>
            </form>
          )}
        </div>

      </div>

      <p className="text-[10px] text-slate-600 text-center mt-8 relative z-10">
        © 2026 VoucherKita. Sistem Otomatisasi Terdistribusi.
      </p>
    </div>
  );
}
