"use client";

// Chiptune 8-bit sederhana pakai WebAudio (tanpa file audio)
export function createMusic() {
  let ctx = null;
  let master = null;
  let timer = null;
  let pos = 0;
  let nextTime = 0;
  let muted = false;

  const BPM = 132;
  const STEP = 60 / BPM / 2; // per 1/8 not
  // melodi (2x16 langkah, midi, 0 = rest)
  const MEL = [
    72, 76, 79, 84, 83, 79, 76, 79, 81, 77, 72, 77, 79, 76, 72, 76,
    77, 81, 84, 81, 79, 83, 86, 83, 84, 79, 76, 79, 72, 0, 72, 0,
  ];
  const BASS = [
    48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 53, 0, 60, 0,
    53, 0, 57, 0, 55, 0, 59, 0, 48, 0, 55, 0, 48, 55, 48, 0,
  ];

  const freq = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.13;
    master.connect(ctx.destination);
  }

  function blip(midi, when, dur, type, vol) {
    const o = ctx.createOscillator();
    const gn = ctx.createGain();
    o.type = type;
    o.frequency.value = freq(midi);
    gn.gain.setValueAtTime(0, when);
    gn.gain.linearRampToValueAtTime(vol, when + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.001, when + dur);
    o.connect(gn);
    gn.connect(master);
    o.start(when);
    o.stop(when + dur + 0.05);
  }

  function scheduler() {
    if (!ctx || ctx.state === "closed") return;
    while (nextTime < ctx.currentTime + 0.28) {
      const m = MEL[pos];
      const b = BASS[pos];
      if (m) blip(m, nextTime, STEP * 0.9, "square", 0.16);
      if (b) blip(b, nextTime, STEP * 1.6, "triangle", 0.22);
      // hi-hat tiap genap
      if (pos % 2 === 0) {
        const o = ctx.createOscillator();
        const gn = ctx.createGain();
        o.type = "square";
        o.frequency.value = 6000;
        gn.gain.setValueAtTime(0.03, nextTime);
        gn.gain.exponentialRampToValueAtTime(0.001, nextTime + 0.03);
        o.connect(gn);
        gn.connect(master);
        o.start(nextTime);
        o.stop(nextTime + 0.04);
      }
      pos = (pos + 1) % MEL.length;
      nextTime += STEP;
    }
  }

  return {
    start() {
      ensure();
      if (ctx.state === "suspended") ctx.resume();
      pos = 0;
      nextTime = ctx.currentTime + 0.12;
      if (!timer) timer = setInterval(scheduler, 90);
    },
    setMuted(m) {
      muted = m;
      if (master && ctx && ctx.state !== "closed") master.gain.value = m ? 0 : 0.13;
    },
    dispose() {
      if (timer) clearInterval(timer);
      timer = null;
      if (ctx) ctx.close();
      ctx = null;
    },
  };
}
