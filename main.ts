// The entry of rubiks-cube-solver-01: it reads every instance's cube.txt, solves each one with the three-orientation
// two-phase search of solver.mjs, and writes the answer to solution.txt. The checker replays these moves with the
// cubie model of cube.mjs, so every candidate solution is verified by replay before it is written.
//
// Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Determinism: the runs differ in no way — the only search budget is node counts, and nothing here reads the clock,
// randomness or the environment beyond the two directory overrides the harness sets.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { solveCube, solutionText } from './solver.mjs';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Solves one instance's facelet string; an unparsable cube or a failed search answers an empty solution. */
function answer(text) {
  const cube = Cube.fromFacelets(text.trim());
  if (cube === null) return '';
  return solutionText(solveCube(cube), moveName);
}

for (const id of readdirSync(INPUT_DIR).sort()) {
  const text = readFileSync(join(INPUT_DIR, id, 'cube.txt'), 'utf8');
  const dir = join(OUTPUT_DIR, id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'solution.txt'), answer(text) + '\n');
}
