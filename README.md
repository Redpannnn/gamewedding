# Game Wedding — Undangan Pernikahan Bergaya Game

Website undangan pernikahan bertema game: jelajahi venue dengan karakter 2D +
analog stick, dekati meja, dan buka event-nya (Doa, Mempelai, Acara, Galeri,
Cerita, RSVP, Hadiah, Penutup).

## Menjalankan lokal

```bash
npm install
npm run dev        # http://localhost:3000
```

Tanpa kredensial Turso, RSVP tetap berfungsi tapi datanya hanya tersimpan di
memori. Untuk database sungguhan, salin `.env.example` menjadi `.env.local`
lalu isi `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN`.

## Deploy ke Cloudflare Pages + Turso

Panduan lengkap langkah demi langkah ada di **[CARA-DEPLOY.md](./CARA-DEPLOY.md)**.

Ringkas:

```bash
npm install
npm run deploy:cf        # build + upload ke Cloudflare Pages (butuh wrangler login)
```

atau connect repo GitHub ke Cloudflare Pages dengan build command
`npx @cloudflare/next-on-pages@1` dan output `.vercel/output/static`.

## Isi undangan

Semua teks/data (nama, orang tua, tanggal, lokasi, ayat, cerita, rekening,
posisi meja) diubah lewat satu file: `lib/content.js`.
