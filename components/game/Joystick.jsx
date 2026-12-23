"use client";

import { useEffect, useRef } from "react";

// Analog joystick ala konsol: basis muncul di titik sentuh, knob mengikuti jari
export default function Joystick({ joystickRef }) {
  const zoneRef = useRef(null);
  const baseRef = useRef(null);
  const knobRef = useRef(null);
  const st = useRef({ pid: null, cx: 0, cy: 0 });

  useEffect(() => {
    const zone = zoneRef.current;
    const base = baseRef.current;
    const knob = knobRef.current;
    const R = 40;

    function place(cx, cy) {
      base.style.left = cx - 55 + "px";
      base.style.top = cy - 55 + "px";
    }
    function setKnob(dx, dy) {
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    function onDown(e) {
      if (st.current.pid !== null) return;
      st.current.pid = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      const rect = zone.getBoundingClientRect();
      st.current.cx = e.clientX - rect.left;
      st.current.cy = e.clientY - rect.top;
      place(st.current.cx, st.current.cy);
      setKnob(0, 0);
      base.style.opacity = "1";
    }
    function onMove(e) {
      if (e.pointerId !== st.current.pid) return;
      const rect = zone.getBoundingClientRect();
      let dx = e.clientX - rect.left - st.current.cx;
      let dy = e.clientY - rect.top - st.current.cy;
      const d = Math.hypot(dx, dy);
      if (d > R) {
        dx = (dx / d) * R;
        dy = (dy / d) * R;
      }
      setKnob(dx, dy);
      joystickRef.current = {
        x: dx / R,
        y: dy / R,
      };
    }
    function onUp(e) {
      if (e.pointerId !== st.current.pid) return;
      st.current.pid = null;
      joystickRef.current = { x: 0, y: 0 };
      setKnob(0, 0);
      base.style.opacity = "0.55";
      // kembali ke posisi istirahat
      base.style.left = "22px";
      base.style.top = "calc(100% - 132px)";
    }

    base.style.opacity = "0.55";
    zone.addEventListener("pointerdown", onDown);
    zone.addEventListener("pointermove", onMove);
    zone.addEventListener("pointerup", onUp);
    zone.addEventListener("pointercancel", onUp);
    return () => {
      zone.removeEventListener("pointerdown", onDown);
      zone.removeEventListener("pointermove", onMove);
      zone.removeEventListener("pointerup", onUp);
      zone.removeEventListener("pointercancel", onUp);
    };
  }, [joystickRef]);

  return (
    <div className="joystick-zone" ref={zoneRef}>
      <div
        className="joystick-base"
        ref={baseRef}
        style={{ left: 22, top: "calc(100% - 132px)" }}
      >
        <div
          className="joystick-knob"
          ref={knobRef}
          style={{
            left: "50%",
            top: "50%",
            marginLeft: -26,
            marginTop: -26,
          }}
        />
      </div>
    </div>
  );
}
