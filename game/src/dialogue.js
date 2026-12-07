// The Clockwork Lighthouse — dialogue trees.
// Node: { s: speaker, t: text, c: [ { t: choice text, n: next node id or null, effect?, requires? } ] }
// A choice with n: null ends the conversation.
export const DIALOGUE = {
  bram: {
    start: "bram_start",
    nodes: {
      bram_start: {
        s: "Old Bram",
        t: "Mira. The lamp died at dusk and the fleet comes at dawn. Six hours, girl — no more.",
        c: [
          { t: "Where do I start?", n: "bram_key" },
          { t: "What does the lamp need?", n: "bram_lantern" },
          { t: "Tell me about the tides.", n: "bram_tide" },
          { t: "I'll get it done.", n: "bram_bye" },
        ],
      },
      bram_door: {
        s: "Old Bram",
        t: "The door's open, good. Now the lantern — oil, then flame. The barrel is down in the base.",
        c: [
          { t: "Where is the oil?", n: "bram_lantern" },
          { t: "What about the winch?", n: "bram_winch" },
          { t: "I'll get on with it.", n: "bram_bye" },
        ],
      },
      bram_winch: {
        s: "Old Bram",
        t: "Winch fixed! You're quicker than I was at your age. The lens is next — it needs a clean, damp cloth.",
        c: [
          { t: "Where do I wet the cloth?", n: "bram_lens" },
          { t: "What about the clockwork?", n: "bram_lamp" },
          { t: "Onward.", n: "bram_bye" },
        ],
      },
      bram_lamp: {
        s: "Old Bram",
        t: "Lantern lit, lens clean, winch fixed — and the clockwork wound. Then the lamp will catch, and dawn will find us ready.",
        c: [
          { t: "Anything else I should know?", n: "bram_gears" },
          { t: "I'll light it.", n: "bram_bye" },
        ],
      },
      bram_key: {
        s: "Old Bram",
        t: "The key? I hid it where I always hide it — under the mat, like a man with no imagination. Take it and open the door.",
        c: [
          { t: "Under the mat. Really?", n: "bram_start" },
          { t: "Got it.", n: "bram_bye" },
        ],
      },
      bram_lantern: {
        s: "Old Bram",
        t: "The Storm Lantern hangs by the door. Fill the can at the oil barrel, pour it in, then light it at the hearth. A dark lantern lights nothing.",
        c: [
          { t: "Then what?", n: "bram_lens" },
          { t: "Understood.", n: "bram_bye" },
        ],
      },
      bram_lens: {
        s: "Old Bram",
        t: "The great lens is filmed with salt. A dry cloth smears it worse — wet yours in the rainwater pool above the tide cave, then wipe slow.",
        c: [
          { t: "Where is the pool?", n: "bram_tide" },
          { t: "I'll clean it.", n: "bram_bye" },
        ],
      },
      bram_tide: {
        s: "Old Bram",
        t: "Low tide holds two turns in eight — the chart on the table says so. When the dial reads LOW, the cave is yours.",
        c: [
          { t: "What's in the cave?", n: "bram_ghost" },
          { t: "I'll watch the dial.", n: "bram_bye", effect: "log_tide" },
        ],
      },
      bram_pip: {
        s: "Old Bram",
        t: "Pip? The gull trades, girl. He'll take a feather for the crank — gulls are sentimental about their own feathers.",
        c: [
          { t: "A feather for a crank?", n: "bram_start" },
          { t: "Clever bird.", n: "bram_bye" },
        ],
      },
      bram_ghost: {
        s: "Old Bram",
        t: "The Tide Ghost keeps the cave. Mind your manners, and mind the old bell — ring it when you've found all five gears, and the tower will answer.",
        c: [
          { t: "Five gears?", n: "bram_gears" },
          { t: "I'll be polite.", n: "bram_bye" },
        ],
      },
      bram_gears: {
        s: "Old Bram",
        t: "Five brass gears, one hidden in each room of the tower. Find them all and the lamp burns its brightest — that's the Bright Dawn, girl.",
        c: [
          { t: "And the bell?", n: "bram_bell" },
          { t: "I'll find them.", n: "bram_bye" },
        ],
      },
      bram_bell: {
        s: "Old Bram",
        t: "Ring the ghost bell with all five gears in hand and the lighthouse shows you the star-chart. That's the Secret, and I've never seen it myself.",
        c: [
          { t: "The star-chart?", n: "bram_fleet" },
          { t: "I'll ring it.", n: "bram_bye" },
        ],
      },
      bram_fleet: {
        s: "Old Bram",
        t: "The fleet carries my grandson, did you know? Light the lamp, Mira. Bring them home.",
        c: [{ t: "I will, Bram.", n: "bram_bye" }],
      },
      bram_bye: {
        s: "Old Bram",
        t: "Go on, then. The tower is yours tonight.",
        c: [{ t: "(Leave)", n: null }],
      },
    },
  },
  pip: {
    start: "pip_start",
    nodes: {
      pip_start: {
        s: "Pip the Gull",
        t: "Squawk! Oh — a human. A human with hands. Hands that can hold things. Things like... feathers?",
        c: [
          { t: "You want a feather?", n: "pip_feather" },
          { t: "What do you have to trade?", n: "pip_trade" },
          { t: "Tell me about the sea.", n: "pip_sea" },
          { t: "Squawk back at him.", n: "pip_squawk" },
          { t: "(Walk away)", n: "pip_bye" },
        ],
      },
      pip_feather: {
        s: "Pip the Gull",
        t: "A gull feather! Soft, white, perfect. Give it to Pip and Pip will give you the shiny crank. Fair is fair!",
        c: [
          { t: "Deal. (Give the feather)", n: "pip_trade", effect: "trade_feather", requires: "feather" },
          { t: "I don't have one yet.", n: "pip_start" },
          { t: "Maybe later.", n: "pip_bye" },
        ],
      },
      pip_trade: {
        s: "Pip the Gull",
        t: "A crank! A crank for a feather! Pip is a genius of trade. Wind the clockwork with it, human!",
        c: [
          { t: "What does the crank wind?", n: "pip_crank" },
          { t: "Thanks, Pip.", n: "pip_bye" },
        ],
      },
      pip_crank: {
        s: "Pip the Gull",
        t: "The clockwork in the Lamp Room! It turns the lens and lifts the housing. Without the wind, the lamp sleeps.",
        c: [
          { t: "And the lamp?", n: "pip_lamp" },
          { t: "Got it.", n: "pip_bye" },
        ],
      },
      pip_tide: {
        s: "Pip the Gull",
        t: "The tide? Pip knows the tide! Low, low, low — two turns in eight. The cave drinks the sea, then gives it back.",
        c: [
          { t: "What's in the cave?", n: "pip_ghost" },
          { t: "Thanks.", n: "pip_bye" },
        ],
      },
      pip_ghost: {
        s: "Pip the Gull",
        t: "The pale one in the cave? She hums to the bell. Pip does not go near the bell. Bells are loud. Pip likes quiet.",
        c: [
          { t: "The bell?", n: "pip_start" },
          { t: "Fair enough.", n: "pip_bye" },
        ],
      },
      pip_lamp: {
        s: "Pip the Gull",
        t: "The great lamp! When it wakes, the whole sea turns gold. Pip will fly in the gold! Squawk!",
        c: [
          { t: "Let's light it.", n: "pip_bye" },
          { t: "What about the tides?", n: "pip_tide" },
        ],
      },
      pip_sea: {
        s: "Pip the Gull",
        t: "The sea is big and the sky is bigger, and somewhere out there a fleet is waiting for a light. Pip hopes it is your light.",
        c: [
          { t: "It will be.", n: "pip_bye" },
          { t: "Tell me about the cave.", n: "pip_tide" },
        ],
      },
      pip_squawk: {
        s: "Pip the Gull",
        t: "Squawk! Squawk squawk!",
        c: [{ t: "(Nod politely)", n: "pip_bye" }],
      },
      pip_bye: {
        s: "Pip the Gull",
        t: "Squawk! Good luck, human with hands!",
        c: [{ t: "(Leave)", n: null }],
      },
    },
  },
  ghost: {
    start: "ghost_start",
    nodes: {
      ghost_start: {
        s: "Tide Ghost",
        t: "Another keeper, come at low tide. I have kept this cave a hundred years. Ask, and I will answer — once.",
        c: [
          { t: "What is this bell?", n: "ghost_bell" },
          { t: "How do I light the lamp?", n: "ghost_lamp" },
          { t: "What do the tides do?", n: "ghost_tide" },
          { t: "Tell me of the star-chart.", n: "ghost_chart" },
          { t: "(Leave quietly)", n: "ghost_bye" },
        ],
      },
      ghost_bell: {
        s: "Tide Ghost",
        t: "The bell remembers every ship the tower has saved. Ring it when you hold all five brass gears, and the tower will show you what it shows no one else.",
        c: [
          { t: "The star-chart?", n: "ghost_chart" },
          { t: "I will ring it.", n: "ghost_bye", effect: "ring_bell_hint" },
        ],
      },
      ghost_chart: {
        s: "Tide Ghost",
        t: "The star-chart is the sky as it was the night this tower first burned. Only a keeper who has found every gear may see it.",
        c: [
          { t: "Then I will find them.", n: "ghost_bye" },
          { t: "What of the lamp?", n: "ghost_lamp" },
        ],
      },
      ghost_tide: {
        s: "Tide Ghost",
        t: "The tide comes and goes, two turns low in eight. I have counted it ten thousand times. It has never once been early.",
        c: [
          { t: "Two turns in eight.", n: "ghost_start" },
          { t: "Thank you.", n: "ghost_bye" },
        ],
      },
      ghost_lamp: {
        s: "Tide Ghost",
        t: "Lantern lit, lens clean, winch mended, clockwork wound — then the flame will take. The lamp wants everything ready. It is a proud old thing.",
        c: [
          { t: "I will make it ready.", n: "ghost_bye" },
          { t: "And the bell?", n: "ghost_bell" },
        ],
      },
      ghost_bye: {
        s: "Tide Ghost",
        t: "Go, keeper. The tide will not wait — and neither will the dawn.",
        c: [{ t: "(Leave)", n: null }],
      },
    },
  },
};
