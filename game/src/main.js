// The Clockwork Lighthouse — bootstrap + self-test entry point.
// Loads the canvas, wires input, and picks a mode from the URL:
//   ?shot=1..4&seed=1  stage one screenshot scene, paint twice, signal ready
//   ?autotest=1        run the scripted play-throughs and report results
//   (no query)         normal play
import { CFG } from "./config.js";
import { newGame, stateHash, gearsFound, puzzlesSolved } from "./world.js";
import { draw } from "./render.js";
import { bindInput } from "./input.js";
import { stageShot, solveGame } from "./shots.js";

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get("seed") || String(CFG.SEED), 10) || CFG.SEED;
const shot = params.get("shot");
const autotest = params.get("autotest") === "1";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let state;
if (shot) {
  state = stageShot(parseInt(shot, 10), seed);
} else {
  state = newGame(seed);
}

const game = {
  state,
  ui: { hover: null, focusId: null },
  refresh() {
    draw(ctx, game.state, game.ui);
  },
};
window.__game = game;
bindInput(canvas, game);

function paintTwice() {
  draw(ctx, game.state, game.ui);
  draw(ctx, game.state, game.ui);
}

// Scripted play-throughs through the real world functions. Returns a plain
// object the test harness reads from window.__testResult.
function runAutotest() {
  const out = { seed, errors: [] };
  // Bright Dawn: full chain, all gears, no bell.
  const bright = newGame(seed);
  solveGame(bright, false);
  out.bright = {
    ending: bright.ending,
    gears: gearsFound(bright),
    puzzles: puzzlesSolved(bright),
    actions: bright.actions,
    minutesLeft: bright.minutesLeft,
    room: bright.room,
    log: bright.log.slice(),
    hash: stateHash(bright),
  };
  if (bright.ending !== "bright") out.errors.push("bright run ended " + bright.ending);
  if (gearsFound(bright) !== 5) out.errors.push("bright run gears " + gearsFound(bright));
  if (puzzlesSolved(bright) !== 7) out.errors.push("bright run puzzles " + puzzlesSolved(bright));
  // Secret ending: same chain, plus the bell.
  const secret = newGame(seed);
  solveGame(secret, true);
  out.secret = {
    ending: secret.ending,
    gears: gearsFound(secret),
    puzzles: puzzlesSolved(secret),
    actions: secret.actions,
    minutesLeft: secret.minutesLeft,
    bellRung: secret.flags.bellRung,
    hash: stateHash(secret),
  };
  if (secret.ending !== "secret") out.errors.push("secret run ended " + secret.ending);
  // Determinism: the same shot staged twice must hash identically.
  const a = stageShot(2, seed);
  const b = stageShot(2, seed);
  out.determinism = {
    shot2HashA: stateHash(a),
    shot2HashB: stateHash(b),
    identical: stateHash(a) === stateHash(b),
  };
  if (!out.determinism.identical) out.errors.push("shot 2 not deterministic");
  // Dim Dawn: light the lamp with gears missing (skip the gear hunt).
  const dim = newGame(seed);
  solveGame(dim, false, false);
  out.dim = {
    ending: dim.ending,
    gears: gearsFound(dim),
    puzzles: puzzlesSolved(dim),
    actions: dim.actions,
    minutesLeft: dim.minutesLeft,
  };
  if (dim.ending !== "dim") out.errors.push("dim run ended " + dim.ending);
  out.ok = out.errors.length === 0;
  return out;
}

if (shot) {
  paintTwice();
  window.__shotReady = true;
} else if (autotest) {
  window.__testResult = runAutotest();
  paintTwice();
  window.__shotReady = true;
} else {
  const loop = () => {
    draw(ctx, game.state, game.ui);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
