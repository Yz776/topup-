'use client'

import React from "react";
import { Star, Quote, CheckCircle2, MessageSquareHeart } from "lucide-react";

interface Testimonial {
  id: string;
  name: string;
  game: string;
  item: string;
  rating: number;
  comment: string;
  time: string;
  avatarBg: string;
  initials: string;
}

const TESTIMONIALS_DATA: Testimonial[] = [
  {
    id: "1",
    name: "Rian S.",
    game: "Mobile Legends",
    item: "257 Diamonds",
    rating: 5,
    comment: "Gila cepet banget! Baru selesai bayar QRIS langsung masuk gak nyampe 5 detik. Rekomendasi banget buat topup ml.",
    time: "3 menit yang lalu",
    avatarBg: "bg-blue-600/30 text-blue-400",
    initials: "RS"
  },
  {
    id: "2",
    name: "Ahmad F.",
    game: "Free Fire",
    item: "355 Diamonds",
    rating: 5,
    comment: "Harganya paling murah dibanding toko sebelah, apalagi kalau login akun member dapet diskon tambahan 5%. Mantap pol!",
    time: "15 menit yang lalu",
    avatarBg: "bg-emerald-600/30 text-emerald-400",
    initials: "AF"
  },
  {
    id: "3",
    name: "Vina Amanda",
    game: "Genshin Impact",
    item: "Blessing of the Welkin Moon",
    rating: 5,
    comment: "Awalnya sempat ragu, tapi pas dicoba ternyata beneran aman dan instan masuknya. CS WhatsApp juga responsif dan ramah.",
    time: "1 jam yang lalu",
    avatarBg: "bg-indigo-600/30 text-indigo-400",
    initials: "VA"
  },
  {
    id: "4",
    name: "Dedy Kurniawan",
    game: "Valorant",
    item: "1125 Points",
    rating: 5,
    comment: "Proses pembayaran otomatisnya smooth banget. Gak perlu kirim bukti transfer manual lagi, sistem langsung mendeteksi otomatis.",
    time: "2 jam yang lalu",
    avatarBg: "bg-amber-600/30 text-amber-400",
    initials: "DK"
  },
  {
    id: "5",
    name: "Chandra W.",
    game: "PUBG Mobile",
    item: "325 UC",
    rating: 5,
    comment: "Terpercaya 100%! Selalu langganan topup uc di sini buat royal pass tiap season. Gak pernah ada kendala sekalipun.",
    time: "Yesterday",
    avatarBg: "bg-rose-600/30 text-rose-400",
    initials: "CW"
  }
];

export default function Testimonials() {
  return (
    <div className="space-y-6 pt-6" id="testimonials-section">
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-rose-500/10 text-rose-400 rounded-2xl border border-rose-500/20">
          <MessageSquareHeart className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <h3 className="text-md font-extrabold text-white uppercase tracking-wider">
            Testimonial Pelanggan
          </h3>
          <p className="text-slate-400 text-xs">
            Ulasan asli dari pembeli yang baru saja menyelesaikan transaksi otomatis di platform kami.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TESTIMONIALS_DATA.map((t) => (
          <div
            key={t.id}
            className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between space-y-4 hover:border-rose-500/30 hover:bg-slate-900 transition-all duration-300 shadow-md shadow-slate-950/40 relative group"
          >
            {/* Quote Icon overlay in background */}
            <Quote className="absolute right-4 top-4 h-12 w-12 text-slate-800/20 group-hover:text-rose-500/5 transition duration-300 pointer-events-none" />

            {/* Stars & Comment */}
            <div className="space-y-2 relative z-10">
              <div className="flex items-center space-x-1">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed italic">
                "{t.comment}"
              </p>
            </div>

            {/* User Info */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/50 relative z-10">
              <div className="flex items-center space-x-2.5">
                <div className={`h-8 w-8 rounded-full ${t.avatarBg} flex items-center justify-center text-xs font-black shrink-0`}>
                  {t.initials}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center space-x-1">
                    <span>{t.name}</span>
                    <CheckCircle2 className="h-3 w-3 text-blue-400 fill-blue-500/15" aria-label="Verified Buyer" />
                  </h4>
                  <p className="text-[10px] text-slate-500">{t.time}</p>
                </div>
              </div>
              
              {/* Product Badge */}
              <div className="text-right shrink-0">
                <span className="bg-slate-950 border border-slate-800 text-[9px] text-slate-400 font-bold px-2 py-0.5 rounded-lg block max-w-[120px] truncate">
                  {t.game}
                </span>
                <span className="text-[8px] text-slate-500 block mt-0.5 max-w-[120px] truncate">
                  {t.item}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
