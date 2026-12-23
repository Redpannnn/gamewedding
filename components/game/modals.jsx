"use client";

import { useState, useEffect, useRef } from "react";
import PixelWindow, { HeadIcon } from "./PixelWindow";
import {
  COUPLE,
  EVENTS,
  DOA,
  STORY,
  GIFT,
  CLOSING_TEXT,
} from "@/lib/content";

// ==================== 1. DOA (QS Ar-Rum 21) ====================
function DoaModal({ onClose }) {
  return (
    <PixelWindow title="Doa untuk Mempelai" icon="book" onClose={onClose}>
      <span className="section-label">Doa & Ayat Suci</span>
      <p className="arabic-text">{DOA.arab}</p>
      <p className="translate-text">&ldquo;{DOA.terjemah}&rdquo;</p>
      <span className="source-badge">{DOA.sumber}</span>
    </PixelWindow>
  );
}

// ==================== 2. MEMPELAI ====================
function CoupleModal({ onClose }) {
  return (
    <PixelWindow title="Detail Mempelai" icon="heart" onClose={onClose}>
      <div className="couple-grid">
        <CoupleCard data={COUPLE.pria} role="Mempelai Pria" />
        <div className="couple-amp">&amp;</div>
        <CoupleCard data={COUPLE.wanita} role="Mempelai Wanita" />
      </div>
    </PixelWindow>
  );
}

function CoupleCard({ data, role }) {
  return (
    <div className="couple-card">
      <div className="section-label" style={{ margin: "0 0 4px" }}>
        {role}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="couple-photo" src={data.foto} alt={data.panggilan} />
      <div className="couple-nick">&ldquo;{data.panggilan}&rdquo;</div>
      <div className="couple-full">{data.lengkap}</div>
      <div className="couple-parents">
        {data.urutan} dari
        <br />
        {data.ayah} &amp; {data.ibu}
      </div>
    </div>
  );
}

// ==================== 3. ACARA ====================
function EventModal({ onClose }) {
  return (
    <PixelWindow title="Detail Acara" icon="calendar" onClose={onClose}>
      {EVENTS.map((ev) => (
        <div className="event-card" key={ev.id}>
          <div className="event-name">{ev.nama}</div>
          <div className="event-row">
            <HeadIcon kind="calendar" />
            <span>
              {ev.hari}, {ev.tanggal}
            </span>
          </div>
          <div className="event-row">
            <HeadIcon kind="clock" />
            <span>{ev.waktu}</span>
          </div>
          <div className="event-row">
            <HeadIcon kind="pin" />
            <span>
              {ev.tempat}
              <br />
              <span style={{ color: "#b9c3f5", fontSize: 17 }}>{ev.alamat}</span>
            </span>
          </div>
          <a
            className="event-maps"
            href={ev.maps}
            target="_blank"
            rel="noreferrer"
          >
            BUKA GOOGLE MAPS
          </a>
        </div>
      ))}
    </PixelWindow>
  );
}

// ==================== 4. GALERI ====================
function GalleryModal({ onClose }) {
  const photos = [
    "/images/gallery-1.png",
    "/images/gallery-2.png",
    "/images/gallery-3.png",
    "/images/gallery-4.png",
  ];
  return (
    <PixelWindow title="Our Gallery" icon="camera" onClose={onClose}>
      <span className="section-label">Momen Bahagia Kami</span>
      <div className="gallery-grid">
        {photos.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            className="gallery-item"
            src={src}
            alt={`Galeri ${i + 1}`}
            loading="lazy"
          />
        ))}
      </div>
    </PixelWindow>
  );
}

// ==================== 5. CERITA KAMI ====================
function StoryModal({ onClose }) {
  return (
    <PixelWindow title="Our Story" icon="book" onClose={onClose}>
      <span className="section-label">Perjalanan Kami</span>
      <div className="timeline">
        {STORY.map((s) => (
          <div className="timeline-item" key={s.tahun}>
            <div className="timeline-year">{s.tahun}</div>
            <div className="timeline-title">{s.judul}</div>
            <div className="timeline-text">{s.teks}</div>
          </div>
        ))}
      </div>
    </PixelWindow>
  );
}

// ==================== 6. RSVP ====================
function RsvpModal({ onClose }) {
  const [nama, setNama] = useState("");
  const [kehadiran, setKehadiran] = useState("hadir");
  const [jumlah, setJumlah] = useState(1);
  const [ucapan, setUcapan] = useState("");
  const [status, setStatus] = useState("form"); // form | loading | done
  const [wishes, setWishes] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch("/api/rsvp")
      .then((r) => r.json())
      .then((d) => {
        setWishes((d.items || []).slice(-6).reverse());
        if (d.stats) setStats(d.stats);
      })
      .catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!nama.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, kehadiran, jumlah, ucapan }),
      });
      const d = await res.json();
      setWishes((d.items || []).slice(-6).reverse());
      if (d.stats) setStats(d.stats);
    } catch (err) {
      /* tetap tampilkan sukses agar tidak menggantung */
    }
    setStatus("done");
  }

  return (
    <PixelWindow title="RSVP - Konfirmasi Kehadiran" icon="envelope" onClose={onClose}>
      {status === "done" ? (
        <div className="success-panel">
          <div className="success-title">TERIMA KASIH!</div>
          <p style={{ fontSize: 20 }}>
            {kehadiran === "hadir"
              ? `Konfirmasimu tercatat. Sampai jumpa di hari bahagia, ${nama}!`
              : `Terima kasih atas kabarnya, ${nama}. Kami doakan kamu selalu sehat.`}
          </p>
          <div style={{ margin: "14px 0" }}>
            <HeadIcon kind="heart" />
          </div>
          <button className="pixel-btn" onClick={onClose}>
            KELILINGI VENUE LAGI
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <span className="section-label">Silakan isi konfirmasimu</span>
          <label className="field-label">NAMA</label>
          <input
            className="field-input"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama kamu"
            required
          />
          <label className="field-label">KEHADIRAN</label>
          <div className="radio-row">
            <div
              className={`radio-chip ${kehadiran === "hadir" ? "on" : ""}`}
              onClick={() => setKehadiran("hadir")}
            >
              HADIR
            </div>
            <div
              className={`radio-chip ${kehadiran === "tidak" ? "on" : ""}`}
              onClick={() => setKehadiran("tidak")}
            >
              BERHALANGAN
            </div>
          </div>
          {kehadiran === "hadir" && (
            <>
              <label className="field-label">JUMLAH TAMU</label>
              <select
                className="field-select"
                value={jumlah}
                onChange={(e) => setJumlah(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} orang
                  </option>
                ))}
              </select>
            </>
          )}
          <label className="field-label">UCAPAN & DOA</label>
          <textarea
            className="field-textarea"
            value={ucapan}
            onChange={(e) => setUcapan(e.target.value)}
            placeholder="Tulis ucapan dan doa terbaikmu untuk mempelai..."
          />
          <button
            className="pixel-btn gold submit-btn"
            disabled={status === "loading"}
          >
            {status === "loading" ? "MENGIRIM..." : "KIRIM KONFIRMASI"}
          </button>
          {stats && (
            <div className="wish-item" style={{ textAlign: "center" }}>
              <div className="wish-name">
                {stats.tamu} tamu hadir - {stats.berhalangan} berhalangan
              </div>
            </div>
          )}
          {wishes.length > 0 && (
            <>
              <span className="section-label">Ucapan terbaru</span>
              {wishes.map((w) => (
                <div className="wish-item" key={w.id}>
                  <div className="wish-name">{w.nama}</div>
                  <div className="wish-text">{w.ucapan || (w.kehadiran === "hadir" ? "Konfirmasi hadir" : "Konfirmasi berhalangan")}</div>
                </div>
              ))}
            </>
          )}
        </form>
      )}
    </PixelWindow>
  );
}

// ==================== 7. GIFT ====================
function GiftModal({ onClose }) {
  const [copied, setCopied] = useState("");
  async function copy(text, key) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(key);
    setTimeout(() => setCopied(""), 1800);
  }
  return (
    <PixelWindow title="Wedding Gift" icon="gift" onClose={onClose}>
      <span className="section-label">Kirim Hadiah Online</span>
      {GIFT.rekening.map((r) => (
        <div className="gift-card" key={r.bank}>
          <div className="gift-bank">{r.bank.toUpperCase()}</div>
          <div className="gift-number">{r.nomor}</div>
          <div className="gift-name">a.n. {r.atas}</div>
          <button
            className="pixel-btn copy-btn"
            onClick={() => copy(r.nomor, r.bank)}
          >
            {copied === r.bank ? "TERSALIN!" : "SALIN NOMOR"}
          </button>
        </div>
      ))}
      <span className="section-label">Kirim Kado Fisik</span>
      <div className="gift-card">
        <div className="event-row">
          <HeadIcon kind="pin" />
          <span style={{ fontSize: 19 }}>{GIFT.alamatKado}</span>
        </div>
        <button
          className="pixel-btn copy-btn"
          onClick={() => copy(GIFT.alamatKado, "alamat")}
        >
          {copied === "alamat" ? "TERSALIN!" : "SALIN ALAMAT"}
        </button>
      </div>
      <p style={{ fontSize: 18, color: "#b9c3f5" }}>
        Kehadiran dan doa restu kamu sudah merupakan hadiah terbaik untuk kami.
      </p>
    </PixelWindow>
  );
}

// ==================== 8. CLOSING (NPC mempelai wanita) ====================
function ClosingModal({ onClose }) {
  const full = CLOSING_TEXT;
  const [shown, setShown] = useState(0);
  const doneRef = useRef(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const iv = setInterval(() => {
      setShown((s) => {
        if (s >= full.length) {
          clearInterval(iv);
          setDone(true);
          return s;
        }
        return s + 1;
      });
    }, 28);
    return () => clearInterval(iv);
  }, [full]);

  function skip() {
    if (!doneRef.current && shown < full.length) {
      setShown(full.length);
      doneRef.current = true;
      setDone(true);
    } else {
      onClose();
    }
  }

  return (
    <PixelWindow title="Penutup" icon="ring" onClose={onClose}>
      <div className="closing-dialog" onClick={skip}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="closing-avatar"
          src={COUPLE.wanita.foto}
          alt={COUPLE.wanita.panggilan}
        />
        <div className="closing-bubble">
          {full.slice(0, shown)}
          {!done && <span className="closing-continue">KLIK UNTUK SKIP</span>}
          {done && (
            <>
              <div className="closing-names">
                {COUPLE.pria.panggilan} &amp; {COUPLE.wanita.panggilan}
              </div>
              <div className="closing-continue">KLIK DI LUAR / X UNTUK TUTUP</div>
            </>
          )}
        </div>
      </div>
      <div className="closing-names" style={{ fontSize: 11 }}>
        #RizkyPutriWedding
      </div>
    </PixelWindow>
  );
}

// ==================== REGISTRY ====================
const MODALS = {
  doa: { title: "Doa untuk Mempelai", Comp: DoaModal },
  couple: { title: "Detail Mempelai", Comp: CoupleModal },
  event: { title: "Detail Acara", Comp: EventModal },
  gallery: { title: "Our Gallery", Comp: GalleryModal },
  story: { title: "Our Story", Comp: StoryModal },
  rsvp: { title: "RSVP", Comp: RsvpModal },
  gift: { title: "Wedding Gift", Comp: GiftModal },
  closing: { title: "Penutup", Comp: ClosingModal },
};

export { MODALS };
