"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import World from "./World";
import Joystick from "./Joystick";
import { MODALS } from "./modals";
import { COUPLE, EVENTS } from "@/lib/content";
import { createMusic } from "@/lib/music";

export default function GameClient() {
  const [started, setStarted] = useState(false);
  const [activeTable, setActiveTable] = useState(null);
  const [nearId, setNearId] = useState(null);
  const [toast, setToast] = useState(null);
  const [muted, setMuted] = useState(false);
  const toastTimer = useRef(null);
  const pausedRef = useRef(false);
  const joystickRef = useRef({ x: 0, y: 0 });
  const worldRef = useRef(null);
  const musicRef = useRef(null);

  pausedRef.current = activeTable !== null;

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const handleStart = useCallback(() => {
    setStarted(true);
    try {
      musicRef.current = createMusic();
      musicRef.current.setMuted(muted);
      musicRef.current.start();
    } catch (e) {
      /* audio mungkin diblokir browser */
    }
    setTimeout(() => {
      showToast("Gerakin analog / WASD buat jalan, terus klik mejanya!");
    }, 350);
  }, [muted, showToast]);

  useEffect(() => {
    if (musicRef.current) musicRef.current.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    return () => {
      if (musicRef.current) musicRef.current.dispose();
    };
  }, []);

  const closeModal = useCallback(() => setActiveTable(null), []);

  const ActiveModal = activeTable ? MODALS[activeTable] : null;

  return (
    <div className="game-root">
      <World
        ref={worldRef}
        started={started}
        pausedRef={pausedRef}
        joystickRef={joystickRef}
        onOpenTable={setActiveTable}
        onNearChange={setNearId}
        onToast={showToast}
        onEscape={closeModal}
      />

      {started && (
        <>
          {/* HUD kiri atas */}
          <div className="hud-top-left">
            <div className="hud-chip">
              THE WEDDING QUEST
              <div className="sub">
                {COUPLE.pria.panggilan} &amp; {COUPLE.wanita.panggilan} -{" "}
                {EVENTS[0].tanggal}
              </div>
            </div>
            {nearId && !activeTable && (
              <div className="hud-chip" style={{ borderColor: "#ffcc4d" }}>
                <span style={{ color: "#fff" }}>MEJA SIAP DIKLIK</span>
              </div>
            )}
          </div>

          {/* tombol suara */}
          <div className="hud-top-right">
            <button
              className="pixel-btn"
              onClick={() => setMuted((m) => !m)}
              aria-label="Suara"
            >
              {muted ? "SOUND OFF" : "SOUND ON"}
            </button>
          </div>

          {/* joystick analog */}
          <Joystick joystickRef={joystickRef} />

          {/* tombol aksi */}
          <button
            className="action-btn"
            disabled={!nearId || !!activeTable}
            onClick={() => worldRef.current?.openNearest()}
            aria-label="Buka meja terdekat"
          >
            LIHAT
          </button>

          <div className="hint-desktop">
            GERAK: WASD / ARROW / ANALOG - INTERAKSI: KLIK MEJA ATAU TOMBOL
            LIHAT
          </div>

          {toast && <div className="toast">{toast}</div>}
        </>
      )}

      {/* modal event */}
      {ActiveModal && <ActiveModal.Comp onClose={closeModal} />}

      {/* layar judul */}
      {!started && (
        <div className="title-screen" onClick={handleStart}>
          <div className="title-frame">
            <div className="title-sub">GAME UNDANGAN PERNIKAHAN</div>
            <div className="title-logo">
              THE WEDDING
              <br />
              QUEST
            </div>
            <div className="title-names">
              {COUPLE.pria.panggilan}{" "}
              <span className="amp">&amp;</span> {COUPLE.wanita.panggilan}
            </div>
            <div className="title-date">{EVENTS[0].hari}, {EVENTS[0].tanggal}</div>
            <div className="title-press">- TEKAN UNTUK MULAI -</div>
            <div className="title-credit">
              jelajahi venue, dekati setiap meja, buka semua event
            </div>
          </div>
          {[...Array(8)].map((_, i) => (
            <span
              key={i}
              className="float-heart"
              style={{
                left: `${6 + i * 12}%`,
                animationDuration: `${7 + (i % 4) * 3}s`,
                animationDelay: `${i * 1.3}s`,
              }}
            >
              <span className="pixel-heart" />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
