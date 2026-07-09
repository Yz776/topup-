'use client'

import React from "react";
import { Gamepad2, User as UserIcon, ShieldAlert, LogOut, Wallet, Search, ListCollapse } from "lucide-react";
import { User } from "@/lib/types";

interface NavbarProps {
  currentUser: User | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  onSelectTab: (tab: "games" | "track" | "prices" | "admin" | "profile") => void;
  activeTab: string;
}

export default function Navbar({ currentUser, onLogout, onOpenAuth, onSelectTab, activeTab }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <div 
          onClick={() => onSelectTab("games")} 
          className="flex cursor-pointer items-center space-x-2 text-xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500"
        >
          <Gamepad2 className="h-6 w-6 text-blue-500" />
          <span>VoucherKita</span>
        </div>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center space-x-1">
          <button
            onClick={() => onSelectTab("games")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === "games"
                ? "bg-blue-600/10 text-blue-400"
                : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
            }`}
          >
            Game Topup
          </button>
          <button
            onClick={() => onSelectTab("track")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center space-x-1.5 ${
              activeTab === "track"
                ? "bg-blue-600/10 text-blue-400"
                : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Cari Transaksi</span>
          </button>
          <button
            onClick={() => onSelectTab("prices")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center space-x-1.5 ${
              activeTab === "prices"
                ? "bg-blue-600/10 text-blue-400"
                : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
            }`}
          >
            <ListCollapse className="h-4 w-4" />
            <span>Daftar Harga</span>
          </button>
        </nav>

        {/* Actions / Auth Panel */}
        <div className="flex items-center space-x-3">
          {currentUser ? (
            <div className="flex items-center space-x-3">
              {/* Wallet Info */}
              <div 
                onClick={() => onSelectTab("profile")}
                className="flex items-center space-x-2 cursor-pointer bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg hover:border-slate-700 transition"
              >
                <Wallet className="h-4 w-4 text-emerald-400" />
                <div className="text-left leading-none">
                  <p className="text-[10px] text-slate-400 font-medium uppercase">Saldo Anda</p>
                  <p className="text-xs font-bold text-emerald-400 font-mono">
                    Rp {currentUser.balance.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              {/* User badge */}
              <button
                onClick={() => onSelectTab("profile")}
                className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all border ${
                  currentUser.role === "admin"
                    ? "bg-indigo-950/40 border-indigo-500/30 text-indigo-300"
                    : "bg-slate-900 border-slate-800 text-slate-300"
                }`}
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span>{currentUser.username}</span>
                {currentUser.role === "admin" && (
                  <span className="bg-indigo-500/20 text-indigo-300 text-[10px] px-1.5 py-0.5 rounded font-extrabold uppercase ml-1">
                    Admin
                  </span>
                )}
              </button>

              {/* Admin Panel button */}
              {currentUser.role === "admin" && (
                <button
                  onClick={() => onSelectTab("admin")}
                  className={`p-2 rounded-lg border transition ${
                    activeTab === "admin"
                      ? "bg-rose-500/10 border-rose-500/50 text-rose-400"
                      : "bg-slate-900 border-slate-800 text-rose-400 hover:bg-rose-950/20"
                  }`}
                  title="Admin Settings"
                >
                  <ShieldAlert className="h-4 w-4" />
                </button>
              )}

              {/* Logout */}
              <button
                onClick={onLogout}
                className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onSelectTab("track")}
                className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800/50"
              >
                <Search className="h-5 w-5" />
              </button>
              <button
                onClick={() => onSelectTab("prices")}
                className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800/50"
              >
                <ListCollapse className="h-5 w-5" />
              </button>
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all cursor-pointer"
              >
                <UserIcon className="h-4 w-4" />
                <span>Masuk / Daftar</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
