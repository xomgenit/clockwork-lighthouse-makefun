// The Clockwork Lighthouse — mouse + keyboard input (no rules here).
import { CFG } from "./config.js";
import { visibleHotspots, activateHotspot, useItemOn, chooseDialogue, hintFor, newGame } from "./world.js";
import { DIALOGUE } from "./dialogue.js";
import { AudioFX } from "./audio.js";

const TOP = 56;
const INV_Y = 640;

// Dialogue box geometry must match render.js exactly.
const DIALOG = { x: 190, y: 440, w: 900, h: 176 };
const HINT_BTN = { x: 1072, y: 10, w: 88, h: 36 };
const JOURNAL_BTN = { x: 1168, y: 10, w: 90, h: 36 };

function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CFG.W,
    y: ((clientY - rect.top) / rect.height) * CFG.H,
  };
}

function hotspotAt(s, px, py) {
  for (const h of visibleHotspots(s)) {
    if (inRect(px, py, h)) return h;
  }
  return null;
}

function inventoryAt(s, px, py) {
  if (py < INV_Y + 12 || py > INV_Y + 68) return null;
  const items = s.inv.length ? s.inv : [];
  for (let i = 0; i < items.length; i++) {
    const x = 140 + i * 92;
    if (px >= x - 40 && px <= x + 40) return items[i];
  }
  return null;
}

function choiceAt(s, px, py) {
  if (!s.dialogue) return -1;
  const tree = DIALOGUE[s.dialogue.tree];
  const node = tree.nodes[s.dialogue.node];
  if (!node || !node.c) return -1;
  for (let i = 0; i < node.c.length; i++) {
    // Choice text is centred at DIALOG.y + 104 + i*20 (render.js).
    const cy = DIALOG.y + 104 + i * 20;
    if (px >= DIALOG.x + 24 && px <= DIALOG.x + DIALOG.w - 24 && py >= cy - 10 && py <= cy + 10) return i;
  }
  return -1;
}

// Bind all input to the canvas. `game` is { state, ui, refresh() }.
export function bindInput(canvas, game) {
  const s = () => game.state;
  const ui = () => game.ui;

  function clickHotspot(h) {
    const st = s();
    if (st.selectedItem) {
      const item = st.selectedItem;
      st.selectedItem = null;
      useItemOn(st, item, h.id);
      AudioFX.click();
    } else {
      activateHotspot(st, h.id);
      AudioFX.click();
    }
    game.refresh();
  }

  canvas.addEventListener("mousemove", (e) => {
    const p = toLogical(canvas, e.clientX, e.clientY);
    const st = s();
    ui().hover = null;
    if (inRect(p.x, p.y, HINT_BTN)) ui().hover = "hint";
    else if (inRect(p.x, p.y, JOURNAL_BTN)) ui().hover = "journal";
    else {
      const h = hotspotAt(st, p.x, p.y);
      if (h) ui().hover = h.id;
    }
    game.refresh();
  });

  canvas.addEventListener("mouseleave", () => {
    ui().hover = null;
    game.refresh();
  });

  canvas.addEventListener("click", (e) => {
    const p = toLogical(canvas, e.clientX, e.clientY);
    const st = s();
    if (st.showJournal) {
      st.showJournal = false;
      game.refresh();
      return;
    }
    if (st.paused) {
      st.paused = false;
      game.refresh();
      return;
    }
    if (st.ending) return;
    if (inRect(p.x, p.y, HINT_BTN)) {
      st.thought = hintFor(st);
      st.thoughtFresh = true;
      st.hintTier = Math.min(st.hintTier + 1, 2);
      AudioFX.chime();
      game.refresh();
      return;
    }
    if (inRect(p.x, p.y, JOURNAL_BTN)) {
      st.showJournal = true;
      AudioFX.click();
      game.refresh();
      return;
    }
    if (st.dialogue) {
      const idx = choiceAt(st, p.x, p.y);
      if (idx >= 0) {
        chooseDialogue(st, idx);
        AudioFX.click();
        game.refresh();
      }
      return;
    }
    if (st.thoughtFresh && inRect(p.x, p.y, { x: DIALOG.x, y: DIALOG.y, w: DIALOG.w, h: 132 })) {
      st.thoughtFresh = false;
      game.refresh();
      return;
    }
    const item = inventoryAt(st, p.x, p.y);
    if (item) {
      st.selectedItem = st.selectedItem === item ? null : item;
      AudioFX.click();
      game.refresh();
      return;
    }
    const h = hotspotAt(st, p.x, p.y);
    if (h) {
      clickHotspot(h);
      return;
    }
    // Clicked empty space: dismiss a stale thought line.
    if (st.thoughtFresh) {
      st.thoughtFresh = false;
      game.refresh();
    }
  });

  window.addEventListener("keydown", (e) => {
    const st = s();
    if (e.key === "Escape") {
      if (st.showJournal) st.showJournal = false;
      else st.paused = !st.paused;
      game.refresh();
      return;
    }
    if (st.paused || st.showJournal) return;
    if (st.ending === "dawn" && (e.key === "r" || e.key === "R")) {
      game.state = newGame(st.seed);
      game.refresh();
      return;
    }
    if (st.ending) return;
    if (e.key === "h" || e.key === "H") {
      st.thought = hintFor(st);
      st.thoughtFresh = true;
      st.hintTier = Math.min(st.hintTier + 1, 2);
      game.refresh();
      return;
    }
    if (e.key === "j" || e.key === "J") {
      st.showJournal = !st.showJournal;
      game.refresh();
      return;
    }
    if (st.dialogue) {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 5) {
        const tree = DIALOGUE[st.dialogue.tree];
        const node = tree.nodes[st.dialogue.node];
        if (node && node.c && n <= node.c.length) {
          chooseDialogue(st, n - 1);
          AudioFX.click();
          game.refresh();
        }
      }
      return;
    }
    const spots = visibleHotspots(st);
    if (e.key === "Tab") {
      e.preventDefault();
      st.focusIdx = (st.focusIdx + 1) % Math.max(1, spots.length);
      ui().focusId = spots[st.focusIdx] ? spots[st.focusIdx].id : null;
      game.refresh();
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      st.focusIdx = (st.focusIdx + 1) % Math.max(1, spots.length);
      ui().focusId = spots[st.focusIdx] ? spots[st.focusIdx].id : null;
      game.refresh();
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      st.focusIdx = (st.focusIdx - 1 + spots.length) % Math.max(1, spots.length);
      ui().focusId = spots[st.focusIdx] ? spots[st.focusIdx].id : null;
      game.refresh();
      return;
    }
    if (e.key === "Enter") {
      const h = spots[st.focusIdx];
      if (h) clickHotspot(h);
      return;
    }
    if (e.key === "i" || e.key === "I") {
      if (st.selectedItem) {
        st.thought = "The " + CFG.ITEMS[st.selectedItem].name + " — click a hotspot to use it, or click it again to put it away.";
        st.thoughtFresh = true;
        game.refresh();
      }
    }
  });
}
