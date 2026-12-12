// TIDEWARDEN hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library, after a few preflight checks of its own.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps: dossier text budget, screenshot count/size, game tree size.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

interface TreeStats { files: number; bytes: number }

function copyTree(fromDir: string, toDir: string): TreeStats {
  const stats: TreeStats = { files: 0, bytes: 0 };
  mkdirSync(toDir, { recursive: true });
  for (const entry of readdirSync(fromDir, { withFileTypes: true })) {
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) {
      const sub = copyTree(from, to);
      stats.files += sub.files;
      stats.bytes += sub.bytes;
    } else if (entry.isFile()) {
      copyFileSync(from, to);
      stats.files += 1;
      stats.bytes += statSync(from).size;
    } else {
      throw new Error(`refusing to hand in a non-regular file: ${relative(repoRoot, from)}`);
    }
  }
  return stats;
}

function preflight(): string[] {
  const problems: string[] = [];
  const indexHtml = join(repoRoot, "game", "index.html");
  if (!existsSync(indexHtml)) problems.push("game/index.html is missing");
  else if (statSync(indexHtml).size > 1024 * 1024) problems.push("game/index.html is over 1 MiB");

  const shotsDir = join(repoRoot, "screenshots");
  if (!existsSync(shotsDir)) {
    problems.push("screenshots/ is missing");
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith("."));
    if (shots.length < 3 || shots.length > 4) {
      problems.push(`screenshots/ holds ${shots.length} files; the gate wants 3 or 4`);
    }
    for (const name of shots) {
      const bytes = statSync(join(shotsDir, name)).size;
      if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes; the cap is 262144`);
      if (!/\.(png|jpe?g)$/i.test(name)) problems.push(`screenshots/${name} is not a PNG or JPEG name`);
    }
  }
  if (!existsSync(join(repoRoot, "vendor", "makefun-game.ts"))) {
    problems.push("vendor/makefun-game.ts is missing");
  }
  return problems;
}

function main(): void {
  const problems = preflight();
  if (problems.length > 0) {
    for (const problem of problems) console.error(`tidewarden preflight: ${problem}`);
    process.exitCode = 1;
    return;
  }

  mkdirSync(outputDir, { recursive: true });
  const game = copyTree(join(repoRoot, "game"), join(outputDir, "game"));
  const shots = copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));

  let dossier: string;
  try {
    dossier = buildDossier(outputDir, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`tidewarden: buildDossier refused this entry: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  writeFileSync(join(outputDir, "dossier.json"), dossier);

  const kib = (bytes: number) => `${(bytes / 1024).toFixed(1)} KiB`;
  console.log(
    `tidewarden: handed in ${game.files} game files (${kib(game.bytes)}), ` +
    `${shots.files} screenshots (${kib(shots.bytes)}), ` +
    `dossier.json ${kib(Buffer.byteLength(dossier))} -> ${outputDir}`,
  );
}

main();
