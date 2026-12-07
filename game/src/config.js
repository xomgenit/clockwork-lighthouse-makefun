// The Clockwork Lighthouse — shared constants.
// A point-and-click adventure: Mira must relight the great lamp before dawn.
export const CFG = {
  W: 1280,
  H: 720,
  SEED: 1,
  DAWN_MINUTES: 360, // six hours, compressed
  ACTION_MINUTES: 5, // each action costs five in-game minutes
  TIDE_PHASE_ACTIONS: 2, // two actions per tide phase: high, ebbing, low, rising
  ROOMS: ["cottage", "base", "lamp", "cliff", "cave"],
  ROOM_NAMES: {
    cottage: "Keeper's Cottage",
    base: "Lighthouse Base",
    lamp: "Lamp Room",
    cliff: "Cliff Path",
    cave: "Tide Cave",
  },
  // The nine inventory items, in the order they are introduced.
  ITEMS: {
    key: { name: "Brass Key", color: "#d8a93b" },
    oil: { name: "Oil Can", color: "#7a6a55" },
    cloth: { name: "Lens Cloth", color: "#e8e2d0" },
    cog: { name: "Cogwheel", color: "#b08d3e" },
    rope: { name: "Rope", color: "#c9b18a" },
    lantern: { name: "Storm Lantern", color: "#e8b64c" },
    chart: { name: "Tide Chart", color: "#d9c9a3" },
    feather: { name: "Gull Feather", color: "#f2f2f2" },
    crank: { name: "Music-Box Crank", color: "#8a6d2f" },
  },
  GEAR_ROOMS: ["cottage", "base", "lamp", "cliff", "cave"],
  // Tide phases in order; low tide is index 2 (the cave opens then).
  TIDE_PHASES: ["high", "ebbing", "low", "rising"],
};
