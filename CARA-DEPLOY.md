# CARA DEPLOY — Game Wedding ke Cloudflare Pages + Database Turso

Website ini adalah game undangan pernikahan (Next.js). RSVP tamu disimpan di
database **Turso (libSQL)**, dan deploy ke **Cloudflare Pages** memakai
`@cloudflare/next-on-pages`.

---

## Ringkasan cara kerja

| Bagian | Keterangan |
| --- | --- |
| `/api/rsvp` | Route API runtime **edge**. Kalau kredensial Turso terisi → simpan ke Turso. Kalau kosong → fallback simpan di memori (hanya untuk dev, data hilang saat restart) |
| Tabel `rsvp` | Dibuat **otomatis** saat request pertama. Tidak perlu migrasi manual |
| `wrangler.toml` | Konfigurasi Cloudflare Pages (nama project, compatibility flags) |
| `npm run build:cf` | Build versi Cloudflare → hasil di `.vercel/output/static` |
| `npm run preview:cf` | Tes versi Cloudflare secara lokal (emulasi workerd) |
| `npm run deploy:cf` | Build + upload langsung ke Cloudflare dari terminal |

---

## LANGKAH 1 — Buat database Turso (gratis)

### Cara A: lewat web (paling gampang)

1. Buka <https://app.turso.tech> → login (bisa pakai GitHub).
2. Klik **Create Database** → nama misalnya `game-wedding` → pilih region terdekat (misal `sin` Singapore) → Create.
3. Setelah dibuat, buka database-nya dan salin:
   - **URL** → bentuknya `libsql://game-wedding-username.turso.io`
   - Lalu klik **Generate Token** (tab *Tokens*) → salin tokennya.

### Cara B: lewat CLI

```bash
# install CLI: curl -sSfL https://get.tur.so | bash  (atau brew install tursodatabase/turso/turso)
turso login
turso db create game-wedding
turso db show game-wedding --url          # -> TURSO_DATABASE_URL
turso db tokens create game-wedding       # -> TURSO_AUTH_TOKEN
```

## LANGKAH 2 — Deploy ke Cloudflare Pages

Pilih salah satu cara di bawah.

### Cara 1: lewat GitHub (disarankan, auto-deploy tiap push)

1. Push folder project ini ke repository GitHub (folder `game-wedding` menjadi
   root repo, atau taruh di subfolder dan sesuaikan *Root directory*).
2. Buka <https://dash.cloudflare.com> → **Workers & Pages** → **Create** →
   **Pages** → **Connect to Git** → pilih repo-nya.
3. Isi pengaturan build:
   - **Framework preset**: `Next.js`
   - **Build command**: `npx @cloudflare/next-on-pages@1`
   - **Build output directory**: `.vercel/output/static`
   - Kalau project ada di subfolder, isi **Root directory** dengan nama folder-nya.
4. **Jangan deploy dulu** — buka tab **Settings → Environment variables**, tambahkan
   untuk *Production* dan *Preview*:

   | Variable name | Value |
   | --- | --- |
   | `TURSO_DATABASE_URL` | `libsql://game-wedding-username.turso.io` |
   | `TURSO_AUTH_TOKEN` | token dari Langkah 1 |

5. Klik **Save and Deploy**. Tunggu build selesai → website live di
   `https://<nama-project>.pages.dev`.

Setiap kali repo di-push ulang, Cloudflare otomatis build & deploy versi baru.

### Cara 2: langsung dari terminal tanpa GitHub

```bash
npm install
npm run login:cf        # cuma sekali: buka browser untuk login wrangler
                        # (atau: npx wrangler login)
npm run deploy:cf       # build + upload ke Cloudflare Pages
```

Saat pertama kali, wrangler menanyakan nama project — isi `game-wedding`.
Jangan lupa tetap set kedua environment variable `TURSO_*` di dashboard
(**Workers & Pages → game-wedding → Settings → Environment variables**),
lalu redeploy sekali lagi supaya variabelnya terbaca.

## LANGKAH 3 — Tes RSVP

1. Buka website yang sudah live, tekan mulai, jalan ke meja **RSVP**.
2. Isi nama → pilih HADIR → tulis ucapan → **KIRIM KONFIRMASI**.
3. Nama dan ucapan muncul di daftar "Ucapan terbaru" + statistik tamu.
4. Data bisa dilihat langsung di database:
   - Web: <https://app.turso.tech> → database → **Console** → `SELECT * FROM rsvp;`
   - CLI: `turso db shell game-wedding "SELECT * FROM rsvp;"`

---

## Dev lokal

```bash
npm install

# pakai Turso sungguhan di lokal:
cp .env.example .env.local     # lalu isi TURSO_DATABASE_URL & TURSO_AUTH_TOKEN
npm run dev                    # http://localhost:3000

# tanpa Turso: form RSVP tetap jalan, datanya cuma di memori
```

Tes versi Cloudflare secara lokal (emulasi workerd, sama seperti di produksi):

```bash
cp .dev.vars.example .dev.vars  # isi kredensial Turso (opsional)
npm run preview:cf              # http://localhost:8788
```

## Ganti isi undangan

Semua data undangan (nama mempelai, orang tua, tanggal & lokasi acara, ayat,
cerita, rekening hadiah, teks penutup, posisi meja) ada di **satu file**:
`lib/content.js`. Foto-foto ada di `public/images/`.

## Struktur penting

```
app/
  api/rsvp/route.js      <- API RSVP (edge runtime, Turso)
  page.js / layout.js
components/game/         <- World (canvas game), Joystick, Modal, dsb.
lib/
  content.js             <- SEMUA isi undangan & layout peta
  db.js                  <- koneksi Turso
wrangler.toml            <- konfigurasi Cloudflare Pages
.env.example             <- contoh env untuk dev lokal
.dev.vars.example        <- contoh env untuk preview wrangler
```

## Catatan & masalah umum

- **RSVP error "Gagal menyimpan"** → kemungkinan `TURSO_AUTH_TOKEN` salah/kosong,
  atau URL bukan format `libsql://...`. Cek environment variables, lalu redeploy.
- **Build gagal di Cloudflare** → pastikan Build command persis
  `npx @cloudflare/next-on-pages@1` dan output `.vercel/output/static`.
- **Token Turso habis masa berlaku** → generate token baru, update env, redeploy.
- Turso free tier: 500 database, 1 miliar row-read/bulan — jauh di atas kebutuhan undangan.
