// TIDEWHEEL packaging entry point.
//
// The judges run this file with plain Node (22 or newer, so the built-in
// type stripping handles the .ts extension). Its whole job is to hand over
// a finished bundle: the playable game, the four screenshots, and a
// dossier describing both. Nothing here talks to the network; everything
// is copied from the folder this file already lives in.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// Size limits the bounty imposes on a submission. Keeping them in one
// named constant makes a future cap change a one-line edit.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Where the finished bundle should land. The harness sets the variable;
// /output is the documented fallback when it does not.
function outputDirectory(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return resolve(fromEnv && fromEnv.length > 0 ? fromEnv : '/output');
}

// The folder holding game/ and screenshots/ is simply this file's folder.
function bundleRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

// Copy one payload folder across, replacing whatever a previous run left.
function copyPayload(root: string, target: string, name: string): void {
  cpSync(join(root, name), join(target, name), {
    recursive: true,
    force: true,
  });
}

// The dossier arrives as encoded bytes; decode them as UTF-8 JSON text
// rather than serialising the byte array itself. A plain string is also
// accepted, so the writer below stays trivial either way.
function dossierText(dossier: unknown): string {
  if (dossier instanceof Uint8Array) {
    return new TextDecoder().decode(dossier);
  }
  if (typeof dossier === 'string') {
    return dossier.endsWith('\n') ? dossier : `${dossier}\n`;
  }
  return `${JSON.stringify(dossier, null, 2)}\n`;
}

async function pack(): Promise<void> {
  const root = bundleRoot();
  const target = outputDirectory();

  // Describe the bundle before copying anything: the output folder may
  // sit inside this one during a local check, and it must never be
  // scanned as part of the submission it is about to receive.
  const dossier = await buildDossier(root, CAPS);

  mkdirSync(target, { recursive: true });
  copyPayload(root, target, 'game');
  copyPayload(root, target, 'screenshots');
  writeFileSync(join(target, 'dossier.json'), dossierText(dossier), 'utf8');

  console.log(`TIDEWHEEL bundle written to ${target}`);
}

try {
  await pack();
} catch (error) {
  if (error instanceof DossierError) {
    // A cap violation is an authoring mistake, not a crash: say what
    // broke in plain words and fail the run with a clean exit code.
    console.error(error.message);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
