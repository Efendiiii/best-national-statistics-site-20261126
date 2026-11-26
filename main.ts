// DataNusa — hand-in program for the make.fun competition
// "Make the best national statistics site" (best-national-statistics-site-20261126-0539).
//
// Copies app/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from the
// vendored kit library (vendor/makefun-frontend.ts, unchanged).
// Node 22 standard library only; run as: node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, from the competition kit: the dossier text is capped
// at 160 KiB, at most 4 screenshots of at most 256 KiB each, app/ at most
// 993 entries and 16 MiB, paths at most 1000 bytes.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
};

async function copyTree(name: string): Promise<void> {
  const from = join(REPO_ROOT, name);
  const to = join(OUT_DIR, name);
  await rm(to, { recursive: true, force: true });
  await cp(from, to, { recursive: true });
}

async function main(): Promise<void> {
  for (const name of ['app', 'screenshots']) {
    const st = await stat(join(REPO_ROOT, name)).catch(() => null);
    if (!st || !st.isDirectory()) throw new Error(`missing ${name}/ in ${REPO_ROOT}`);
  }
  await mkdir(OUT_DIR, { recursive: true });
  await copyTree('app');
  await copyTree('screenshots');
  const dossier = buildDossier(OUT_DIR, CAPS);
  await writeFile(join(OUT_DIR, 'dossier.json'), dossier);
  // Guard: re-read what was written and confirm it is exactly what
  // buildDossier produced, so a partial write can never slip through.
  const written = await readFile(join(OUT_DIR, 'dossier.json'));
  if (!written.equals(Buffer.from(dossier))) {
    throw new Error('dossier.json on disk differs from buildDossier output');
  }
  console.log(`hand-in written to ${OUT_DIR} (dossier.json ${dossier.length} bytes)`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
