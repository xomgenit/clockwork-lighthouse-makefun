// The Clockwork Lighthouse — screenshot staging (?shot=1..4&seed=1).
// Each shot builds a fresh game, plays a fixed scripted sequence through
// the real world functions, and leaves a scene worth photographing.
// Nothing here reads the clock: the same seed always stages the same scene.
import { CFG } from "./config.js";
import {
  newGame,
  examine,
  useItemOn,
  moveTo,
  talkTo,
  wait,
  ringBell,
  tideLow,
} from "./world.js";

// Play the shared opening: key, oil can, lantern, fill, light, cog, cloth.
function opening(s) {
  examine(s, "mat"); // Brass Key
  examine(s, "hearth"); // Oil Can
  examine(s, "lanternHook"); // Storm Lantern
  examine(s, "coatPeg"); // Lens Cloth
  useItemOn(s, "key", "door");
  moveTo(s, "base");
  useItemOn(s, "oil", "oilBarrel");
  useItemOn(s, "oil", "lantern");
  moveTo(s, "cottage");
  useItemOn(s, "lantern", "hearth"); // lantern lit (puzzle 2)
  moveTo(s, "base");
  examine(s, "gearBox"); // Cogwheel
  examine(s, "chartTable"); // Tide Chart
}

// Wait (by watching the tide) until the tide reads low.
function waitForLowTide(s) {
  let guard = 0;
  while (!tideLow(s) && guard < 12) {
    wait(s);
    guard++;
  }
  return tideLow(s);
}

// Collect all five gears by visiting every room's gear spot.
// Caller must be standing on the cliff path; the route is fully connected.
function collectGears(s) {
  moveTo(s, "base");
  moveTo(s, "cottage");
  examine(s, "gearSpot");
  moveTo(s, "base");
  examine(s, "gearSpot");
  moveTo(s, "lamp");
  examine(s, "gearSpot");
  moveTo(s, "base");
  moveTo(s, "cliff");
  examine(s, "gearSpot");
  waitForLowTide(s);
  moveTo(s, "cave");
  examine(s, "gearSpot");
}

export function stageShot(n, seed) {
  const s = newGame(seed || CFG.SEED);
  if (n === 1) {
    // Keeper's Cottage: Mira + Old Bram, a dialogue line, key + oil in hand.
    examine(s, "mat");
    examine(s, "hearth");
    talkTo(s, "bram");
    return s;
  }
  if (n === 2) {
    // Lamp Room mid-puzzle: lens filmed, winch broken, cog + cloth in hand.
    opening(s);
    moveTo(s, "lamp");
    examine(s, "lens"); // leaves the salt-filmed thought line on screen
    return s;
  }
  if (n === 3) {
    // Tide Cave: tide dial + ghost, chart + rope in hand, ghost speaking.
    opening(s);
    moveTo(s, "cliff");
    examine(s, "ropeCoil"); // Rope
    waitForLowTide(s);
    moveTo(s, "cave");
    talkTo(s, "ghost");
    return s;
  }
  // Shot 4: the ending — lamp lit, dawn breaking, Bright Dawn, gears 5/5.
  solveGame(s, false);
  return s;
}

// Play the whole game through the real world functions. With secret=true,
// ring the ghost bell with all five gears before lighting the lamp.
// With collect=false, skip the gear hunt (the Dim Dawn path).
export function solveGame(s, secret, collect = true) {
  opening(s);
  moveTo(s, "lamp");
  useItemOn(s, "cog", "winch"); // cogwheel seated
  // Fetch the rope from the cliff path.
  moveTo(s, "base");
  moveTo(s, "cliff");
  examine(s, "ropeCoil");
  moveTo(s, "base");
  moveTo(s, "lamp");
  useItemOn(s, "rope", "winch"); // winch fixed (puzzle 3)
  // Wet the cloth and clean the lens.
  moveTo(s, "base");
  moveTo(s, "cliff");
  waitForLowTide(s);
  moveTo(s, "cave");
  useItemOn(s, "cloth", "tidePool"); // cloth wet
  moveTo(s, "cliff");
  moveTo(s, "base");
  moveTo(s, "lamp");
  useItemOn(s, "cloth", "lens"); // lens clean (puzzle 4)
  // Trade the feather for the crank.
  moveTo(s, "base");
  moveTo(s, "cliff");
  examine(s, "gullNest"); // Gull Feather
  useItemOn(s, "feather", "gullNest"); // Music-Box Crank (puzzle 6)
  // All five gears, then wind and light.
  if (collect) collectGears(s);
  if (secret && collect) ringBell(s); // the Secret ending needs the bell
  if (s.room === "cave") moveTo(s, "cliff");
  if (s.room === "cliff") moveTo(s, "base");
  if (s.room === "base") moveTo(s, "lamp");
  useItemOn(s, "crank", "crankSocket"); // clockwork wound
  useItemOn(s, "lantern", "lampHousing"); // lamp lit (puzzle 7)
  return s;
}

// The four shots, in dossier order.
export const SHOTS = [
  { file: "1-start.jpg", query: "?shot=1&seed=1" },
  { file: "2-play.jpg", query: "?shot=2&seed=1" },
  { file: "3-puzzle.jpg", query: "?shot=3&seed=1" },
  { file: "4-end.jpg", query: "?shot=4&seed=1" },
];
