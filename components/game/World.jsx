"use client";

import { useEffect, useImperativeHandle, forwardRef, useRef } from "react";
import { WORLD, TABLES, STAGE, ENTRANCE } from "@/lib/content";

const REACH = 82; // jarak dekat meja
const PLAYER_R = 6;
const SPEED = 105;

// ---------------- util gambar ----------------
function px(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function ell(ctx, x, y, rx, ry, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
function ring(ctx, x, y, r, c, lw) {
  ctx.strokeStyle = c;
  ctx.lineWidth = lw || 1.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function heartAt(ctx, x, y, c) {
  // hati pixel 8 lebar, (x,y) = pojok kiri atas
  px(ctx, x + 1, y, 2, 2, c);
  px(ctx, x + 5, y, 2, 2, c);
  px(ctx, x, y + 1, 8, 3, c);
  px(ctx, x + 1, y + 4, 6, 2, c);
  px(ctx, x + 2, y + 6, 4, 1, c);
  px(ctx, x + 3, y + 7, 2, 1, c);
}

// ---------------- ikon di atas meja ----------------
function drawTableIcon(ctx, icon, cx, cy) {
  const ix = cx - 5;
  const iy = cy - 5;
  switch (icon) {
    case "book":
    case "book2": {
      const cover = icon === "book" ? "#7a4a22" : "#2e6b33";
      px(ctx, ix, iy + 2, 10, 6, cover);
      px(ctx, ix + 1, iy + 1, 4, 5, "#ffffff");
      px(ctx, ix + 5, iy + 1, 4, 5, icon === "book" ? "#ffffff" : "#fff8e1");
      px(ctx, ix + 4, iy + 1, 2, 5, cover === "#7a4a22" ? "#e8e0d0" : "#e6dfc8");
      if (icon === "book") px(ctx, ix + 7, iy + 0, 1, 3, "#d14d8b");
      else px(ctx, ix + 6, iy + 2, 2, 2, "#ff7eb6");
      break;
    }
    case "heart":
      heartAt(ctx, ix + 1, iy + 1, "#ff7eb6");
      break;
    case "calendar":
      px(ctx, ix, iy, 10, 10, "#ffffff");
      px(ctx, ix, iy, 10, 3, "#d14d8b");
      px(ctx, ix + 1, iy - 1, 2, 3, "#c98a1b");
      px(ctx, ix + 7, iy - 1, 2, 3, "#c98a1b");
      px(ctx, ix + 1, iy + 5, 2, 2, "#3c4aa0");
      px(ctx, ix + 4, iy + 5, 2, 2, "#3c4aa0");
      px(ctx, ix + 7, iy + 5, 2, 2, "#3c4aa0");
      px(ctx, ix + 1, iy + 8, 2, 1, "#b9c3f5");
      px(ctx, ix + 4, iy + 8, 2, 1, "#b9c3f5");
      break;
    case "camera":
      px(ctx, ix, iy + 3, 10, 6, "#5b6bb5");
      px(ctx, ix + 3, iy + 1, 4, 2, "#5b6bb5");
      ell(ctx, cx, cy + 2, 2.6, 2.6, "#ffffff");
      ell(ctx, cx, cy + 2, 1.3, 1.3, "#171c3a");
      px(ctx, ix + 8, iy + 4, 1, 1, "#ffcc4d");
      break;
    case "gift":
      px(ctx, ix, iy + 3, 10, 6, "#ff7eb6");
      px(ctx, ix - 1, iy + 2, 12, 2, "#ff9dc0");
      px(ctx, ix + 4, iy + 2, 2, 7, "#ffcc4d");
      px(ctx, ix + 2, iy, 2, 2, "#d14d8b");
      px(ctx, ix + 6, iy, 2, 2, "#d14d8b");
      break;
    case "envelope":
      px(ctx, ix, iy + 2, 10, 7, "#ffffff");
      ctx.strokeStyle = "#3c4aa0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ix, iy + 2);
      ctx.lineTo(cx, iy + 6);
      ctx.lineTo(ix + 10, iy + 2);
      ctx.stroke();
      px(ctx, ix, iy + 2, 10, 1, "#b9c3f5");
      break;
    case "ring":
      ring(ctx, cx - 2, cy + 1, 3, "#ffcc4d", 2);
      ring(ctx, cx + 3, cy - 1, 3, "#ffe9b0", 2);
      px(ctx, cx + 2, cy - 6, 2, 2, "#ff7eb6");
      break;
    default:
      px(ctx, ix + 4, iy + 1, 2, 8, "#ffcc4d");
  }
}

// ---------------- meja ----------------
function drawTable(ctx, t, active, time) {
  const bob = active ? Math.sin(time * 6) * 2 : Math.sin(time * 2 + t.x) * 1;
  // bayangan
  ell(ctx, t.x, t.y + 10, 21, 7, "rgba(20,30,10,0.18)");
  // kursi kecil
  for (const [dx, dy] of [
    [-16, -8],
    [16, -8],
    [-16, 8],
    [16, 8],
  ]) {
    ell(ctx, t.x + dx, t.y + dy + 4, 5, 4, "#b98a5a");
    ell(ctx, t.x + dx, t.y + dy + 3, 4, 3, "#c9975b");
  }
  // kaki meja
  px(ctx, t.x - 2, t.y + 4, 4, 8, "#8a5a2b");
  // taplak
  ell(ctx, t.x, t.y, 16, 13, "#e9d8e9");
  ell(ctx, t.x, t.y - 1, 14, 12, "#f8f2f6");
  if (active) {
    ring(ctx, t.x, t.y - 1, 17, "#ffcc4d", 2);
    ring(ctx, t.x, t.y - 1, 19, "rgba(255,204,77,0.45)", 1.5);
  } else {
    ring(ctx, t.x, t.y - 1, 14, "#d8b6cc", 1.2);
  }
  // lipatan taplak
  ctx.strokeStyle = "rgba(216,182,204,0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(t.x - 10, t.y - 8);
  ctx.lineTo(t.x - 6, t.y + 9);
  ctx.moveTo(t.x + 10, t.y - 8);
  ctx.lineTo(t.x + 6, t.y + 9);
  ctx.stroke();
  drawTableIcon(ctx, t.icon, t.x, t.y - 3);
  // papan nama
  ctx.font = '7px "Press Start 2P", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tw = ctx.measureText(t.label).width;
  const bw = tw + 10;
  const sy = t.y - 30 + bob;
  px(ctx, t.x - bw / 2 - 2, sy - 6, bw + 4, 14, active ? "#d14d8b" : "#171c3a");
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(t.x - bw / 2 - 2, sy - 6, bw + 4, 14);
  ctx.fillStyle = active ? "#ffffff" : "#ffcc4d";
  ctx.fillText(t.label, t.x + 0.5, sy + 1.5);
  // tanda seru kalau aktif
  if (active) {
    const b2 = Math.abs(Math.sin(time * 5)) * 4;
    px(ctx, t.x - 6, sy - 24 - b2, 12, 13, "#ffffff");
    ctx.strokeStyle = "#171c3a";
    ctx.lineWidth = 2;
    ctx.strokeRect(t.x - 6, sy - 24 - b2, 12, 13);
    px(ctx, t.x - 1, sy - 20 - b2, 3, 6, "#d14d8b");
    px(ctx, t.x - 1, sy - 13 - b2, 3, 2, "#d14d8b");
    // kilau bintang
    for (let i = 0; i < 3; i++) {
      const a = time * 2.2 + i * 2.1;
      const sxp = t.x + Math.cos(a) * 24;
      const syp = t.y - 4 + Math.sin(a) * 16;
      px(ctx, sxp - 1, syp - 3, 2, 6, "rgba(255,204,77,0.9)");
      px(ctx, sxp - 3, syp - 1, 6, 2, "rgba(255,204,77,0.9)");
    }
  }
}

// ---------------- karakter (mempelai pria = avatar pemain) ----------------
function drawPlayer(ctx, p, time) {
  const { x, y, dir, moving, animT } = p;
  const cyc = moving ? Math.sin(animT * 11) : 0;
  const bob = moving ? Math.abs(Math.sin(animT * 11)) * 1.3 : Math.sin(time * 2.2) * 0.7;
  ell(ctx, x, y + 1, 8, 3, "rgba(20,30,10,0.25)");
  const by = y - bob;
  // kemeja luar (celana)
  px(ctx, x - 5 + cyc * 2, by - 7, 3, 6, "#1e2030");
  px(ctx, x + 2 - cyc * 2, by - 7, 3, 6, "#1e2030");
  px(ctx, x - 5 + cyc * 2, by - 2, 4, 2, "#0c0c12");
  px(ctx, x + 2 - cyc * 2, by - 2, 4, 2, "#0c0c12");
  // jas
  px(ctx, x - 6, by - 15, 12, 9, "#262a3a");
  px(ctx, x - 7, by - 15, 2, 4, "#262a3a");
  px(ctx, x + 5, by - 15, 2, 4, "#262a3a");
  // kemeja putih + dasi kupu
  px(ctx, x - 2, by - 15, 4, 5, "#ffffff");
  px(ctx, x - 2, by - 13, 4, 2, "#e0475f");
  px(ctx, x - 1, by - 13, 2, 1, "#b32e44");
  // lengan
  const armY = moving ? Math.sign(cyc) : 0;
  px(ctx, x - 8, by - 14 - armY, 3, 6, "#262a3a");
  px(ctx, x + 5, by - 14 + armY, 3, 6, "#262a3a");
  px(ctx, x - 8, by - 8 - armY, 3, 2, "#f2c99a");
  px(ctx, x + 5, by - 8 + armY, 3, 2, "#f2c99a");
  // kepala
  const hy = by - 23;
  px(ctx, x - 5, hy, 10, 9, "#f2c99a");
  px(ctx, x - 5, hy - 1, 10, 4, "#2b1b12");
  if (dir === "up") {
    px(ctx, x - 5, hy, 10, 9, "#2b1b12");
    px(ctx, x - 4, hy + 8, 8, 1, "#f2c99a"); // leher belakang
  } else {
    px(ctx, x - 6, hy - 1, 2, 6, "#2b1b12");
    px(ctx, x + 4, hy - 1, 2, 6, "#2b1b12");
    px(ctx, x - 5, hy + 2, 10, 1, "#2b1b12");
  }
  if (dir === "down") {
    px(ctx, x - 3, hy + 4, 2, 2, "#1a1a1a");
    px(ctx, x + 1, hy + 4, 2, 2, "#1a1a1a");
    px(ctx, x - 4, hy + 6, 1, 1, "#e8a0a0");
    px(ctx, x + 3, hy + 6, 1, 1, "#e8a0a0");
  } else if (dir === "left") {
    px(ctx, x - 4, hy + 4, 2, 2, "#1a1a1a");
  } else if (dir === "right") {
    px(ctx, x + 2, hy + 4, 2, 2, "#1a1a1a");
  }
}

// ---------------- NPC mempelai wanita di meja penutup ----------------
function drawBride(ctx, x, y, time, waving) {
  const bob = Math.sin(time * 2) * 0.8;
  ell(ctx, x, y + 1, 9, 3, "rgba(20,30,10,0.25)");
  const by = y - bob;
  // kerudung / veil
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.beginPath();
  ctx.ellipse(x, by - 16, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // gaun
  px(ctx, x - 5, by - 14, 10, 6, "#ffffff");
  px(ctx, x - 7, by - 8, 14, 5, "#f7f5fa");
  px(ctx, x - 8, by - 3, 16, 4, "#f0eef6");
  px(ctx, x - 8, by - 1, 16, 1, "#d9d4e4");
  px(ctx, x - 5, by - 9, 10, 1, "#ffcc4d");
  // lengan + buket
  px(ctx, x - 6, by - 13, 2, 3, "#f2c99a");
  px(ctx, x + 4, by - 13, 2, 3, "#f2c99a");
  px(ctx, x - 3, by - 12, 6, 3, "#ff7eb6");
  px(ctx, x - 1, by - 9, 2, 2, "#3e7d3a");
  // kepala
  const hy = by - 22;
  px(ctx, x - 4, hy, 8, 8, "#f2c99a");
  px(ctx, x - 5, hy - 1, 10, 4, "#3a2a1e");
  px(ctx, x - 2, hy - 4, 4, 3, "#3a2a1e");
  px(ctx, x + 1, hy - 3, 2, 2, "#ff7eb6");
  px(ctx, x - 3, hy + 4, 1, 2, "#1a1a1a");
  px(ctx, x + 1, hy + 4, 1, 2, "#1a1a1a");
  px(ctx, x - 4, hy + 6, 1, 1, "#e8a0a0");
  px(ctx, x + 2, hy + 6, 1, 1, "#e8a0a0");
  // veil samping
  px(ctx, x - 6, hy + 1, 1, 9, "rgba(255,255,255,0.55)");
  px(ctx, x + 5, hy + 1, 1, 9, "rgba(255,255,255,0.55)");
  // lambaikan tangan sesekali
  if (waving) {
    px(ctx, x + 7, by - 17 + Math.sin(time * 8) * 1.5, 3, 2, "#f2c99a");
  }
}

// ---------------- latar statis (cache) ----------------
function buildBackground() {
  const cv = document.createElement("canvas");
  cv.width = WORLD.w;
  cv.height = WORLD.h;
  const c = cv.getContext("2d");
  const rnd = mulberry32(20270206);

  // rumput kotak-kotak
  for (let i = 0; i < WORLD.w / 20; i++) {
    for (let j = 0; j < WORLD.h / 20; j++) {
      px(c, i * 20, j * 20, 20, 20, (i + j) % 2 ? "#6fae4e" : "#79b956");
    }
  }
  for (let i = 0; i < 46; i++) {
    c.fillStyle = "rgba(255,255,255,0.07)";
    c.fillRect(rnd() * WORLD.w, rnd() * WORLD.h, 8 + rnd() * 14, 6 + rnd() * 10);
  }

  // karpet aisle
  c.fillStyle = "#e88fa4";
  c.fillRect(316, 150, 48, 310);
  c.fillStyle = "#f7b9c8";
  c.fillRect(316, 150, 4, 310);
  c.fillRect(360, 150, 4, 310);
  for (let y = 170; y < 450; y += 44) {
    heartAt(c, 333, y, "#ffe9b0");
  }

  // kolam kecil kanan bawah
  ell(c, 575, 465, 46, 24, "#d9c98e");
  ell(c, 575, 465, 40, 20, "#4a90d9");
  ell(c, 575, 465, 40, 20, "rgba(122,201,255,0.25)");
  px(c, 545, 457, 14, 2, "rgba(255,255,255,0.5)");
  px(c, 580, 471, 18, 2, "rgba(255,255,255,0.4)");
  ell(c, 560, 465, 5, 3, "#3e9e4e");
  ell(c, 594, 472, 4, 2.5, "#3e9e4e");

  // pagar keliling
  for (let x = 0; x < WORLD.w; x += 40) {
    px(c, x, 2, 6, 12, "#8a5a2b");
    px(c, x, WORLD.h - 14, 6, 12, "#8a5a2b");
  }
  for (let y = 0; y < WORLD.h; y += 40) {
    px(c, 2, y, 12, 6, "#8a5a2b");
    px(c, WORLD.w - 14, y, 12, 6, "#8a5a2b");
  }
  px(c, 0, 8, WORLD.w, 3, "#a9713a");
  px(c, 0, WORLD.h - 10, WORLD.w, 3, "#a9713a");
  px(c, 8, 0, 3, WORLD.h, "#a9713a");
  px(c, WORLD.w - 10, 0, 3, WORLD.h, "#a9713a");

  // pohon
  const trees = [
    [60, 105],
    [620, 110],
    [65, 385],
    [615, 370],
    [220, 62],
    [465, 62],
  ];
  for (const [tx, ty] of trees) {
    ell(c, tx, ty + 2, 16, 6, "rgba(20,30,10,0.2)");
    px(c, tx - 4, ty - 10, 8, 14, "#6b4423");
    ell(c, tx, ty - 30, 24, 20, "#3e7d3a");
    ell(c, tx - 8, ty - 34, 14, 12, "#4e9448");
    ell(c, tx + 9, ty - 28, 13, 11, "#4e9448");
    for (let i = 0; i < 5; i++) {
      px(c, tx - 18 + rnd() * 36, ty - 44 + rnd() * 22, 2, 2, "#ff9dc0");
    }
  }

  // semak
  for (let i = 0; i < 12; i++) {
    const bx = 40 + rnd() * (WORLD.w - 80);
    const by = 60 + rnd() * (WORLD.h - 120);
    if (Math.abs(bx - 340) < 90) continue;
    if (Math.abs(bx - 575) < 75 && Math.abs(by - 465) < 50) continue; // kolam
    ell(c, bx, by, 12, 8, "#3e7d3a");
    ell(c, bx - 8, by + 2, 8, 6, "#4e9448");
    ell(c, bx + 9, by + 1, 8, 6, "#4e9448");
  }

  // bunga-bunga
  const petals = ["#ff7eb6", "#ffd166", "#ff6b6b", "#c77dff", "#ffffff"];
  for (let i = 0; i < 110; i++) {
    const fx = 26 + rnd() * (WORLD.w - 52);
    const fy = 60 + rnd() * (WORLD.h - 90);
    if (Math.abs(fx - 340) < 46 && fy > 140) continue; // jangan di karpet
    if (fx > 523 && fx < 627 && fy > 433 && fy < 497) continue; // kolam
    px(c, fx, fy, 1, 3, "#3e7d3a");
    px(c, fx - 1, fy - 2, 3, 2, petals[Math.floor(rnd() * petals.length)]);
    px(c, fx, fy - 1, 1, 1, "#ffe9b0");
  }

  // panggung + gapura atas
  px(c, 250, 110, 180, 34, "#b97799");
  px(c, 250, 106, 180, 34, "#d9a4c0");
  px(c, 250, 106, 180, 4, "#f2c7da");
  px(c, 296, 114, 88, 20, "#c98a1b");
  px(c, 296, 114, 88, 2, "#ffcc4d");
  c.font = '6px "Press Start 2P", monospace';
  c.fillStyle = "#fff3dc";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("THE WEDDING", 340, 125);

  // lengkungan bunga
  px(c, 256, 42, 12, 66, "#f3ede1");
  px(c, 412, 42, 12, 66, "#f3ede1");
  px(c, 256, 42, 12, 4, "#e2d5c0");
  px(c, 412, 42, 12, 4, "#e2d5c0");
  for (let a = 0; a <= Math.PI; a += Math.PI / 22) {
    const ax = 340 - Math.cos(a) * 88;
    const ay = 46 - Math.sin(a) * 26;
    ell(c, ax, ay, 5, 4, a * 10 % 2 < 1 ? "#ff7eb6" : "#ff9dc0");
    ell(c, ax + 3, ay + 3, 2, 2, "#4e9448");
  }

  // gerbang bawah
  px(c, 268, 490, 14, 40, "#b98a5a");
  px(c, 398, 490, 14, 40, "#b98a5a");
  px(c, 266, 484, 18, 8, "#8a5a2b");
  px(c, 396, 484, 18, 8, "#8a5a2b");
  px(c, 262, 448, 156, 26, "#8a5a2b");
  c.strokeStyle = "#ffe9b0";
  c.lineWidth = 2;
  c.strokeRect(264, 450, 152, 22);
  c.font = '7px "Press Start 2P", monospace';
  c.fillStyle = "#ffcc4d";
  c.fillText("WELCOME", 340, 462);

  // balon di gerbang & panggung
  const balloons = [
    [275, 470, "#ff7eb6"],
    [285, 458, "#ffcc4d"],
    [405, 470, "#7cc4ff"],
    [395, 458, "#ff7eb6"],
    [260, 52, "#ffcc4d"],
    [420, 52, "#ff7eb6"],
    [250, 40, "#7cc4ff"],
    [430, 40, "#ffcc4d"],
  ];
  for (const [bx, by, col] of balloons) {
    ell(c, bx, by, 6, 8, col);
    px(c, bx, by + 8, 1, 12, "rgba(255,255,255,0.6)");
  }

  // lampu gantung
  const spans = [
    [62, 92, 226, 66],
    [226, 66, 454, 66],
    [454, 66, 618, 92],
    [62, 214, 62, 372],
    [618, 214, 618, 356],
  ];
  const bulbCols = ["#ffd166", "#ff7eb6", "#7cc4ff"];
  let bi = 0;
  for (const [x1, y1, x2, y2] of spans) {
    c.strokeStyle = "rgba(40,44,60,0.85)";
    c.lineWidth = 1.5;
    c.beginPath();
    const my = (y1 + y2) / 2 + 16;
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, my, x2, y2);
    c.stroke();
    for (let s = 0.1; s < 0.95; s += 0.12) {
      const q = 1 - s;
      const bx = q * q * x1 + 2 * q * s * ((x1 + x2) / 2) + s * s * x2;
      const byc = q * q * y1 + 2 * q * s * my + s * s * y2 + 2;
      const col = bulbCols[bi++ % 3];
      ell(c, bx, byc, 3.4, 3.4, col + "44");
      px(c, bx - 1.5, byc - 1.5, 3, 3, col);
    }
  }

  return cv;
}

// ---------------- komponen dunia ----------------
const World = forwardRef(function World(
  { started, pausedRef, joystickRef, onOpenTable, onNearChange, onToast, onEscape },
  ref
) {
  const canvasRef = useRef(null);
  const cbs = useRef({ onOpenTable, onNearChange, onToast, onEscape });
  cbs.current = { onOpenTable, onNearChange, onToast, onEscape };
  const startedRef = useRef(started);
  startedRef.current = started;
  const gRef = useRef(null);

  useImperativeHandle(ref, () => ({
    openNearest: () => {
      const g = gRef.current;
      if (g && g.nearestId) cbs.current.onOpenTable(g.nearestId);
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const g = (gRef.current = {
      player: { x: ENTRANCE.x, y: ENTRANCE.y, dir: "up", moving: false, animT: 0 },
      cam: { x: ENTRANCE.x, y: ENTRANCE.y - 60 },
      keys: {},
      nearestId: null,
      t: 0,
      view: { cssW: 0, cssH: 0, zoom: 3, dpr: 1 },
      bg: null,
      petals: [],
      hearts: [],
      lastHeart: 0,
    });

    // taburan kelopak
    const rp = mulberry32(99);
    for (let i = 0; i < 16; i++) {
      g.petals.push({
        x: rp() * WORLD.w,
        y: rp() * WORLD.h,
        v: 13 + rp() * 12,
        ph: rp() * 6.28,
        c: rp() > 0.5 ? "#ff9dc0" : "#ffd3e4",
      });
    }

    // colliders
    const colliders = [
      ...TABLES.map((t) => ({ type: "c", x: t.x, y: t.y + 4, r: 27 })),
      { type: "r", x: 250, y: 32, w: 180, h: 120 },
      { type: "c", x: STAGE.x, y: STAGE.y + 76, r: 11 },
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = window.innerWidth;
      const cssH = window.innerHeight;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      const zoom = Math.max(2, Math.min(3.4, cssW / 440));
      g.view = { cssW, cssH, zoom, dpr };
    }
    resize();
    window.addEventListener("resize", resize);

    // keyboard
    const down = (e) => {
      const k = e.key.toLowerCase();
      g.keys[k] = true;
      if (k === "escape") cbs.current.onEscape && cbs.current.onEscape();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k))
        e.preventDefault();
    };
    const up = (e) => {
      g.keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    // klik / tap di canvas
    function pointer(e) {
      if (!startedRef.current) return;
      if (pausedRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const wx =
        (e.clientX - rect.left - g.view.cssW / 2) / g.view.zoom + g.cam.x;
      const wy =
        (e.clientY - rect.top - g.view.cssH / 2) / g.view.zoom + g.cam.y;
      let hit = null;
      for (const t of TABLES) {
        if (
          Math.abs(wx - t.x) < 30 &&
          wy > t.y - 48 &&
          wy < t.y + 20
        ) {
          hit = t;
          break;
        }
      }
      if (!hit) return;
      const d = Math.hypot(g.player.x - hit.x, g.player.y - (hit.y + 4));
      if (d <= REACH) {
        cbs.current.onOpenTable(hit.id);
      } else {
        cbs.current.onToast("Dekati dulu meja " + hit.label + " untuk membukanya!");
      }
    }
    canvas.addEventListener("pointerdown", pointer);

    // muat font pixel dulu supaya teks di canvas tidak pecah
    let raf = 0;
    let last = performance.now();
    let alive = true;
    Promise.race([
      Promise.all([
        document.fonts.load('7px "Press Start 2P"'),
        document.fonts.load('8px "Press Start 2P"'),
      ]),
      new Promise((r) => setTimeout(r, 1800)),
    ]).then(() => {
      if (!alive) return;
      g.bg = buildBackground();
      last = performance.now();
      raf = requestAnimationFrame(frame);
    });

    function update(dt) {
      g.t += dt;
      const p = g.player;
      let dx = 0;
      let dy = 0;
      const k = g.keys;
      if (k["w"] || k["arrowup"]) dy -= 1;
      if (k["s"] || k["arrowdown"]) dy += 1;
      if (k["a"] || k["arrowleft"]) dx -= 1;
      if (k["d"] || k["arrowright"]) dx += 1;
      const j = joystickRef.current || { x: 0, y: 0 };
      dx += j.x;
      dy += j.y;
      if (pausedRef.current) {
        dx = 0;
        dy = 0;
      }
      const len = Math.hypot(dx, dy);
      if (len > 0.18) {
        const mag = Math.min(len, 1);
        p.x += (dx / len) * SPEED * mag * dt;
        p.y += (dy / len) * SPEED * mag * dt;
        p.moving = true;
        p.animT += dt * (len > 0.9 ? 1 : 0.7);
        if (Math.abs(dx) > Math.abs(dy)) p.dir = dx > 0 ? "right" : "left";
        else p.dir = dy > 0 ? "down" : "up";
      } else {
        p.moving = false;
      }

      // batas dunia
      p.x = Math.max(26, Math.min(WORLD.w - 26, p.x));
      p.y = Math.max(70, Math.min(WORLD.h - 20, p.y));

      // tabrakan
      for (const col of colliders) {
        if (col.type === "c") {
          const ddx = p.x - col.x;
          const ddy = p.y - col.y;
          const d = Math.hypot(ddx, ddy) || 0.001;
          const min = col.r + PLAYER_R;
          if (d < min) {
            p.x = col.x + (ddx / d) * min;
            p.y = col.y + (ddy / d) * min;
          }
        } else {
          const cx = Math.max(col.x, Math.min(col.x + col.w, p.x));
          const cy = Math.max(col.y, Math.min(col.y + col.h, p.y));
          const ddx = p.x - cx;
          const ddy = p.y - cy;
          const d = Math.hypot(ddx, ddy) || 0.001;
          if (d < PLAYER_R) {
            p.x = cx + (ddx / d) * PLAYER_R;
            p.y = cy + (ddy / d) * PLAYER_R;
          }
        }
      }

      // kamera
      const vw = g.view.cssW / g.view.zoom;
      const vh = g.view.cssH / g.view.zoom;
      const tx = Math.max(vw / 2, Math.min(WORLD.w - vw / 2, p.x));
      const ty = Math.max(vh / 2, Math.min(WORLD.h - vh / 2, p.y - 30));
      g.cam.x += (tx - g.cam.x) * Math.min(1, dt * 6);
      g.cam.y += (ty - g.cam.y) * Math.min(1, dt * 6);

      // meja terdekat
      let near = null;
      let best = REACH;
      for (const t of TABLES) {
        const d = Math.hypot(p.x - t.x, p.y - (t.y + 4));
        if (d < best) {
          best = d;
          near = t.id;
        }
      }
      if (near !== g.nearestId) {
        g.nearestId = near;
        cbs.current.onNearChange && cbs.current.onNearChange(near);
      }

      // kelopak jatuh
      for (const pt of g.petals) {
        pt.y += pt.v * dt;
        pt.x += Math.sin(g.t * 1.6 + pt.ph) * 12 * dt;
        if (pt.y > g.cam.y + vh / 2 + 24) {
          pt.y = g.cam.y - vh / 2 - 24;
          pt.x = g.cam.x + (Math.random() - 0.5) * (vw + 80);
        }
      }

      // hati dari mempelai wanita
      if (g.t - g.lastHeart > 2.4) {
        g.lastHeart = g.t;
        g.hearts.push({
          x: STAGE.x + (Math.random() * 14 - 7),
          y: 148,
          life: 2,
          max: 2,
        });
      }
      for (const h of g.hearts) {
        h.y -= 15 * dt;
        h.life -= dt;
      }
      g.hearts = g.hearts.filter((h) => h.life > 0);
    }

    function render() {
      const { cssW, cssH, zoom, dpr } = g.view;
      const vw = cssW / zoom;
      const vh = cssH / zoom;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0d1126";
      ctx.fillRect(0, 0, cssW, cssH);
      const ox = Math.round(dpr * (cssW / 2 - g.cam.x * zoom));
      const oy = Math.round(dpr * (cssH / 2 - g.cam.y * zoom));
      ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, ox, oy);
      ctx.imageSmoothingEnabled = false;

      if (g.bg) ctx.drawImage(g.bg, 0, 0);

      // entitas diurut berdasar y
      const ents = [];
      for (const t of TABLES) {
        ents.push({ y: t.y + 10, draw: () => drawTable(ctx, t, g.nearestId === t.id, g.t) });
      }
      ents.push({
        y: STAGE.y + 76,
        draw: () =>
          drawBride(
            ctx,
            STAGE.x,
            STAGE.y + 76,
            g.t,
            g.nearestId === "closing"
          ),
      });
      ents.push({ y: g.player.y, draw: () => drawPlayer(ctx, g.player, g.t) });
      ents.sort((a, b) => a.y - b.y);
      for (const e of ents) e.draw();

      // hati melayang
      for (const h of g.hearts) {
        ctx.globalAlpha = Math.min(1, h.life / h.max + 0.2);
        heartAt(ctx, h.x, h.y, "#ff7eb6");
        ctx.globalAlpha = 1;
      }

      // kelopak jatuh
      for (const pt of g.petals) {
        ctx.globalAlpha = 0.75;
        px(ctx, pt.x, pt.y, 3, 2, pt.c);
        ctx.globalAlpha = 1;
      }
    }

    function frame(now) {
      if (!alive) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      update(dt);
      render();
      raf = requestAnimationFrame(frame);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      canvas.removeEventListener("pointerdown", pointer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} className="game-canvas" />;
});

export default World;
