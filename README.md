# Game Topup Portal - Production Edition

Website top-up game otomatis terintegrasi dengan **Midtrans Payment Gateway**, **apigames.id Provider**, dan **WhatsApp Bot** untuk notifikasi real-time. Dibangun dengan Next.js 16, TypeScript, dan Tailwind CSS 4.

> **Production-ready**: Tidak ada mode simulasi/sandbox. Semua integrasi (Midtrans, apigames.id, WhatsApp Bot) langsung memanggil API asli. Order akan gagal jika kredensial belum dikonfigurasi.

---

## Daftar Isi

1. [Fitur](#fitur)
2. [Tech Stack](#tech-stack)
3. [Persyaratan](#persyaratan)
4. [Instalasi & Setup](#instalasi--setup)
5. [Konfigurasi API](#konfigurasi-api)
   - [Midtrans](#1-midtrans-payment-gateway)
   - [apigames.id](#2-apigames-game-provider)
   - [WhatsApp Bot](#3-whatsapp-bot-notification)
6. [Webhook Configuration](#webhook-configuration)
7. [Deployment](#deployment)
   - [Vercel](#option-a-vercel-recommended)
   - [VPS / Docker](#option-b-vps--docker)
   - [PM2](#option-c-vps--pm2)
8. [Admin Access](#admin-access)
9. [API Reference](#api-reference)
10. [Troubleshooting](#troubleshooting)

---

## Fitur

- **Katalog 5 Game**: Mobile Legends, Free Fire, PUBG Mobile, Genshin Impact, Valorant (21 produk default)
- **Verifikasi Nickname Real-time** via apigames.id cek-akun API (Mobile Legends)
- **Pembayaran Midtrans Snap**: QRIS, Virtual Account, Bank Transfer, E-Wallet (GoPay, ShopeePay, OVO, DANA)
- **Auto-Topup apigames.id**: Setelah pembayaran lunas, item otomatis dikirim ke akun game pelanggan
- **Notifikasi WhatsApp Bot**: Pesan otomatis untuk order dibuat, pembayaran lunas, topup sukses/gagal
- **Member System**: Registrasi, login, saldo wallet, riwayat transaksi, diskon 5% untuk member
- **Kode Promo/Voucher**: 5 kode default (DISKON10, VOUCHERKITA, HEMAT50, MEMBERBARU, MERDEKA)
- **Admin Panel**: Statistik pendapatan, konfigurasi API, atur harga produk, log WhatsApp, tambah saldo member
- **Maintenance Mode**: Admin dapat mematikan website sementara dengan pesan custom
- **Transaction Tracker**: Pelanggan dapat lacak pesanan via TRX ID atau nomor HP
- **Responsive Design**: Mobile-first, dark theme, animasi confetti saat transaksi sukses

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI Icons | Lucide React |
| Animation | canvas-confetti |
| Database | JSON file (`data/db.json`) — swap to PostgreSQL/MySQL for scale |
| Payment | Midtrans Snap API |
| Provider | apigames.id Transaction API + cek-username API |
| Notification | Fonnte / generic WhatsApp Bot API |

---

## Persyaratan

- **Node.js** 18.17+ atau **Bun** 1.0+
- **npm** / **bun** package manager
- Kredensial API untuk Midtrans, apigames.id, dan WhatsApp Bot
- Domain dengan HTTPS (wajib untuk webhook Midtrans & apigames.id)

---

## Instalasi & Setup

### 1. Clone / Extract project

```bash
# Jika dari zip
unzip game-topup-portal-production.zip
cd game-topup-portal-production

# Jika dari git
git clone <repo-url>
cd game-topup-portal-production
```

### 2. Install dependencies

```bash
# Menggunakan npm
npm install

# atau menggunakan bun (lebih cepat)
bun install
```

### 3. Konfigurasi environment variables

```bash
cp .env.example .env
```

Edit file `.env` dan isi dengan kredensial API asli Anda. Lihat section [Konfigurasi API](#konfigurasi-api) di bawah.

### 4. Jalankan dalam mode development

```bash
npm run dev
# atau
bun run dev
```

Buka `http://localhost:3003` di browser.

### 5. Build untuk production

```bash
npm run build
npm start
```

---

## Konfigurasi API

Semua kredensial dapat diisi via file `.env` **ATAU** via Admin Panel → **Kunci API** setelah login. Perubahan via Admin Panel disimpan ke `data/db.json` dan akan override nilai dari `.env`.

### 1. Midtrans Payment Gateway

1. Daftar di [https://midtrans.com](https://midtrans.com)
2. Buka dashboard → **Settings** → **Access Keys**
3. Salin **Server Key** dan **Client Key**
4. Untuk production, gunakan **Production** keys (bukan Sandbox)
5. Isi di `.env`:
   ```env
   MIDTRANS_SERVER_KEY=Mid-server-xxxxxxxxxxxxxxxx
   MIDTRANS_CLIENT_KEY=Mid-client-xxxxxxxxxxxxxxxx
   MIDTRANS_IS_PRODUCTION=true
   ```

### 2. apigames.id Game Provider

1. Daftar di [https://apigames.id](https://apigames.id)
2. Buka dashboard → lakukan deposit saldo akun apigames.id Anda (minimal Rp 50.000)
3. Buka **Pengaturan → Secret Key** ([member.apigames.id/pengaturan/secret-key](https://member.apigames.id/pengaturan/secret-key))
4. Salin **Merchant ID** dan **Secret Key** Anda
5. Pastikan **kode produk** yang Anda jual sudah aktif di akun apigames.id Anda. Kode produk di aplikasi ini (ML86, FF50, PUBG60, dll.) harus cocok dengan kode di katalog apigames.id. Anda bisa menggunakan prefix custom seperti `AGML80` untuk produk ML80.
6. Isi di `.env`:
   ```env
   APIGAMES_MERCHANT_ID=M220718CYXXXXX3KFF
   APIGAMES_SECRET_KEY=your_secret_key_here
   ```
7. **Penting - Signature berbeda untuk 2 endpoint:**
   - **Cek Akun (verifikasi nickname):** `md5(merchant_id + secret_key)` — langsung digabung tanpa separator
   - **Transaksi top-up:** `md5(merchant_id : secret_key : ref_id)` — menggunakan separator `:`
   - Sistem sudah menangani kedua formula ini secara otomatis di `src/lib/services.ts`.

### 3. WhatsApp Bot Notification

Aplikasi ini kompatibel dengan API WhatsApp Bot yang menerima POST JSON dengan format:
```json
{
  "token": "YOUR_TOKEN",
  "phone": "6281234567890",
  "message": "Pesan teks",
  "sender": "628xxx"
}
```

**Rekomendasi: [Fonnte](https://fonnte.com)** (gratis 5 pesan/hari, berbayar untuk volume tinggi):

1. Daftar di [https://fonnte.com](https://fonnte.com)
2. Login → dapatkan **API Token** di dashboard
3. Tambahkan nomor WhatsApp pengirim ke akun Fonnte (scan QR)
4. Isi di `.env`:
   ```env
   WA_BOT_API_URL=https://api.fonnte.com/send
   WA_BOT_TOKEN=token_fonnte_anda
   WA_BOT_NUMBER=6281234567890
   ```

> **Alternatif API yang kompatibel**: Wapanels, Whacenter, WaBlas — sesuaikan `WA_BOT_API_URL` dan format payload di `src/lib/services.ts` jika berbeda.

---

## Webhook Configuration

Agar sistem otomatis berfungsi penuh, Anda **WAJIB** mengkonfigurasi webhook URL di dashboard Midtrans dan apigames.id.

### Midtrans Webhook

1. Buka [Midtrans Dashboard](https://dashboard.midtrans.com)
2. **Settings** → **Configuration** → **Payment Callback URL**
3. Isi dengan URL production Anda:
   ```
   https://topup.yourdomain.com/api/callback/midtrans
   ```
4. **Settings** → **Configuration** → **Finish URL** (opsional, sudah dihandle via Snap `callbacks.finish`)

### apigames.id Webhook (opsional, untuk update status real-time)

1. Buka dashboard apigames.id → **Webhook**
2. Set URL callback:
   ```
   https://topup.yourdomain.com/api/callback/apigames
   ```
3. Sistem akan menerima update status topup (sukses/gagal) secara real-time.

---

## Deployment

### Option A: Vercel (Recommended)

Cara termudah — Vercel adalah platform resmi Next.js.

1. Push project ke GitHub/GitLab/Bitbucket
2. Buka [https://vercel.com](https://vercel.com) → **New Project** → import repo
3. Di **Environment Variables**, masukkan semua variabel dari `.env.example`
4. **Deploy** — Vercel auto-build dengan `next build`
5. Setelah deploy, dapatkan URL (mis. `https://game-topup-xxx.vercel.app`)
6. Update `APP_BASE_URL` di Vercel env vars dengan URL tersebut
7. Redeploy agar perubahan `APP_BASE_URL` aktif
8. Daftarkan webhook URL Midtrans: `https://your-vercel-app.vercel.app/api/callback/midtrans`

> **Catatan**: Vercel menggunakan filesystem read-only. Database `data/db.json` tidak persisten di Vercel serverless. Untuk production di Vercel, ganti database ke PostgreSQL/MySQL (Prisma sudah tersedia di project) atau gunakan VPS.

### Option B: VPS / Docker

#### Dockerfile (buat di root project):

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data
EXPOSE 3003
CMD ["node", "server.js"]
```

#### Build & run:

```bash
docker build -t game-topup-portal .
docker run -d \
  --name topup-portal \
  -p 3003:3003 \
  --env-file .env \
  -v $(pwd)/data:/app/data \
  --restart unless-stopped \
  game-topup-portal
```

Setup reverse proxy (Nginx/Caddy) dengan SSL (Let's Encrypt) di depan container.

### Option C: VPS / PM2

```bash
# Install PM2
npm install -g pm2

# Build
npm run build

# Jalankan dengan PM2
pm2 start npm --name "topup-portal" -- start
pm2 save
pm2 startup  # ikuti instruksi untuk auto-start on boot
```

Setup Nginx reverse proxy:

```nginx
server {
    listen 80;
    server_name topup.yourdomain.com;

    location / {
        proxy_pass http://localhost:3003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Lalu install SSL:
```bash
sudo certbot --nginx -d topup.yourdomain.com
```

---

## Admin Access

Pada first run, sistem membuat default admin:
- **Username**: `admin`
- **Password**: `admin123`

**UBAH PASSWORD SEGERA** setelah login pertama:
1. Login dengan kredensial default
2. Buka **Admin Settings** (ikon shield di navbar)
3. Untuk mengubah password admin, edit file `data/db.json` — cari field `passwordHash` untuk user admin, generate hash SHA-256 baru:
   ```bash
   echo -n "password_baru_anda" | sha256sum
   ```
   Lalu paste hash hasil ke `data/db.json`.

> **Tip Keamanan**: Untuk production, pertimbangkan migrasi autentikasi ke NextAuth.js dengan JWT + bcrypt hashing (lebih aman dari SHA-256).

---

## API Reference

### Public Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/config` | Konfigurasi publik (maintenance mode, markup) |
| GET | `/api/products` | Daftar semua produk |
| GET | `/api/products/[game]` | Produk per game |
| POST | `/api/promo/validate` | Validasi kode promo |
| POST | `/api/game/verify` | Verifikasi nickname akun game |
| POST | `/api/auth/register` | Registrasi member baru |
| POST | `/api/auth/login` | Login member/admin |
| POST | `/api/orders` | Buat pesanan baru |
| GET | `/api/orders/details/[id]` | Detail pesanan by ID |
| GET | `/api/orders/track?query=` | Cari pesanan by TRX ID / HP |
| GET | `/api/orders/member/[userId]` | Riwayat pesanan member |

### Callback Endpoints (untuk webhook provider)

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/callback/midtrans` | Webhook Midtrans (payment status) |
| POST | `/api/callback/apigames` | Webhook apigames.id (topup status) |

### Admin Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/admin/stats` | Statistik dashboard |
| GET/POST | `/api/admin/config` | Get/update konfigurasi sistem |
| GET | `/api/admin/wa-logs` | Log WhatsApp Bot |
| POST | `/api/admin/topup-balance` | Tambah saldo member |
| POST | `/api/products/update` | Update/hapus produk |

---

## Troubleshooting

### Order gagal dengan "Midtrans Server Key belum dikonfigurasi"
→ Isi `MIDTRANS_SERVER_KEY` di `.env` atau via Admin Panel → Kunci API.

### Verifikasi nickname gagal
→ Pastikan kredensial apigames.id (Merchant ID & Secret Key) sudah benar. Verifikasi nickname hanya berfungsi untuk game yang didukung apigames.id cek-username API: **Mobile Legends** dan **Free Fire**. Untuk game lain (PUBG, Genshin, Valorant), ID akan diterima langsung tanpa verifikasi nickname.

### Pembayaran lunas tapi item tidak masuk
1. Cek log server — cari `[apigames.id]` dan `[Midtrans Callback]`
2. Pastikan webhook Midtrans sudah di-set ke `https://yourdomain.com/api/callback/midtrans`
3. Pastikan saldo apigames.id mencukupi
4. Pastikan kode produk (mis. `ML86`, `FF50`) cocok dengan katalog apigames.id. Anda dapat menambahkan prefix `AG` jika diperlukan (mis. `AGML80` untuk ML80).
5. Untuk Mobile Legends, pastikan format `tujuan` (User ID) dan `server_id` (Zone ID) benar — sistem otomatis mengirim keduanya sebagai field terpisah ke apigames.id.
6. Cek status order via Admin Panel atau Transaction Tracker

### WhatsApp Bot tidak mengirim pesan
1. Pastikan `WA_BOT_API_URL`, `WA_BOT_TOKEN`, `WA_BOT_NUMBER` terisi
2. Cek Admin Panel → Bot WhatsApp untuk log pengiriman (success/failed)
3. Pastikan nomor pengirim sudah terdaftar di Fonnte (scan QR)
4. Pastikan format nomor tujuan valid (08xxx akan otomatis dikonversi ke 628xxx)

### Data hilang setelah redeploy di Vercel
→ Vercel serverless tidak persisten. Untuk production, ganti database JSON ke PostgreSQL/MySQL. Schema Prisma sudah tersedia di `prisma/schema.prisma` — edit lalu jalankan `bun run db:push`.

### Ganti password admin
```bash
# Generate hash SHA-256 untuk password baru
echo -n "password_baru" | sha256sum
# Copy hash (tanpa "  -"), paste ke data/db.json → users[0].passwordHash
```

---

## License

MIT License — bebas digunakan untuk komersial.

## Support

Untuk bantuan integrasi atau custom fitur, hubungi developer Anda.
