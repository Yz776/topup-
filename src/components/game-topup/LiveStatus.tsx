'use client'

import React, { useState, useEffect } from "react";
import { ShieldCheck, Activity, Cpu, Server, CheckCircle2 } from "lucide-react";

interface LiveActivity {
  id: string;
  user: string;
  game: string;
  item: string;
  time: string;
  speed: string;
}

const RECENT_ACTIVITIES_POOL: Omit<LiveActivity, "id" | "time">[] = [
  { user: "Rian***", game: "Mobile Legends", item: "86 Diamonds", speed: "0.8 detik" },
  { user: "Fajr***", game: "Free Fire", item: "140 Diamonds", speed: "1.2 detik" },
  { user: "Amal***", game: "Genshin Impact", item: "Welkin Moon", speed: "1.5 detik" },
  { user: "Wann***", game: "Mobile Legends", item: "257 Diamonds", speed: "0.9 detik" },
  { user: "Zeys***", game: "Valorant", item: "475 Points", speed: "1.1 detik" },
  { user: "Kein***", game: "PUBG Mobile", item: "60 UC", speed: "1.4 detik" },
  { user: "Vina***", game: "Free Fire", item: "355 Diamonds", speed: "0.7 detik" },
  { user: "Zuxy***", game: "PUBG Mobile", item: "325 UC", speed: "1.3 detik" },
  { user: "Ggwp***", game: "Mobile Legends", item: "706 Diamonds", speed: "1.0 detik" },
];

export default function LiveStatus() {
  // Live ticking uptime
  const [uptime, setUptime] = useState({ days: 32, hours: 8, minutes: 44, seconds: 12 });

  // Dynamic processed count - fixed initial value to avoid hydration mismatch.
  // Randomized AFTER mount in useEffect so server and client render the same value initially.
  const [processedCount, setProcessedCount] = useState(14850);

  // Rolling list of live activities
  const [activities, setActivities] = useState<LiveActivity[]>([
    { id: "init-1", user: "Rian***", game: "Mobile Legends", item: "86 Diamonds", speed: "0.8 detik", time: "Baru saja" },
    { id: "init-2", user: "Fajr***", game: "Free Fire", item: "140 Diamonds", speed: "1.2 detik", time: "1 menit yang lalu" },
    { id: "init-3", user: "Amal***", game: "Genshin Impact", item: "Welkin Moon", speed: "1.5 detik", time: "2 menit yang lalu" },
  ]);

  // Update uptime counter every second
  useEffect(() => {
    const timer = setInterval(() => {
      setUptime((prev) => {
        let s = prev.seconds + 1;
        let m = prev.minutes;
        let h = prev.hours;
        let d = prev.days;

        if (s >= 60) {
          s = 0;
          m += 1;
        }
        if (m >= 60) {
          m = 0;
          h += 1;
        }
        if (h >= 24) {
          h = 0;
          d += 1;
        }

        return { days: d, hours: h, minutes: m, seconds: s };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Roll new activities randomly every 8 seconds.
  // Also randomize the base processed count ONCE after mount (client-only)
  // to avoid hydration mismatch — server renders the fixed 14850, then
  // client bumps it to a random base immediately on first interval tick.
  useEffect(() => {
    // Set random base count only on client after hydration
    setProcessedCount(14850 + Math.floor(Math.random() * 200));

    const interval = setInterval(() => {
      // Increment processed count
      setProcessedCount((prev) => prev + Math.floor(Math.random() * 2) + 1);

      // Roll in a new random activity
      const randomItem = RECENT_ACTIVITIES_POOL[Math.floor(Math.random() * RECENT_ACTIVITIES_POOL.length)];
      const newAct: LiveActivity = {
        ...randomItem,
        id: Math.random().toString(),
        time: "Baru saja"
      };

      setActivities((prev) => {
        // Update the previous "Baru saja" into "1 menit yang lalu" etc.
        const updatedPrev = prev.map((act, i) => {
          if (i === 0) return { ...act, time: "1 menit yang lalu" };
          if (i === 1) return { ...act, time: "2 menit yang lalu" };
          return act;
        });
        return [newAct, ...updatedPrev.slice(0, 2)];
      });
    }, 8000); // New transaction simulation every 8 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-2xl relative overflow-hidden" id="system-live-status">
      
      {/* Background soft pulse glows */}
      <div className="absolute top-0 right-0 h-40 w-40 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 h-32 w-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Col 1: System Status & Health */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] font-black uppercase text-emerald-400 tracking-widest font-mono">
              SISTEM OTOMATIS AKTIF
            </span>
          </div>

          <div className="space-y-1">
            <h4 className="text-sm font-extrabold text-white tracking-tight flex items-center space-x-1.5">
              <ShieldCheck className="h-4 w-4 text-blue-400" />
              <span>Status Koneksi Gateway</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-normal">
              Seluruh antrean checkout diproses langsung oleh mesin pengiriman instan.
            </p>
          </div>

          <div className="bg-slate-950/80 rounded-2xl p-3 border border-slate-800/80 space-y-2">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-500 font-bold uppercase font-mono">Uptime Server:</span>
              <span className="text-emerald-400 font-mono font-bold flex items-center space-x-1">
                <Server className="h-3 w-3" />
                <span>99.98%</span>
              </span>
            </div>
            
            {/* Live Ticker Clock */}
            <div className="text-[11px] font-mono font-black text-slate-300 text-center bg-slate-900/50 py-1 rounded-lg border border-slate-800">
              {uptime.days}d {uptime.hours}h {uptime.minutes}m {uptime.seconds}s
            </div>
          </div>
        </div>

        {/* Col 2: Real-time processing statistics */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-3">
          
          <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between h-28">
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl w-fit border border-blue-500/20">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[8px] text-slate-500 font-black uppercase tracking-wider block">
                Total Transaksi Lunas
              </span>
              <span className="text-lg font-black font-mono text-white mt-0.5 block">
                {processedCount.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between h-28">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl w-fit border border-emerald-500/20">
              <Cpu className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <span className="text-[8px] text-slate-500 font-black uppercase tracking-wider block">
                Kecepatan Pengiriman
              </span>
              <span className="text-lg font-black font-mono text-emerald-400 mt-0.5 block">
                ~1.2 Detik
              </span>
            </div>
          </div>

        </div>

        {/* Col 3: Live Feed Activity */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
              Feed Transaksi Sukses Terakhir
            </span>
            <span className="bg-blue-500/15 text-blue-400 text-[8px] px-1.5 py-0.5 rounded font-bold uppercase tracking-widest font-mono">
              Live Feed
            </span>
          </div>

          <div className="space-y-1.5 max-h-[140px] overflow-hidden">
            {activities.map((act) => (
              <div
                key={act.id}
                className="bg-slate-950/85 border border-slate-800/80 p-2 rounded-xl flex items-center justify-between text-[10px] animate-fade-in hover:border-blue-500/30 transition duration-300"
              >
                <div className="flex items-center space-x-2 truncate">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <div className="truncate">
                    <span className="font-bold text-slate-200">{act.user}</span>
                    <span className="text-slate-500 mx-1">•</span>
                    <span className="text-slate-400 font-medium truncate">
                      {act.item}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0 font-mono text-[9px] text-slate-500 ml-2">
                  <span>{act.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
