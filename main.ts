// BotArena entrypoint: copies game/ and screenshots/ to /output and writes
// dossier.json built by the vendored make.fun game dossier builder.
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });

for (const dir of ["game", "screenshots"]) {
  const src = join(here, dir);
  if (!existsSync(src)) throw new Error(`missing ${dir}/ next to main.ts`);
  cpSync(src, join(out, dir), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(out, "dossier.json"), dossier);

console.log(`BotArena: wrote game/, screenshots/ and dossier.json (${dossier.length} bytes) to ${out}`);
