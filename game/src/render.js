// The Clockwork Lighthouse — canvas painting (no rules here, only drawing).
import { CFG } from "./config.js";
import { ROOMS, visibleHotspots, tidePhase, gearsFound, puzzlesSolved } from "./world.js";
import { DIALOGUE } from "./dialogue.js";

const TOP = 56; // top bar height
const INV_Y = 640; // inventory strip top

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || "600") + " " + size + "px Georgia, serif";
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, size, color, lineH) {
  ctx.fillStyle = color;
  ctx.font = "600 " + size + "px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const words = s.split(" ");
  let line = "";
  let yy = y;
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lineH - y;
}

// ------------------------------------------------------------------ figures
function drawMira(ctx, x, y, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // body: teal coat
  ctx.fillStyle = "#3f7d7a";
  ctx.beginPath();
  ctx.moveTo(-22, 60);
  ctx.lineTo(22, 60);
  ctx.lineTo(14, -10);
  ctx.lineTo(-14, -10);
  ctx.closePath();
  ctx.fill();
  // head
  ctx.fillStyle = "#f0c9a0";
  circle(ctx, 0, -28, 20);
  ctx.fill();
  // hair
  ctx.fillStyle = "#4a2f1d";
  ctx.beginPath();
  ctx.arc(0, -32, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-21, -32, 8, 26);
  ctx.fillRect(13, -32, 8, 26);
  // red scarf — Mira's signature
  ctx.fillStyle = "#c0392b";
  ctx.fillRect(-20, -12, 40, 10);
  ctx.fillRect(10, -4, 10, 26);
  // eyes
  ctx.fillStyle = "#1c2436";
  circle(ctx, -7, -28, 2.5);
  ctx.fill();
  circle(ctx, 7, -28, 2.5);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, x, y, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#5a4632";
  ctx.beginPath();
  ctx.moveTo(-24, 60);
  ctx.lineTo(24, 60);
  ctx.lineTo(16, -8);
  ctx.lineTo(-16, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8c9a0";
  circle(ctx, 0, -28, 20);
  ctx.fill();
  // white beard
  ctx.fillStyle = "#e8e2d0";
  ctx.beginPath();
  ctx.moveTo(-16, -18);
  ctx.lineTo(16, -18);
  ctx.lineTo(0, 22);
  ctx.closePath();
  ctx.fill();
  // cap
  ctx.fillStyle = "#2e4a3a";
  ctx.beginPath();
  ctx.arc(0, -34, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-20, -36, 40, 6);
  ctx.fillStyle = "#1c2436";
  circle(ctx, -7, -30, 2.5);
  ctx.fill();
  circle(ctx, 7, -30, 2.5);
  ctx.fill();
  ctx.restore();
}

function drawPip(ctx, x, y, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#f2f2f2";
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 20, -16, 13);
  ctx.fill();
  ctx.fillStyle = "#e8a33d";
  ctx.beginPath();
  ctx.moveTo(30, -18);
  ctx.lineTo(44, -13);
  ctx.lineTo(30, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1c2436";
  circle(ctx, 24, -19, 2.5);
  ctx.fill();
  // wing
  ctx.fillStyle = "#d5dbe2";
  ctx.beginPath();
  ctx.ellipse(-4, -2, 18, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGhost(ctx, x, y, scale, alpha) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha == null ? 0.75 : alpha;
  ctx.fillStyle = "#cfd8ef";
  ctx.beginPath();
  ctx.moveTo(0, -70);
  ctx.quadraticCurveTo(34, -70, 34, -30);
  ctx.lineTo(34, 40);
  ctx.lineTo(18, 26);
  ctx.lineTo(0, 42);
  ctx.lineTo(-18, 26);
  ctx.lineTo(-34, 40);
  ctx.lineTo(-34, -30);
  ctx.quadraticCurveTo(-34, -70, 0, -70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1c2436";
  circle(ctx, -12, -44, 4);
  ctx.fill();
  circle(ctx, 12, -44, 4);
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ rooms
function paintSky(ctx, top, bottom) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, CFG.H, [[0, top], [1, bottom]]);
  ctx.fillRect(0, 0, CFG.W, CFG.H);
}

function paintSea(ctx, y) {
  ctx.fillStyle = "#274b63";
  ctx.fillRect(0, y, CFG.W, CFG.H - y);
  ctx.strokeStyle = "rgba(244,232,200,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const yy = y + 24 + i * 26;
    ctx.beginPath();
    for (let x = 0; x <= CFG.W; x += 40) {
      const wob = Math.sin((x + i * 90) / 90) * 6;
      if (x === 0) ctx.moveTo(x, yy + wob);
      else ctx.lineTo(x, yy + wob);
    }
    ctx.stroke();
  }
}

function paintRoom(ctx, s) {
  const room = s.room;
  if (room === "cottage") {
    paintSky(ctx, "#3a2c1e", "#241a12");
    ctx.fillStyle = grad(ctx, 0, 300, 0, CFG.H, [[0, "#6b4a2f"], [1, "#4a3220"]]);
    ctx.fillRect(0, 300, CFG.W, 340);
    ctx.fillStyle = "#3d2716";
    for (let y = 320; y < 640; y += 34) ctx.fillRect(0, y, CFG.W, 3);
    // wall planks + shelf with jars (upper wall was flat brown)
    ctx.strokeStyle = "rgba(40,25,12,0.7)";
    ctx.lineWidth = 2;
    for (let y = 100; y <= 280; y += 30) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(1260, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#5a3a20";
    ctx.fillRect(480, 250, 200, 12);
    ctx.fillStyle = "#7a9a5a";
    ctx.fillRect(500, 214, 26, 36);
    ctx.fillStyle = "#a55a2a";
    ctx.fillRect(560, 220, 22, 30);
    ctx.fillStyle = "#c9a35c";
    ctx.fillRect(610, 216, 26, 34);
    // window with storm
    ctx.fillStyle = "#1c2f45";
    rr(ctx, 1040, 110, 170, 140, 8);
    ctx.fill();
    ctx.strokeStyle = "#c9a35c";
    ctx.lineWidth = 4;
    rr(ctx, 1040, 110, 170, 140, 8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(180,200,230,0.5)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(1060 + i * 24, 120);
      ctx.lineTo(1050 + i * 24, 240);
      ctx.stroke();
    }
    // hearth fire glow (flame kept high so it clears the dialogue box)
    const fg = ctx.createRadialGradient(1035, 400, 10, 1035, 400, 130);
    fg.addColorStop(0, "rgba(255,170,60,0.75)");
    fg.addColorStop(1, "rgba(255,170,60,0)");
    ctx.fillStyle = fg;
    ctx.fillRect(900, 270, 270, 240);
    ctx.fillStyle = "#2e2013";
    rr(ctx, 955, 350, 160, 190, 10);
    ctx.fill();
    ctx.fillStyle = "#e8862e";
    ctx.beginPath();
    ctx.moveTo(1000, 490);
    ctx.quadraticCurveTo(1015, 420, 1035, 450);
    ctx.quadraticCurveTo(1055, 420, 1070, 490);
    ctx.closePath();
    ctx.fill();
    // door
    ctx.fillStyle = "#4a3220";
    rr(ctx, 52, 290, 118, 250, 12);
    ctx.fill();
    ctx.strokeStyle = "#c9a35c";
    ctx.lineWidth = 3;
    rr(ctx, 52, 290, 118, 250, 12);
    ctx.stroke();
    // mat
    ctx.fillStyle = "#8a6d4b";
    rr(ctx, 170, 520, 170, 64, 10);
    ctx.fill();
    ctx.strokeStyle = "#5a4632";
    ctx.lineWidth = 2;
    rr(ctx, 182, 530, 146, 44, 8);
    ctx.stroke();
    // lantern hook + coat peg
    ctx.strokeStyle = "#c9a35c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(650, 140);
    ctx.lineTo(650, 170);
    ctx.stroke();
    if (!s.flags.lanternTaken) {
      ctx.fillStyle = "#e8b64c";
      circle(ctx, 650, 200, 22);
      ctx.fill();
      ctx.fillStyle = "#f0c96a";
      circle(ctx, 650, 200, 10);
      ctx.fill();
    }
    ctx.fillStyle = "#7a5a38";
    rr(ctx, 400, 190, 90, 130, 6);
    ctx.fill();
    if (!s.flags.clothTaken) {
      ctx.fillStyle = "#e8e2d0";
      rr(ctx, 415, 210, 60, 80, 6);
      ctx.fill();
    }
    drawBram(ctx, 765, 370, 1.05);
    drawMira(ctx, 340, 375, 1.0);
  } else if (room === "base") {
    paintSky(ctx, "#232c42", "#1a2030");
    ctx.fillStyle = grad(ctx, 0, 280, 0, CFG.H, [[0, "#3a4356"], [1, "#2a3140"]]);
    ctx.fillRect(0, 280, CFG.W, 360);
    ctx.fillStyle = "#232a38";
    for (let y = 300; y < 640; y += 40) ctx.fillRect(0, y, CFG.W, 2);
    // spiral stairs
    ctx.strokeStyle = "#c9a35c";
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(1105, 340, 34 + i * 22, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    // clock face
    ctx.fillStyle = "#f4e8c8";
    circle(ctx, 605, 175, 62);
    ctx.fill();
    ctx.strokeStyle = "#1c2436";
    ctx.lineWidth = 3;
    circle(ctx, 605, 175, 62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(605, 175);
    ctx.lineTo(605, 130);
    ctx.moveTo(605, 175);
    ctx.lineTo(640, 185);
    ctx.stroke();
    // oil barrel
    ctx.fillStyle = "#5a4632";
    rr(ctx, 170, 420, 120, 140, 10);
    ctx.fill();
    ctx.fillStyle = "#3d2f22";
    ctx.fillRect(170, 460, 120, 8);
    ctx.fillRect(170, 510, 120, 8);
    // gear box
    ctx.fillStyle = "#6b5a3a";
    rr(ctx, 420, 420, 140, 120, 8);
    ctx.fill();
    if (!s.flags.cogTaken) {
      ctx.fillStyle = "#b08d3e";
      circle(ctx, 490, 470, 26);
      ctx.fill();
      ctx.fillStyle = "#5a4632";
      circle(ctx, 490, 470, 9);
      ctx.fill();
    }
    // chart table
    ctx.fillStyle = "#4a3220";
    rr(ctx, 640, 410, 190, 130, 8);
    ctx.fill();
    if (!s.flags.chartTaken) {
      ctx.fillStyle = "#d9c9a3";
      ctx.save();
      ctx.translate(735, 460);
      ctx.rotate(-0.12);
      ctx.fillRect(-55, -35, 110, 70);
      ctx.restore();
    }
    // doors
    ctx.fillStyle = "#4a3220";
    rr(ctx, 1150, 290, 100, 250, 12);
    ctx.fill();
    rr(ctx, 52, 290, 118, 250, 12);
    ctx.fill();
    ctx.strokeStyle = "#c9a35c";
    ctx.lineWidth = 3;
    rr(ctx, 1150, 290, 100, 250, 12);
    ctx.stroke();
    rr(ctx, 52, 290, 118, 250, 12);
    ctx.stroke();
    drawMira(ctx, 880, 375, 1.0);
  } else if (room === "lamp") {
    paintSky(ctx, "#1c2f45", "#274b63");
    ctx.fillStyle = "#2e3a4e";
    ctx.beginPath();
    ctx.ellipse(640, 640, 700, 160, 0, Math.PI, 0);
    ctx.fill();
    // walkway band that grounds Mira's feet above the dialogue box
    ctx.fillStyle = "#38455c";
    ctx.beginPath();
    ctx.ellipse(640, 470, 620, 55, 0, 0, Math.PI * 2);
    ctx.fill();
    // big lens with glow
    const lg = ctx.createRadialGradient(645, 215, 10, 645, 215, 150);
    lg.addColorStop(0, s.flags.lensClean ? "rgba(240,220,150,0.9)" : "rgba(180,190,170,0.45)");
    lg.addColorStop(1, "rgba(240,220,150,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(480, 60, 340, 320);
    ctx.fillStyle = s.flags.lensClean ? "#f0dc96" : "#b9bfae";
    circle(ctx, 645, 215, 96);
    ctx.fill();
    ctx.strokeStyle = "#8a6d2f";
    ctx.lineWidth = 6;
    circle(ctx, 645, 215, 96);
    ctx.stroke();
    ctx.strokeStyle = "rgba(90,70,50,0.6)";
    ctx.lineWidth = 2;
    circle(ctx, 645, 215, 60);
    ctx.stroke();
    circle(ctx, 645, 215, 28);
    ctx.stroke();
    // lamp housing
    ctx.fillStyle = "#4a3a22";
    rr(ctx, 750, 170, 170, 190, 14);
    ctx.fill();
    if (s.flags.lampLit) {
      const hg = ctx.createRadialGradient(835, 260, 8, 835, 260, 130);
      hg.addColorStop(0, "rgba(255,220,120,0.95)");
      hg.addColorStop(1, "rgba(255,220,120,0)");
      ctx.fillStyle = hg;
      ctx.fillRect(690, 120, 300, 300);
    }
    ctx.fillStyle = s.flags.lampLit ? "#ffe9a8" : "#6b6a60";
    circle(ctx, 835, 260, 34);
    ctx.fill();
    // winch (raised so its wheel clears the dialogue box)
    ctx.fillStyle = "#5a4632";
    rr(ctx, 170, 330, 160, 150, 10);
    ctx.fill();
    ctx.fillStyle = s.flags.winchFixed ? "#b08d3e" : "#7a6a55";
    circle(ctx, 250, 390, 34);
    ctx.fill();
    ctx.strokeStyle = "#3d2f22";
    ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(250, 390);
      ctx.lineTo(250 + Math.cos(a) * 30, 390 + Math.sin(a) * 30);
      ctx.stroke();
    }
    ctx.fillStyle = "#3d2f22";
    circle(ctx, 250, 390, 12);
    ctx.fill();
    // crank socket
    ctx.fillStyle = "#3d2f22";
    rr(ctx, 890, 330, 130, 130, 10);
    ctx.fill();
    ctx.fillStyle = s.flags.clockWound ? "#c9a35c" : "#6b6a55";
    circle(ctx, 955, 395, 26);
    ctx.fill();
    // sea window
    ctx.fillStyle = "#1c2f45";
    rr(ctx, 140, 110, 160, 130, 8);
    ctx.fill();
    ctx.fillStyle = "#274b63";
    ctx.fillRect(150, 190, 140, 40);
    ctx.strokeStyle = "rgba(180,220,240,0.5)";
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(155, 200 + k * 12);
      ctx.quadraticCurveTo(220, 194 + k * 12, 285, 200 + k * 12);
      ctx.stroke();
    }
    drawMira(ctx, 420, 375, 1.0);
  } else if (room === "cliff") {
    paintSky(ctx, "#2c3550", "#4a3a55");
    // storm clouds
    ctx.fillStyle = "rgba(20,24,40,0.55)";
    for (const [cx, cy, r] of [[220, 90, 90], [520, 60, 110], [900, 100, 100], [1150, 70, 80]]) {
      circle(ctx, cx, cy, r);
      ctx.fill();
    }
    paintSea(ctx, 470);
    // cliff rock
    ctx.fillStyle = "#3d3230";
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(0, 430);
    ctx.lineTo(180, 380);
    ctx.lineTo(420, 420);
    ctx.lineTo(700, 390);
    ctx.lineTo(1000, 430);
    ctx.lineTo(1280, 400);
    ctx.lineTo(1280, 640);
    ctx.closePath();
    ctx.fill();
    // gull nest
    ctx.fillStyle = "#6b5a3a";
    ctx.beginPath();
    ctx.ellipse(920, 380, 80, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPip(ctx, 920, 330, 1.1);
    // rope coil
    ctx.strokeStyle = "#c9b18a";
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      circle(ctx, 300, 540, 26 - i * 7);
      ctx.stroke();
    }
    // cave mouth
    ctx.fillStyle = "#14101c";
    ctx.beginPath();
    ctx.moveTo(1100, 560);
    ctx.lineTo(1100, 430);
    ctx.quadraticCurveTo(1165, 360, 1230, 430);
    ctx.lineTo(1230, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tideLow(s) ? "rgba(120,200,190,0.25)" : "rgba(40,80,120,0.5)";
    ctx.fillRect(1110, 500, 110, 60);
    // lighthouse silhouette
    ctx.fillStyle = "#1c2436";
    ctx.fillRect(60, 180, 60, 250);
    ctx.beginPath();
    ctx.moveTo(55, 180);
    ctx.lineTo(125, 180);
    ctx.lineTo(110, 140);
    ctx.lineTo(70, 140);
    ctx.closePath();
    ctx.fill();
    drawMira(ctx, 640, 375, 1.0);
  } else {
    // cave
    paintSky(ctx, "#14101c", "#241a33");
    ctx.fillStyle = "#2a2138";
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(0, 200);
    ctx.lineTo(1280, 160);
    ctx.lineTo(1280, 640);
    ctx.closePath();
    ctx.fill();
    // rock ledge that grounds the characters above the dialogue box
    ctx.fillStyle = "#352a48";
    ctx.beginPath();
    ctx.ellipse(640, 470, 620, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    // stalactites
    ctx.fillStyle = "#1c1526";
    for (const [x, len] of [[200, 90], [420, 120], [700, 80], [980, 110], [1180, 70]]) {
      ctx.beginPath();
      ctx.moveTo(x - 22, 160);
      ctx.lineTo(x + 22, 160);
      ctx.lineTo(x, 160 + len);
      ctx.closePath();
      ctx.fill();
    }
    // tide pool (raised so it clears the dialogue box)
    ctx.fillStyle = "#3f7d7a";
    ctx.beginPath();
    ctx.ellipse(455, 410, 115, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(240,240,230,0.35)";
    ctx.beginPath();
    ctx.ellipse(430, 397, 60, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // ghost bell
    ctx.fillStyle = "#5a7a52";
    ctx.beginPath();
    ctx.moveTo(815, 200);
    ctx.lineTo(895, 200);
    ctx.lineTo(905, 300);
    ctx.lineTo(805, 300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3d5a3a";
    ctx.fillRect(800, 300, 110, 12);
    drawGhost(ctx, 660, 360, 1.25);
    drawMira(ctx, 320, 375, 1.0);
  }
}

// ------------------------------------------------------------------ hotspots
function hotspotGlyph(ctx, id, h) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2;
  ctx.save();
  ctx.strokeStyle = "rgba(240,201,106,0.9)";
  ctx.fillStyle = "rgba(240,201,106,0.9)";
  ctx.lineWidth = 2;
  if (id === "gearSpot") {
    // brass gear glint
    ctx.fillStyle = "#f0c96a";
    circle(ctx, cx, cy, 12);
    ctx.fill();
    ctx.fillStyle = "#8a6d2f";
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.fillRect(cx + Math.cos(a) * 12 - 3, cy + Math.sin(a) * 12 - 3, 6, 6);
    }
    ctx.fillStyle = "#3d2f22";
    circle(ctx, cx, cy, 4);
    ctx.fill();
  } else {
    // a small diamond marker for every hotspot
    ctx.beginPath();
    ctx.moveTo(cx, cy - 9);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx, cy + 9);
    ctx.lineTo(cx - 9, cy);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHotspots(ctx, s, ui) {
  for (const h of visibleHotspots(s)) {
    const hovered = ui.hover === h.id;
    const focused = ui.focusId === h.id;
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = hovered || focused ? 3 : 2;
    ctx.strokeStyle = hovered || focused ? "rgba(240,201,106,0.95)" : "rgba(240,201,106,0.45)";
    rr(ctx, h.x, h.y, h.w, h.h, 8);
    ctx.stroke();
    ctx.restore();
    hotspotGlyph(ctx, h.id, h);
    if (hovered || focused) {
      ctx.save();
      ctx.font = "600 15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      const w = ctx.measureText(h.label).width + 18;
      const lx = Math.min(Math.max(h.x + h.w / 2, w / 2 + 8), CFG.W - w / 2 - 8);
      const ly = Math.max(h.y - 8, TOP + 18);
      ctx.fillStyle = "rgba(28,36,54,0.9)";
      rr(ctx, lx - w / 2, ly - 22, w, 24, 6);
      ctx.fill();
      ctx.fillStyle = "#f4e8c8";
      ctx.fillText(h.label, lx, ly - 10);
      ctx.restore();
    }
  }
}

// ------------------------------------------------------------------ HUD
function drawItemIcon(ctx, item, x, y, size) {
  const c = CFG.ITEMS[item].color;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = c;
  ctx.strokeStyle = "#1c2436";
  ctx.lineWidth = 2;
  if (item === "key") {
    circle(ctx, -6, 0, 8);
    ctx.fill();
    ctx.fillRect(0, -3, 18, 6);
    ctx.fillRect(12, -3, 4, 10);
    ctx.fillRect(18, -3, 4, 8);
  } else if (item === "oil") {
    rr(ctx, -12, -12, 24, 26, 5);
    ctx.fill();
    ctx.fillRect(-4, -18, 8, 8);
  } else if (item === "cloth") {
    rr(ctx, -14, -10, 28, 20, 4);
    ctx.fill();
    ctx.strokeStyle = "#8a8578";
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
  } else if (item === "cog") {
    circle(ctx, 0, 0, 13);
    ctx.fill();
    ctx.fillStyle = "#3d2f22";
    circle(ctx, 0, 0, 5);
    ctx.fill();
    ctx.fillStyle = c;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.fillRect(Math.cos(a) * 13 - 3, Math.sin(a) * 13 - 3, 6, 6);
    }
  } else if (item === "rope") {
    ctx.strokeStyle = c;
    ctx.lineWidth = 4;
    circle(ctx, 0, 0, 11);
    ctx.stroke();
    circle(ctx, 0, 0, 5);
    ctx.stroke();
  } else if (item === "lantern") {
    rr(ctx, -10, -12, 20, 26, 5);
    ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    circle(ctx, 0, 2, 6);
    ctx.fill();
  } else if (item === "chart") {
    ctx.save();
    ctx.rotate(-0.15);
    rr(ctx, -13, -9, 26, 18, 2);
    ctx.fill();
    ctx.strokeStyle = "#5a4632";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(8, 2);
    ctx.moveTo(-8, 4);
    ctx.lineTo(8, -4);
    ctx.stroke();
    ctx.restore();
  } else if (item === "feather") {
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === "crank") {
    ctx.fillRect(-3, -14, 6, 28);
    circle(ctx, 0, -14, 6);
    ctx.fill();
    circle(ctx, 0, 10, 5);
    ctx.fill();
  }
  ctx.restore();
}

function drawTopBar(ctx, s, ui) {
  ctx.fillStyle = "rgba(28,36,54,0.92)";
  ctx.fillRect(0, 0, CFG.W, TOP);
  ctx.fillStyle = "#c9a35c";
  ctx.fillRect(0, TOP - 3, CFG.W, 3);
  text(ctx, ROOMS[s.room].name, 20, TOP / 2 + 1, 22, "#f4e8c8");
  const mins = s.minutesLeft;
  const hh = Math.floor(mins / 60);
  const mm = mins % 60;
  text(ctx, "Dawn in " + hh + "h " + String(mm).padStart(2, "0") + "m", 470, TOP / 2 + 1, 19, "#f4e8c8", "center");
  text(ctx, "Tide: " + tidePhase(s), 700, TOP / 2 + 1, 17, "#cbbd97", "center");
  text(ctx, "Gears " + gearsFound(s) + "/5", 880, TOP / 2 + 1, 19, "#f0c96a", "center");
  text(ctx, "Puzzles " + puzzlesSolved(s) + "/7", 1010, TOP / 2 + 1, 19, "#f4e8c8", "center");
  // Hint + Journal buttons
  for (const [id, label, x] of [["hint", "Hint (H)", 1120], ["journal", "Journal (J)", 1210]]) {
    ctx.fillStyle = ui.hover === id ? "#3f7d7a" : "#2e3a4e";
    rr(ctx, x - 48, 10, 96, 36, 8);
    ctx.fill();
    ctx.strokeStyle = "#c9a35c";
    ctx.lineWidth = 1.5;
    rr(ctx, x - 48, 10, 96, 36, 8);
    ctx.stroke();
    text(ctx, label, x, 29, 14, "#f4e8c8", "center");
  }
}

function drawInventory(ctx, s, ui) {
  ctx.fillStyle = "rgba(28,36,54,0.92)";
  ctx.fillRect(0, INV_Y, CFG.W, CFG.H - INV_Y);
  ctx.fillStyle = "#c9a35c";
  ctx.fillRect(0, INV_Y, CFG.W, 3);
  text(ctx, "Inventory", 20, INV_Y + 40, 16, "#cbbd97");
  const items = s.inv.length ? s.inv : ["key", "oil"];
  items.forEach((item, i) => {
    const x = 140 + i * 92;
    const y = INV_Y + 40;
    const selected = s.selectedItem === item;
    ctx.fillStyle = selected ? "#3f7d7a" : "#2e3a4e";
    rr(ctx, x - 40, y - 28, 80, 56, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? "#f0c96a" : "#c9a35c";
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x - 40, y - 28, 80, 56, 8);
    ctx.stroke();
    drawItemIcon(ctx, item, x, y - 2, 1);
    text(ctx, CFG.ITEMS[item].name, x, y + 22, 11, "#f4e8c8", "center");
  });
  if (!s.inv.length) {
    text(ctx, "(empty — look around the cottage)", 150, INV_Y + 40, 15, "#8a8578");
  }
  // selected-item hint
  if (s.selectedItem) {
    text(ctx, CFG.ITEMS[s.selectedItem].name + " selected — click a hotspot to use it", 1080, INV_Y + 40, 14, "#f0c96a", "center");
  }
}

function drawDialogue(ctx, s) {
  // The thought box only shows while its line is fresh; a dialogue stays
  // until the player answers or leaves. Clicking the thought box dismisses
  // it, so hotspots beneath it stay reachable. The box is sized to its
  // choices so no line is ever clipped.
  if (!s.dialogue && !s.thoughtFresh) return;
  let speaker = null;
  let body = null;
  let choices = null;
  if (s.dialogue) {
    const tree = DIALOGUE[s.dialogue.tree];
    const node = tree.nodes[s.dialogue.node];
    if (node) {
      speaker = node.s;
      body = node.t;
      choices = node.c;
    }
  } else if (s.thought) {
    speaker = "Mira";
    body = s.thought;
  }
  if (!body) return;
  const bx = 190;
  const by = 440;
  const bw = 900;
  const bh = choices ? 88 + choices.length * 20 + 12 : 132;
  ctx.fillStyle = "rgba(28,36,54,0.95)";
  rr(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = "#c9a35c";
  ctx.lineWidth = 2;
  rr(ctx, bx, by, bw, bh, 12);
  ctx.stroke();
  text(ctx, speaker, bx + 24, by + 24, 17, "#f0c96a");
  wrapText(ctx, body, bx + 24, by + 44, bw - 48, 18, "#f4e8c8", 24);
  if (choices) {
    choices.forEach((c, i) => {
      text(ctx, (i + 1) + ". " + c.t, bx + 24, by + 104 + i * 20, 16, "#cbbd97");
    });
  }
}

function drawJournal(ctx, s) {
  ctx.fillStyle = "rgba(20,24,40,0.75)";
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.fillStyle = "#232c42";
  rr(ctx, 340, 90, 600, 480, 12);
  ctx.fill();
  ctx.strokeStyle = "#c9a35c";
  ctx.lineWidth = 2;
  rr(ctx, 340, 90, 600, 480, 12);
  ctx.stroke();
  text(ctx, "Mira's Journal", 640, 130, 24, "#f0c96a", "center");
  const lines = s.journal.slice(-14);
  lines.forEach((l, i) => {
    wrapText(ctx, "• " + l, 370, 160 + i * 28, 540, 15, "#f4e8c8", 20);
  });
  text(ctx, "Press J or click anywhere to close", 640, 540, 15, "#cbbd97", "center");
}

function drawEnding(ctx, s) {
  // Dawn breaks over the scene first: a warm wash, then the dim veil.
  const wash = ctx.createLinearGradient(0, 0, 0, CFG.H);
  wash.addColorStop(0, "rgba(255,190,100,0.18)");
  wash.addColorStop(1, "rgba(255,140,60,0.4)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  if (s.flags.lampLit) {
    const glow = ctx.createRadialGradient(835, 260, 10, 835, 260, 420);
    glow.addColorStop(0, "rgba(255,220,120,0.55)");
    glow.addColorStop(1, "rgba(255,220,120,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(400, 0, 900, 640);
  }
  ctx.fillStyle = "rgba(20,24,40,0.55)";
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  const titles = {
    bright: "Bright Dawn",
    dim: "Dim Dawn",
    secret: "The Star-Chart",
    dawn: "The Fleet Sailed On",
  };
  const bodies = {
    bright: "The lamp burns with all five gears turning — the fleet sees the light and comes home. Mira did it.",
    dim: "The lamp burns, but the gears are missing — a dim dawn, and a fleet that must guess the way. Some light is better than none.",
    secret: "Five gears, one bell, and the tower shows Mira the star-chart — the sky as it was the night the light first burned. The fleet comes home under a golden sky.",
    dawn: "Dawn broke with the lamp still dark. The fleet turned back to sea. The night can be tried again — the tower remembers nothing, but Mira does.",
  };
  text(ctx, titles[s.ending], 640, 260, 44, "#f0c96a", "center");
  wrapText(ctx, bodies[s.ending], 340, 320, 600, 20, "#f4e8c8", 28);
  text(ctx, "Gears " + gearsFound(s) + "/5 · Puzzles " + puzzlesSolved(s) + "/7 · " + s.actions + " actions", 640, 480, 17, "#cbbd97", "center");
  if (s.ending === "dawn") text(ctx, "Press R to try the night again", 640, 530, 17, "#f0c96a", "center");
}

function drawPaused(ctx) {
  ctx.fillStyle = "rgba(20,24,40,0.7)";
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  text(ctx, "Paused", 640, 340, 40, "#f4e8c8", "center");
  text(ctx, "Press Esc to continue", 640, 400, 18, "#cbbd97", "center");
}

// ------------------------------------------------------------------ main draw
export function draw(ctx, s, ui) {
  ctx.clearRect(0, 0, CFG.W, CFG.H);
  paintRoom(ctx, s);
  drawHotspots(ctx, s, ui);
  drawTopBar(ctx, s, ui);
  drawInventory(ctx, s, ui);
  // No thought or dialogue box over an ending: the ending is the last word.
  if (!s.ending) drawDialogue(ctx, s);
  if (s.showJournal) drawJournal(ctx, s);
  if (s.paused) drawPaused(ctx);
  if (s.ending) drawEnding(ctx, s);
}
