// ============================================================
// KONEKSI DATABASE TURSO (libSQL)
// ============================================================
// 1. Buat database di https://app.turso.tech (atau CLI: `turso db create`)
// 2. Salin TURSO_DATABASE_URL (libsql://nama-db-username.turso.io)
//    dan TURSO_AUTH_TOKEN (dashboard -> database -> Token,
//    atau CLI: `turso db tokens create`)
// 3. Isi keduanya di .env.local untuk dev lokal, dan di
//    Settings -> Environment Variables Cloudflare Pages untuk produksi.
//
// Catatan: memakai build "@libsql/client/web" (pure HTTP) supaya bisa
// jalan di runtime edge Cloudflare Pages maupun Node lokal.

import { createClient } from "@libsql/client/web";

let client = null;
let clientUrl = null;

export function getDb() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) return null; // tanpa Turso -> API fallback ke memori (dev/preview)
  if (!client || clientUrl !== url) {
    client = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    });
    clientUrl = url;
  }
  return client;
}

// Tabel RSVP dibuat otomatis saat request pertama, jadi tidak perlu migrasi manual.
export const RSVP_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS rsvp (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    ts        TEXT    NOT NULL,
    nama      TEXT    NOT NULL,
    kehadiran TEXT    NOT NULL DEFAULT 'hadir',
    jumlah    INTEGER NOT NULL DEFAULT 1,
    ucapan    TEXT    NOT NULL DEFAULT ''
  );
`;
