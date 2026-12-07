// The Clockwork Lighthouse — entry program (make.fun program/v1).
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with the kit's vendor library.
// Repo paths come from import.meta.url, never from process.cwd().
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
// A fresh output directory every run: stale files from an earlier run
// must never ride along into the dossier.
cpSync(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log("dossier.json written: " + dossier.length + " bytes");
} catch (err) {
  if (err instanceof DossierError) {
    console.error("REFUSAL (" + (err.limit || "dossier") + "): " + err.message);
  } else {
    console.error("REFUSAL: " + String(err && err.message ? err.message : err));
  }
  process.exit(1);
}
