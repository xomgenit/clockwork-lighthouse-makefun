// The Clockwork Lighthouse — world data and rules (no drawing here).
// Every hotspot, item, puzzle and dialogue hook lives in this file.
import { CFG } from "./config.js";
import { DIALOGUE } from "./dialogue.js";

// ------------------------------------------------------------------ rooms
// Hotspot rects are in 1280x720 logical pixels. The HUD occupies y 0..56
// (top bar) and y 640..720 (inventory); hotspots stay between them.
export const ROOMS = {
  cottage: {
    name: "Keeper's Cottage",
    hotspots: [
      { id: "mat", x: 170, y: 520, w: 170, h: 64, label: "Worn Mat" },
      { id: "hearth", x: 960, y: 360, w: 150, h: 180, label: "Hearth" },
      { id: "lanternHook", x: 600, y: 140, w: 100, h: 120, label: "Lantern Hook" },
      { id: "coatPeg", x: 400, y: 190, w: 90, h: 130, label: "Coat Peg" },
      { id: "door", x: 52, y: 290, w: 118, h: 250, label: "Lighthouse Door" },
      { id: "gearSpot", x: 1050, y: 566, w: 64, h: 54, label: "Loose Floorboard" },
      { id: "bram", x: 700, y: 320, w: 130, h: 220, label: "Old Bram" },
      { id: "window", x: 1040, y: 110, w: 170, h: 140, label: "Storm Window" },
    ],
  },
  base: {
    name: "Lighthouse Base",
    hotspots: [
      { id: "stairs", x: 1040, y: 190, w: 130, h: 310, label: "Spiral Stairs" },
      { id: "oilBarrel", x: 170, y: 420, w: 120, h: 140, label: "Oil Barrel" },
      { id: "gearBox", x: 420, y: 420, w: 140, h: 120, label: "Gear Box" },
      { id: "chartTable", x: 640, y: 410, w: 190, h: 130, label: "Chart Table" },
      { id: "cliffDoor", x: 1150, y: 290, w: 100, h: 250, label: "Cliff Door" },
      { id: "clockFace", x: 540, y: 110, w: 130, h: 130, label: "Clock Face" },
      { id: "gearSpot", x: 940, y: 566, w: 64, h: 54, label: "Cracked Flagstone" },
      { id: "cottageDoor", x: 52, y: 290, w: 118, h: 250, label: "Cottage Door" },
    ],
  },
  lamp: {
    name: "Lamp Room",
    hotspots: [
      { id: "lens", x: 520, y: 110, w: 250, h: 210, label: "Great Lens" },
      { id: "winch", x: 170, y: 330, w: 160, h: 150, label: "Winch" },
      { id: "crankSocket", x: 890, y: 330, w: 130, h: 130, label: "Clockwork Socket" },
      { id: "lampHousing", x: 750, y: 170, w: 170, h: 190, label: "Lamp Housing" },
      { id: "gearSpot", x: 1120, y: 566, w: 64, h: 54, label: "Behind the Lens Frame" },
      { id: "stairsDown", x: 52, y: 400, w: 118, h: 150, label: "Stairs Down" },
      { id: "seaWindow", x: 140, y: 110, w: 160, h: 130, label: "Sea Window" },
    ],
  },
  cliff: {
    name: "Cliff Path",
    hotspots: [
      { id: "gullNest", x: 840, y: 290, w: 160, h: 120, label: "Gull Nest" },
      { id: "ropeCoil", x: 240, y: 500, w: 120, h: 80, label: "Rope Coil" },
      { id: "caveMouth", x: 1100, y: 370, w: 130, h: 190, label: "Cave Mouth" },
      { id: "gearSpot", x: 500, y: 580, w: 64, h: 54, label: "Under a Flat Stone" },
      { id: "cliffEdge", x: 60, y: 190, w: 210, h: 150, label: "Cliff Edge" },
      { id: "baseDoor", x: 52, y: 430, w: 118, h: 140, label: "Back Inside" },
    ],
  },
  cave: {
    name: "Tide Cave",
    hotspots: [
      { id: "tidePool", x: 340, y: 370, w: 230, h: 80, label: "Tide Pool" },
      { id: "ghostBell", x: 800, y: 190, w: 120, h: 140, label: "Ghost Bell" },
      { id: "ghost", x: 590, y: 270, w: 140, h: 230, label: "Tide Ghost" },
      { id: "gearSpot", x: 140, y: 560, w: 64, h: 54, label: "In the Rock Pool" },
      { id: "caveExit", x: 1150, y: 400, w: 100, h: 160, label: "Back to the Cliff" },
    ],
  },
};

// Exits: hotspot id -> destination room (checked by moveTo).
const EXITS = {
  door: "base",
  cottageDoor: "cottage",
  stairs: "lamp",
  stairsDown: "base",
  cliffDoor: "cliff",
  baseDoor: "base",
  caveMouth: "cave",
  caveExit: "cliff",
};

// Adjacent rooms: the only moves the tower allows.
const ADJACENT = {
  cottage: ["base"],
  base: ["cottage", "lamp", "cliff"],
  lamp: ["base"],
  cliff: ["base", "cave"],
  cave: ["cliff"],
};

// ------------------------------------------------------------------ state
export function newGame(seed) {
  return {
    seed,
    room: "cottage",
    actions: 0,
    minutesLeft: CFG.DAWN_MINUTES,
    inv: [],
    flags: {
      keyFound: false,
      doorUnlocked: false,
      lanternTaken: false,
      oilFilled: false,
      lanternFilled: false,
      lanternLit: false,
      cogTaken: false,
      winchCog: false,
      winchFixed: false,
      clothTaken: false,
      clothWet: false,
      lensClean: false,
      chartTaken: false,
      chartRead: false,
      caveEntered: false,
      featherTaken: false,
      crankGot: false,
      clockWound: false,
      lampLit: false,
      bellRung: false,
      ropeTaken: false,
    },
    gears: { cottage: false, base: false, lamp: false, cliff: false, cave: false },
    dialogue: null, // { tree, node }
    thought: "The lamp died at dusk. The dawn fleet arrives in six hours — relight it, Mira.",
    thoughtFresh: true, // the thought box shows while its line is fresh
    journal: ["Dusk. The great lamp is dead. The fleet comes at dawn."],
    hintTier: 0,
    ending: null, // 'bright' | 'dim' | 'secret' | 'dawn'
    paused: false,
    showJournal: false,
    hover: null,
    focusIdx: 0,
    selectedItem: null,
    log: [], // plain event log for the autotest
  };
}

export function minutesLeft(s) {
  return Math.max(0, CFG.DAWN_MINUTES - s.actions * CFG.ACTION_MINUTES);
}

export function tidePhase(s) {
  const phase = Math.floor(s.actions / CFG.TIDE_PHASE_ACTIONS) % 4;
  return CFG.TIDE_PHASES[phase];
}

export function tideLow(s) {
  return tidePhase(s) === "low";
}

export function gearsFound(s) {
  return CFG.GEAR_ROOMS.filter((r) => s.gears[r]).length;
}

const PUZZLE_FLAGS = [
  "doorUnlocked",
  "lanternLit",
  "winchFixed",
  "lensClean",
  "caveEntered",
  "crankGot",
  "lampLit",
];

export function puzzlesSolved(s) {
  return PUZZLE_FLAGS.filter((f) => s.flags[f]).length;
}

export function currentPuzzle(s) {
  for (let i = 0; i < PUZZLE_FLAGS.length; i++) {
    if (!s.flags[PUZZLE_FLAGS[i]]) return i;
  }
  return PUZZLE_FLAGS.length;
}

export const HINTS = [
  ["Something small is hiding in the cottage.", "Look under the mat by the door.", "The Brass Key is under the mat — take it, then use it on the lighthouse door."],
  ["The lamp needs a light of its own first.", "Fill the Storm Lantern with oil from the barrel, then light it at the hearth.", "Use the Oil Can on the Oil Barrel, then the can on the lantern, then the lantern on the hearth."],
  ["The winch is missing parts.", "A cogwheel and a rope would make it turn again.", "Put the Cogwheel on the winch, then the Rope on the winch."],
  ["The great lens is filmed with salt.", "A damp cloth would wipe it clear.", "Wet the Lens Cloth in the tide pool, then use it on the lens."],
  ["The cave only opens at low tide.", "The Tide Chart on the chart table knows the hours.", "Read the Tide Chart, then watch the dial — enter the cave when it reads low."],
  ["Pip the gull wants something soft — or shiny.", "A gull feather is the currency of gulls.", "Give the Gull Feather to Pip at the nest and he will trade you the crank."],
  ["Everything must be ready before the lamp will catch.", "Lantern lit, lens clean, winch fixed, clockwork wound — in that order.", "Wind the clockwork with the crank, then use the lit lantern on the lamp housing."],
];

export function hintFor(s) {
  const p = currentPuzzle(s);
  if (p >= HINTS.length) return "The lamp is lit. Dawn is coming — see how it breaks.";
  return HINTS[p][Math.min(s.hintTier, 2)];
}

function spendTime(s) {
  s.actions += 1;
  s.minutesLeft = minutesLeft(s);
  if (s.minutesLeft <= 0 && !s.flags.lampLit && !s.ending) {
    s.ending = "dawn";
    s.log.push("ending:dawn");
  }
}

function log(s, entry) {
  s.journal.push(entry);
  s.log.push(entry);
}

function give(s, item) {
  if (!s.inv.includes(item)) s.inv.push(item);
}

function has(s, item) {
  return s.inv.includes(item);
}

// ------------------------------------------------------------------ examine
export function examine(s, hotspotId) {
  if (s.ending) return { line: "The story is over. The dawn has decided." };
  if (s.paused) return { line: "" };
  const room = s.room;
  if (!ROOMS[room].hotspots.some((h) => h.id === hotspotId)) {
    return { line: "That is not here." };
  }
  let line = "";
  const takeGear = () => {
    if (!s.gears[room]) {
      s.gears[room] = true;
      line = "Something brass glints here — a gear! " + gearsFound(s) + " of 5 found.";
      log(s, "Found a brass gear in the " + ROOMS[room].name + " (" + gearsFound(s) + "/5).");
    } else {
      line = "Nothing left glinting here.";
    }
  };
  switch (room + ":" + hotspotId) {
    case "cottage:mat":
      if (!s.flags.keyFound) {
        s.flags.keyFound = true;
        give(s, "key");
        line = "Under the mat — the Brass Key! Bram always did hide it in the obvious place.";
        log(s, "Found the Brass Key under the mat.");
      } else line = "The mat. Flat, worn, and now keyless.";
      break;
    case "cottage:hearth":
      if (!has(s, "oil")) {
        give(s, "oil");
        line = "By the hearth stands the Oil Can, heavy with lamp oil. You take it.";
        log(s, "Took the Oil Can.");
      } else line = "The hearth burns low. A flint striker rests by the stones — enough to light a lantern.";
      break;
    case "cottage:lanternHook":
      if (!s.flags.lanternTaken) {
        s.flags.lanternTaken = true;
        give(s, "lantern");
        line = "You lift the Storm Lantern from its hook. Heavy, brass, and empty.";
        log(s, "Took the Storm Lantern.");
      } else line = "The empty hook sways a little in the draught.";
      break;
    case "cottage:coatPeg":
      if (!s.flags.clothTaken) {
        s.flags.clothTaken = true;
        give(s, "cloth");
        line = "A clean Lens Cloth hangs on the peg, folded the way Bram likes it.";
        log(s, "Took the Lens Cloth.");
      } else line = "The peg holds only Bram's old coat now.";
      break;
    case "cottage:door":
      line = s.flags.doorUnlocked
        ? "The lighthouse door stands open to the stairwell."
        : "Locked. The lighthouse door wants its key.";
      break;
    case "cottage:window":
      line = "Rain hammers the glass. Somewhere out there, the fleet is waiting for a light.";
      break;
    case "cottage:bram":
      return talkTo(s, "bram");
    case "base:oilBarrel":
      line = "Lamp oil, thick and dark. The barrel is three-quarters full.";
      break;
    case "base:gearBox":
      if (!s.flags.cogTaken) {
        s.flags.cogTaken = true;
        give(s, "cog");
        line = "In the gear box — a spare Cogwheel, still greased.";
        log(s, "Found a Cogwheel in the gear box.");
      } else line = "The gear box holds only rags and old grease.";
      break;
    case "base:chartTable":
      if (!s.flags.chartTaken) {
        s.flags.chartTaken = true;
        give(s, "chart");
        line = "The Tide Chart, inked in Bram's hand. Take it — and read it.";
        log(s, "Took the Tide Chart.");
      } else line = "The chart table: brass dividers, a pencil, and salt stains.";
      break;
    case "base:clockFace":
      line = "The tower clock ticks toward dawn. " + s.minutesLeft + " minutes of night remain.";
      break;
    case "base:stairs":
      line = "The spiral stairs climb to the Lamp Room.";
      break;
    case "base:cliffDoor":
      line = "The cliff door — out to the wind and the gulls.";
      break;
    case "base:cottageDoor":
      line = "Back to the cottage, where it is warm.";
      break;
    case "lamp:lens":
      line = s.flags.lensClean
        ? "The great lens shines like a held moonbeam."
        : "The great lens is filmed with salt spray. No light could pass through this.";
      break;
    case "lamp:winch":
      line = s.flags.winchFixed
        ? "The winch turns smoothly now, rope and cogwheel in place."
        : "The winch is seized. Its cogwheel is gone and the rope has rotted away.";
      break;
    case "lamp:crankSocket":
      line = s.flags.clockWound
        ? "The clockwork hums, wound and ready."
        : "The clockwork socket waits for its crank.";
      break;
    case "lamp:lampHousing":
      line = s.flags.lampLit
        ? "The lamp burns — a star nailed to the tower."
        : "The lamp housing is raised and dark. It needs a lit lantern's flame.";
      break;
    case "lamp:seaWindow":
      line = "Through the glass: black sea, white foam, and no lights at all.";
      break;
    case "lamp:stairsDown":
      line = "Down to the base of the tower.";
      break;
    case "cliff:gullNest":
      if (!s.flags.featherTaken) {
        s.flags.featherTaken = true;
        give(s, "feather");
        line = "Pip hops aside with a squawk, and there it is — a perfect Gull Feather.";
        log(s, "Found a Gull Feather at the nest.");
      } else line = "Pip's nest: twigs, string, and one very proud gull.";
      break;
    case "cliff:ropeCoil":
      if (!s.flags.ropeTaken) {
        s.flags.ropeTaken = true;
        give(s, "rope");
        line = "A coil of good rope, dry under the overhang.";
        log(s, "Took a coil of Rope.");
      } else line = "The overhang is empty now.";
      break;
    case "cliff:caveMouth":
      line = tideLow(s)
        ? "The cave mouth gapes open — the tide is low enough to enter."
        : "The cave mouth is full of churning water. The tide is " + tidePhase(s) + " — not yet.";
      break;
    case "cliff:cliffEdge":
      line = "The cliff drops to the sea. The fleet's lanterns are out there, waiting.";
      break;
    case "cliff:baseDoor":
      line = "Back inside, out of the wind.";
      break;
    case "cave:tidePool":
      line = "A still pool of rainwater, clear as glass, caught in the rock above the tide line.";
      break;
    case "cave:ghostBell":
      line = "An old ship's bell, green with age. It looks like it wants to be rung.";
      break;
    case "cave:ghost":
      return talkTo(s, "ghost");
    case "cave:caveExit":
      line = "The way back out to the cliff path.";
      break;
    default:
      if (hotspotId === "gearSpot") {
        takeGear();
      } else {
        line = "Nothing much to see here.";
      }
  }
  if (line) {
    s.thought = line;
    s.thoughtFresh = true;
    spendTime(s);
  }
  return { line };
}

// ------------------------------------------------------------------ use item
export function useItemOn(s, item, hotspotId) {
  if (s.ending) return { line: "The story is over. The dawn has decided." };
  if (s.paused) return { line: "" };
  if (!has(s, item)) return { line: "You do not have that." };
  // "lantern" is a carried item, usable anywhere; anything else must be here.
  if (hotspotId !== "lantern" && !ROOMS[s.room].hotspots.some((h) => h.id === hotspotId)) {
    return { line: "That is not here." };
  }
  const key = item + ":" + hotspotId;
  let line = "";
  switch (key) {
    case "key:door":
      if (!s.flags.doorUnlocked) {
        s.flags.doorUnlocked = true;
        line = "The key turns with a brass click. The lighthouse door swings open.";
        log(s, "Unlocked the lighthouse door (puzzle 1/7).");
      } else line = "Already unlocked.";
      break;
    case "oil:oilBarrel":
      if (!s.flags.oilFilled) {
        s.flags.oilFilled = true;
        line = "You fill the Oil Can to the brim. It sloshes, heavy and promising.";
        log(s, "Filled the Oil Can.");
      } else line = "The can is already full.";
      break;
    case "oil:lantern":
      if (!s.flags.oilFilled) {
        line = "The can is empty. Fill it at the Oil Barrel first.";
      } else if (!s.flags.lanternFilled) {
        s.flags.lanternFilled = true;
        line = "You pour the oil into the Storm Lantern. It is ready to light at the hearth.";
        log(s, "Filled the Storm Lantern with oil.");
      } else line = "The lantern is already full of oil.";
      break;
    case "lantern:hearth":
      if (s.flags.lanternFilled && !s.flags.lanternLit) {
        s.flags.lanternLit = true;
        line = "The flint catches — the Storm Lantern blooms with warm light. Puzzle 2 solved.";
        log(s, "Lit the Storm Lantern (puzzle 2/7).");
      } else if (!s.flags.lanternFilled) {
        line = "The lantern is empty. Fill it with oil first.";
      } else line = "The lantern already burns bright.";
      break;
    case "cog:winch":
      if (!s.flags.winchCog) {
        s.flags.winchCog = true;
        line = "The Cogwheel seats into the winch with a satisfying clunk. Now it needs rope.";
      } else line = "The cogwheel is already in place.";
      break;
    case "rope:winch":
      if (s.flags.winchCog && !s.flags.winchFixed) {
        s.flags.winchFixed = true;
        line = "You thread the rope through the winch and pull — it turns! The housing can rise now. Puzzle 3 solved.";
        log(s, "Repaired the winch (puzzle 3/7).");
      } else if (!s.flags.winchCog) {
        line = "Rope alone will not fix it. The winch is missing its cogwheel.";
      } else line = "The winch is already repaired.";
      break;
    case "cloth:tidePool":
      if (!s.flags.clothWet) {
        s.flags.clothWet = true;
        line = "You dip the Lens Cloth in the rainwater pool. It comes out dripping and clean.";
      } else line = "The cloth is already wet.";
      break;
    case "cloth:lens":
      if (s.flags.clothWet && !s.flags.lensClean) {
        s.flags.lensClean = true;
        line = "You wipe the great lens in slow circles until it shines. Puzzle 4 solved.";
        log(s, "Cleaned the great lens (puzzle 4/7).");
      } else if (!s.flags.clothWet) {
        line = "A dry cloth would only smear the salt. Wet it in the tide pool first.";
      } else line = "The lens already shines.";
      break;
    case "chart:chartTable":
      if (!s.flags.chartRead) {
        s.flags.chartRead = true;
        line = "The chart says: low tide holds two turns in eight. Watch the dial — when it reads LOW, the cave is open.";
        log(s, "Read the Tide Chart: low tide two turns in eight.");
      } else line = "Low tide, two turns in eight. The dial tells the rest.";
      break;
    case "feather:gullNest":
      if (!s.flags.crankGot) {
        s.flags.crankGot = true;
        s.inv = s.inv.filter((i) => i !== "feather");
        give(s, "crank");
        line = "Pip snatches the feather, does a delighted loop, and drops the Music-Box Crank at your feet. Puzzle 6 solved.";
        log(s, "Traded the feather for the Music-Box Crank (puzzle 6/7).");
      } else line = "Pip is already paid.";
      break;
    case "crank:crankSocket":
      if (!s.flags.clockWound) {
        s.flags.clockWound = true;
        line = "You fit the crank and wind. Click-click-click — the clockwork wakes and hums.";
        log(s, "Wound the clockwork.");
      } else line = "The clockwork is already wound.";
      break;
    case "lantern:lampHousing":
      if (!s.flags.lanternLit) line = "The lantern is dark. Light it at the hearth first.";
      else if (!s.flags.lensClean) line = "The lens is still filmed with salt — the light would scatter. Clean it first.";
      else if (!s.flags.winchFixed) line = "The housing cannot rise — the winch is still broken.";
      else if (!s.flags.clockWound) line = "The clockwork is unwound. Wind it with the crank first.";
      else if (!s.flags.lampLit) {
        s.flags.lampLit = true;
        line = "You touch the lantern's flame to the housing — and the great lamp wakes. Puzzle 7 solved.";
        log(s, "Lit the great lamp (puzzle 7/7).");
      } else line = "The lamp already burns.";
      break;
    default:
      line = useFallback(s, item, hotspotId);
  }
  if (line) {
    s.thought = line;
    s.thoughtFresh = true;
    spendTime(s);
  }
  checkEnding(s);
  return { line };
}

function useFallback(s, item, hotspotId) {
  const itemName = CFG.ITEMS[item] ? CFG.ITEMS[item].name : item;
  const spot = ROOMS[s.room].hotspots.find((h) => h.id === hotspotId);
  const spotName = spot ? spot.label : hotspotId;
  const hints = [
    "The " + itemName + " does nothing useful on the " + spotName + ".",
    "No — the " + itemName + " belongs somewhere else.",
    "Mira shakes her head: not the " + itemName + " here.",
  ];
  return hints[s.actions % hints.length];
}

// ------------------------------------------------------------------ movement
export function moveTo(s, roomId) {
  if (s.ending) return { line: "The story is over. The dawn has decided." };
  if (s.paused) return { line: "" };
  if (roomId === s.room) return { line: "" };
  if (!ADJACENT[s.room].includes(roomId)) {
    return { line: "You cannot get there from here." };
  }
  if (roomId === "base" && s.room === "cottage" && !s.flags.doorUnlocked) {
    return { line: "The lighthouse door is locked. It wants its key." };
  }
  if (roomId === "cave") {
    if (!tideLow(s)) {
      return { line: "The cave mouth is full of churning water. The tide is " + tidePhase(s) + " — come back at low tide." };
    }
    if (!s.flags.caveEntered) {
      s.flags.caveEntered = true;
      log(s, "Entered the Tide Cave at low tide (puzzle 5/7).");
    }
  }
  s.room = roomId;
  s.dialogue = null;
  s.selectedItem = null;
  s.focusIdx = 0;
  const msg = "You step into the " + ROOMS[roomId].name + ".";
  s.thought = msg;
  s.thoughtFresh = true;
  spendTime(s);
  return { line: msg };
}

// ------------------------------------------------------------------ dialogue
export function talkTo(s, who) {
  if (s.ending) return { line: "The story is over. The dawn has decided." };
  const tree = DIALOGUE[who];
  if (!tree) return { line: "" };
  let start = tree.start;
  // Bram's greeting changes with progress.
  if (who === "bram") {
    if (s.flags.lampLit) start = "bram_lamp";
    else if (s.flags.winchFixed) start = "bram_winch";
    else if (s.flags.doorUnlocked) start = "bram_door";
  }
  s.dialogue = { tree: who, node: start };
  spendTime(s);
  return { line: "" };
}

export function chooseDialogue(s, idx) {
  if (!s.dialogue) return { line: "" };
  const tree = DIALOGUE[s.dialogue.tree];
  const node = tree.nodes[s.dialogue.node];
  // Dialogue nodes carry their choices in `c`, each with `n` = next node
  // (null ends the conversation). See dialogue.js.
  if (!node || !node.c || idx < 0 || idx >= node.c.length) return { line: "" };
  const choice = node.c[idx];
  if (choice.requires && !s.flags[choice.requires] && !has(s, choice.requires)) {
    return { line: "Mira cannot say that yet." };
  }
  if (choice.effect) applyEffect(s, choice.effect);
  if (choice.n === null) {
    s.dialogue = null;
    s.thought = "The conversation ends. The tower ticks on.";
    s.thoughtFresh = true;
  } else {
    s.dialogue.node = choice.n;
  }
  spendTime(s);
  return { line: "" };
}

function applyEffect(s, effect) {
  if (effect === "trade_feather") {
    if (has(s, "feather") && !s.flags.crankGot) {
      s.flags.crankGot = true;
      s.inv = s.inv.filter((i) => i !== "feather");
      give(s, "crank");
      log(s, "Traded the feather for the Music-Box Crank (puzzle 6/7).");
    }
  }
  if (effect === "ring_bell_hint") {
    log(s, "The ghost spoke of the bell: ring it when all five gears are found.");
  }
  if (effect === "log_tide") {
    s.flags.chartRead = true;
    log(s, "Bram on the tides: low tide holds two turns in eight.");
  }
}

// ------------------------------------------------------------------ endings
export function checkEnding(s) {
  if (s.ending) return s.ending;
  if (s.flags.lampLit) {
    if (gearsFound(s) === 5 && s.flags.bellRung) s.ending = "secret";
    else if (gearsFound(s) === 5) s.ending = "bright";
    else s.ending = "dim";
    s.log.push("ending:" + s.ending);
  }
  return s.ending;
}

export function ringBell(s) {
  if (s.ending) return { line: "The story is over." };
  if (s.room !== "cave") return { line: "No bell here." };
  if (!s.flags.bellRung) {
    s.flags.bellRung = true;
    log(s, "Rang the ghost bell. Something in the tower answered.");
    const msg = "You ring the ghost bell. Its note rolls through the stone — and somewhere above, the tower answers with a chord of its own.";
    s.thought = msg;
    s.thoughtFresh = true;
    spendTime(s);
    return { line: msg };
  }
  return { line: "The bell's note fades. The tower is listening." };
}

export function stateHash(s) {
  const core = {
    room: s.room,
    actions: s.actions,
    inv: s.inv.slice().sort(),
    flags: s.flags,
    gears: s.gears,
    ending: s.ending,
  };
  let h = 2166136261;
  const str = JSON.stringify(core);
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

// Wait one turn: watch the tide, listen to the tower. Costs five minutes.
export function wait(s) {
  if (s.ending) return { line: "The story is over." };
  if (s.paused) return { line: "" };
  s.thought = "Mira waits. The tide is " + tidePhase(s) + "; the tower ticks.";
  s.thoughtFresh = true;
  spendTime(s);
  return { line: s.thought };
}

// One entry point for a plain click on a hotspot: exits move, the bell rings,
// talk hotspots open dialogue, everything else is examined.
export function activateHotspot(s, hotspotId) {
  if (EXITS[hotspotId]) return moveTo(s, EXITS[hotspotId]);
  if (hotspotId === "ghostBell") return ringBell(s);
  if (hotspotId === "bram") return talkTo(s, "bram");
  if (hotspotId === "ghost") return talkTo(s, "ghost");
  return examine(s, hotspotId);
}

// Hotspots visible right now (gear spots vanish once their gear is taken).
export function visibleHotspots(s) {
  return ROOMS[s.room].hotspots.filter((h) => {
    if (h.id === "gearSpot") return !s.gears[s.room];
    if (h.id === "lanternHook") return true;
    return true;
  });
}
