// ============================================================
// API RSVP — data tersimpan di Turso (libSQL).
// Runtime edge, kompatibel dengan Cloudflare Pages (next-on-pages).
//
// Kalau TURSO_DATABASE_URL belum diisi (mis. preview lokal tanpa
// kredensial), data disimpan sementara di memori agar form RSVP
// tetap berfungsi — tapi data hilang saat server restart.
// ============================================================

import { NextResponse } from "next/server";
import { getDb, RSVP_TABLE_SQL } from "@/lib/db";

export const runtime = "edge";

// ---- penyimpanan cadangan di memori (dev/preview tanpa Turso) ----
const memory = { items: [] };

// ---- penanda tabel sudah dibuat di isolate ini ----
let tableVerified = false;

async function ensureTable(db) {
  if (!db || tableVerified) return;
  await db.execute(RSVP_TABLE_SQL);
  tableVerified = true;
}

function calcStats(items) {
  let hadir = 0;
  let tamu = 0;
  let berhalangan = 0;
  for (const it of items) {
    if (it.kehadiran === "hadir") {
      hadir++;
      tamu += it.jumlah;
    } else {
      berhalangan++;
    }
  }
  return { total: items.length, hadir, tamu, berhalangan };
}

function cleanItem(r) {
  return {
    id: Number(r.id),
    ts: String(r.ts || ""),
    nama: String(r.nama || ""),
    kehadiran: r.kehadiran === "tidak" ? "tidak" : "hadir",
    jumlah: Number(r.jumlah) || 0,
    ucapan: String(r.ucapan || ""),
  };
}

async function readStats(db) {
  const res = await db.execute(`
    SELECT COUNT(*) AS total,
           SUM(CASE WHEN kehadiran = 'hadir' THEN 1 ELSE 0 END) AS hadir,
           COALESCE(SUM(CASE WHEN kehadiran = 'hadir' THEN jumlah ELSE 0 END), 0) AS tamu,
           SUM(CASE WHEN kehadiran = 'tidak' THEN 1 ELSE 0 END) AS berhalangan
    FROM rsvp
  `);
  const r = res.rows[0] || {};
  return {
    total: Number(r.total) || 0,
    hadir: Number(r.hadir) || 0,
    tamu: Number(r.tamu) || 0,
    berhalangan: Number(r.berhalangan) || 0,
  };
}

// 100 konfirmasi terbaru, diurutkan lama -> baru (kontrak lama API)
async function listItems(db) {
  if (!db) {
    return {
      storage: "memori",
      stats: calcStats(memory.items),
      items: memory.items.slice(-100),
    };
  }
  await ensureTable(db);
  const res = await db.execute(
    "SELECT id, ts, nama, kehadiran, jumlah, ucapan FROM rsvp ORDER BY id DESC LIMIT 100"
  );
  const items = res.rows.map(cleanItem).reverse();
  return { storage: "turso", stats: await readStats(db), items };
}

export async function GET() {
  try {
    const db = getDb();
    const data = await listItems(db);
    return NextResponse.json({ ok: true, ...data });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        error: "Gagal membaca database RSVP. Cek TURSO_DATABASE_URL & TURSO_AUTH_TOKEN.",
        detail: String((e && e.message) || e),
      },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const nama = String(body.nama || "").trim().slice(0, 60);
    if (!nama) {
      return NextResponse.json(
        { ok: false, error: "Nama wajib diisi" },
        { status: 400 }
      );
    }
    const kehadiran = body.kehadiran === "tidak" ? "tidak" : "hadir";
    const jumlah =
      kehadiran === "hadir"
        ? Math.max(1, Math.min(5, Number(body.jumlah) || 1))
        : 0;
    const ucapan = String(body.ucapan || "").trim().slice(0, 300);
    const ts = new Date().toISOString();

    const db = getDb();
    if (db) {
      await ensureTable(db);
      await db.execute({
        sql: "INSERT INTO rsvp (ts, nama, kehadiran, jumlah, ucapan) VALUES (?, ?, ?, ?, ?)",
        args: [ts, nama, kehadiran, jumlah, ucapan],
      });
    } else {
      memory.items.push({ id: Date.now(), ts, nama, kehadiran, jumlah, ucapan });
      if (memory.items.length > 500) memory.items = memory.items.slice(-500);
    }
    const data = await listItems(db);
    return NextResponse.json({ ok: true, ...data });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        error: "Gagal menyimpan ke database. Cek kredensial Turso.",
        detail: String((e && e.message) || e),
      },
      { status: 500 }
    );
  }
}
