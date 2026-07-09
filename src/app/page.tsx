'use client';

import React, { useState, useEffect } from "react";
import Navbar from "@/components/game-topup/Navbar";
import GameDetails from "@/components/game-topup/GameDetails";
import TransactionTracker from "@/components/game-topup/TransactionTracker";
import PriceList from "@/components/game-topup/PriceList";
import MemberProfile from "@/components/game-topup/MemberProfile";
import AdminPanel from "@/components/game-topup/AdminPanel";
import Testimonials from "@/components/game-topup/Testimonials";
import LiveStatus from "@/components/game-topup/LiveStatus";
import MaintenanceOverlay from "@/components/game-topup/MaintenanceOverlay";
import { User, Order } from "@/lib/types";
import {
  Search, Zap, Shield,
  MessageSquare, ArrowRight
} from "lucide-react";

interface GameInfo {
  id: string;
  name: string;
  badge: string;
  banner: string;
}

const FEATURED_GAMES: GameInfo[] = [
  {
    id: "mobile-legends",
    name: "Mobile Legends",
    badge: "Otomatis 1 Detik",
    banner: "https://sfile.chatglm.cn/images-ppt/5bab9623d718.jpg"
  },
  {
    id: "free-fire",
    name: "Free Fire",
    badge: "Diskon 10%",
    banner: "https://sfile.chatglm.cn/images-ppt/5d5a5fbc136a.jpg"
  },
  {
    id: "pubg-mobile",
    name: "PUBG Mobile",
    badge: "Instan UC",
    banner: "https://sfile.chatglm.cn/images-ppt/8a321deb484e.jpg"
  },
  {
    id: "genshin-impact",
    name: "Genshin Impact",
    badge: "Blessing Termurah",
    banner: "https://sfile.chatglm.cn/images-ppt/237b3ee8f1ee.jpg"
  },
  {
    id: "valorant",
    name: "Valorant",
    badge: "Poin Termurah",
    banner: "https://sfile.chatglm.cn/images-ppt/b42d2b7175bd.png"
  },
  {
    id: "honor-of-kings",
    name: "Honor of Kings",
    badge: "Instan Token",
    banner: "https://sfile.chatglm.cn/images-ppt/345c6c0c1431.jpeg"
  },
  {
    id: "cod-mobile",
    name: "Call of Duty Mobile",
    badge: "CP Instan",
    banner: "https://sfile.chatglm.cn/images-ppt/d34a151de23a.jpg"
  },
  {
    id: "wild-rift",
    name: "LoL: Wild Rift",
    badge: "Wild Cores",
    banner: "https://sfile.chatglm.cn/images-ppt/51ef5b5c27de.jpg"
  },
  {
    id: "arena-of-valor",
    name: "Arena of Valor",
    badge: "Voucher Instan",
    banner: "https://sfile.chatglm.cn/images-ppt/560119e92149.jpg"
  },
  {
    id: "one-punch-man",
    name: "One Punch Man",
    badge: "Diamond Termurah",
    banner: "https://sfile.chatglm.cn/images-ppt/94f58e82dc33.jpg"
  },
  {
    id: "saint-seiya",
    name: "Saint Seiya Awakening",
    badge: "Diamond Termurah",
    banner: "https://sfile.chatglm.cn/images-ppt/0141286cf85c.jpg"
  },
  {
    id: "life-after",
    name: "LifeAfter",
    badge: "Instan Gold",
    banner: "https://sfile.chatglm.cn/images-ppt/fbdfeb7fdbbe.jpg"
  },
  {
    id: "onmyoji",
    name: "Onmyoji",
    badge: "Jade Instan",
    banner: "https://sfile.chatglm.cn/images-ppt/238e2d95ea82.jpg"
  },
  {
    id: "marvel-super-war",
    name: "Marvel Super War",
    badge: "Starstone",
    banner: "https://sfile.chatglm.cn/images-ppt/8cd5fbd08502.jpg"
  },
  {
    id: "clash-of-clans",
    name: "Clash of Clans",
    badge: "Gems Instan",
    banner: "https://sfile.chatglm.cn/images-ppt/9d6da6aeeac0.jpg"
  },
  {
    id: "brawl-stars",
    name: "Brawl Stars",
    badge: "Gems Termurah",
    banner: "https://sfile.chatglm.cn/images-ppt/3978facce068.jpg"
  },
  {
    id: "roblox",
    name: "Roblox",
    badge: "Robux Instan",
    banner: "https://sfile.chatglm.cn/images-ppt/c53ffb2d6c4e.jpg"
  }
];

// Parse query params (tab, order) on initial load so Midtrans finish redirect
// can deep-link directly to the transaction tracker.
function useInitialQueryParams() {
  const [params, setParams] = useState<{ tab?: string; order?: string }>({});

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const tab = url.searchParams.get("tab") || undefined;
      const order = url.searchParams.get("order") || undefined;
      if (tab || order) {
        setParams({ tab, order });
        // Clean the URL so reloads don't re-trigger the same tab switch
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch {
      // ignore
    }
  }, []);

  return params;
}

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<"games" | "track" | "prices" | "admin" | "profile">("games");
  const [selectedGame, setSelectedGame] = useState<GameInfo | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>(undefined);
  const [searchGameQuery, setSearchGameQuery] = useState("");

  // Public system config state
  const [publicConfig, setPublicConfig] = useState<{ maintenanceMode: boolean; maintenanceMessage: string; priceMarkupPercent: number } | null>(null);

  // Floating notifications
  const [notification, setNotification] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  // Handle deep-link from Midtrans finish redirect (?tab=track&order=TRXxxxx)
  const initialParams = useInitialQueryParams();
  useEffect(() => {
    if (initialParams.tab === "track" && initialParams.order) {
      setActiveTab("track");
      setSelectedOrderId(initialParams.order);
      setSelectedGame(null);
    }
  }, [initialParams]);

  // Fetch public system config
  useEffect(() => {
    const fetchPublicConfig = async () => {
      try {
        const res = await fetch("/api/config");
        if (res.ok) {
          const data = await res.json();
          setPublicConfig(data);
        }
      } catch (err) {
        console.error("Failed to fetch public config:", err);
      }
    };

    fetchPublicConfig();
    const interval = setInterval(fetchPublicConfig, 10000);
    return () => clearInterval(interval);
  }, []);

  // Fetch current session if any (guard against SSR)
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("memberSession");
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    try { localStorage.setItem("memberSession", JSON.stringify(user)); } catch {}
    setNotification({ msg: `Selamat datang kembali, ${user.username}!`, type: "success" });
    setActiveTab("games");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try { localStorage.removeItem("memberSession"); } catch {}
    setNotification({ msg: "Anda berhasil keluar akun", type: "success" });
    setActiveTab("games");
    setSelectedGame(null);
  };

  const triggerNotification = (msg: string, type: "success" | "error") => {
    setNotification({ msg, type });
  };

  // Close notification automatically
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleOrderSuccess = (order: Order) => {
    if (order.paymentMethod === "balance") {
      // Balance payment is instant; go straight to the tracker
      setSelectedOrderId(order.id);
      setActiveTab("track");
      setSelectedGame(null);
    } else if (order.snapRedirectUrl) {
      // Midtrans Snap: redirect the customer to Midtrans' hosted payment page.
      // After the customer completes (or cancels) payment, Midtrans will:
      //   1. Send a server-to-server callback to /api/callback/midtrans
      //   2. Redirect the customer's browser back to our finish URL
      //      (?tab=track&order=<id>) which we set in the Snap transaction payload.
      window.location.href = order.snapRedirectUrl;
    } else {
      // Fallback: if for some reason no redirect URL was returned, go to tracker
      setSelectedOrderId(order.id);
      setActiveTab("track");
      setSelectedGame(null);
    }
  };

  const filteredGames = FEATURED_GAMES.filter(g =>
    g.name.toLowerCase().includes(searchGameQuery.toLowerCase())
  );

  // Global Maintenance Mode Overlay
  if (publicConfig?.maintenanceMode && currentUser?.role !== "admin") {
    return (
      <MaintenanceOverlay
        message={publicConfig.maintenanceMessage || ""}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col justify-between">

      {/* Toast Alert */}
      {notification && (
        <div className={`fixed top-5 right-5 z-50 flex items-center space-x-2 px-4 py-3 rounded-xl border shadow-2xl transition duration-300 ${
          notification.type === "success"
            ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-300"
            : "bg-rose-950/90 border-rose-500/30 text-rose-300"
        }`}>
          <span className="h-2 w-2 rounded-full animate-ping bg-current" />
          <span className="text-xs font-semibold">{notification.msg}</span>
        </div>
      )}

      {/* Navbar */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenAuth={() => setActiveTab("profile")}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setSelectedGame(null);
          if (tab !== "track") setSelectedOrderId(undefined);
        }}
        activeTab={activeTab}
      />

      {/* Main Body */}
      <main className="flex-grow mx-auto w-full max-w-7xl px-4 sm:px-6 py-8">

        {/* VIEW: HERO & GAMES CATALOG */}
        {activeTab === "games" && !selectedGame && (
          <div className="space-y-10">
            {/* Elegant Hero Banner */}
            <div className="text-center space-y-4 max-w-2xl mx-auto py-6">
              <span className="inline-flex items-center space-x-1 bg-blue-600/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider animate-pulse">
                <Zap className="h-3.5 w-3.5" />
                <span>Otomatis, Instan &amp; Aman 100%</span>
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-none">
                Top-Up Game Favorit Anda Secara Otomatis
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
                Platform top-up diamonds terlengkap di Indonesia. Terintegrasi langsung dengan provider utama kami, gerbang pembayaran instan terpercaya, serta notifikasi <strong>WhatsApp Bot</strong> instan.
              </p>

              {/* Home search bar */}
              <div className="relative max-w-md mx-auto pt-3">
                <Search className="absolute left-3.5 top-6 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={searchGameQuery}
                  onChange={(e) => setSearchGameQuery(e.target.value)}
                  placeholder="Cari game pilihan Anda..."
                  className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-white placeholder-slate-600 rounded-xl py-3 pl-10 pr-4 text-xs transition outline-none shadow-xl shadow-slate-950/50"
                />
              </div>
            </div>

            {/* Live Status Indicator */}
            <LiveStatus />

            {/* Games Grid Catalog */}
            <div className="space-y-4">
              <h3 className="text-md font-extrabold text-white uppercase tracking-wider">Katalog Game Utama</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {filteredGames.map((game) => (
                  <div
                    key={game.id}
                    onClick={() => setSelectedGame(game)}
                    className="group bg-slate-900 border border-slate-800/80 rounded-2xl overflow-hidden hover:border-blue-500 hover:bg-slate-900 transition-all duration-300 cursor-pointer shadow-lg shadow-slate-950 hover:shadow-blue-500/5 select-none"
                  >
                    <div className="relative h-32 w-full overflow-hidden bg-slate-950">
                      <img
                        referrerPolicy="no-referrer"
                        src={game.banner}
                        alt={game.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-2 left-2 bg-blue-600/90 text-white text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded shadow">
                        {game.badge}
                      </span>
                    </div>
                    <div className="p-4 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-white truncate">{game.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-blue-400 transform group-hover:translate-x-1 transition duration-300 shrink-0 ml-1" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Feature Highlights Bento Area */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex items-start space-x-3">
                <Zap className="h-8 w-8 text-blue-400 shrink-0" />
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase text-white tracking-wider">Kecepatan 1 Detik</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Sistem otomatisasi penuh. Setelah pembayaran Anda lunas secara otomatis, sistem kami langsung mengirimkan item game secara instan tanpa tunda.
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex items-start space-x-3">
                <Shield className="h-8 w-8 text-emerald-400 shrink-0" />
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase text-white tracking-wider">Garansi 100% Aman</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Kami menggunakan gerbang transaksi pembayaran resmi yang terverifikasi dan aman. Data ID akun game Anda dijamin 100% rahasia dan terlindungi.
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex items-start space-x-3">
                <MessageSquare className="h-8 w-8 text-indigo-400 shrink-0" />
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase text-white tracking-wider">Notifikasi WhatsApp Bot</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Dapatkan bukti kuitansi digital, peringatan invoice tertunda, konfirmasi lunas, hingga serial number (SN) resmi langsung di ponsel WhatsApp Anda.
                  </p>
                </div>
              </div>
            </div>

            {/* Testimonial Component */}
            <Testimonials />
          </div>
        )}

        {/* VIEW: GAME DETAILS PURCHASE SCREEN */}
        {activeTab === "games" && selectedGame && (
          <div className="space-y-6">
            <button
              onClick={() => setSelectedGame(null)}
              className="text-xs font-extrabold text-blue-400 hover:text-blue-300 flex items-center space-x-1 cursor-pointer"
            >
              <span>← Kembali ke Katalog Game</span>
            </button>
            <GameDetails
              gameId={selectedGame.id}
              gameName={selectedGame.name}
              gameBannerUrl={selectedGame.banner}
              currentUser={currentUser}
              onOrderSuccess={handleOrderSuccess}
              onNotify={triggerNotification}
            />
          </div>
        )}

        {/* VIEW: SEARCH TRACKER */}
        {activeTab === "track" && (
          <TransactionTracker
            onNotify={triggerNotification}
            selectedOrderId={selectedOrderId}
          />
        )}

        {/* VIEW: PRICES LIST */}
        {activeTab === "prices" && (
          <PriceList />
        )}

        {/* VIEW: MEMBER PROFILE & AUTH */}
        {activeTab === "profile" && (
          <MemberProfile
            currentUser={currentUser}
            onLoginSuccess={handleLoginSuccess}
            onSelectOrder={(orderId) => {
              setSelectedOrderId(orderId);
              setActiveTab("track");
            }}
          />
        )}

        {/* VIEW: ADMIN PANEL */}
        {activeTab === "admin" && currentUser?.role === "admin" && (
          <AdminPanel
            currentUser={currentUser}
            onNotify={triggerNotification}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center text-xs text-slate-500">
          <p>© 2026 VoucherKita. Seluruh Hak Cipta Dilindungi.</p>
          <div className="flex space-x-4">
            <span className="text-slate-600">Sistem Otomatis v3 • Midtrans + apigames.id + WhatsApp Bot</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
