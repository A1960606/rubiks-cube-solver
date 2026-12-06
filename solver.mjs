// The search driver: three-orientation two-phase with a fixed node budget per orientation, then a guaranteed
// fallback. The two-phase subgroup is fixed by which axis is U/D, so solving the same cube with F/B or R/L renamed
// to U/D reaches genuinely different decompositions; the shortest verified solution of the three wins.
//
// Determinism: the only budget is search-node counts. Nothing here reads the clock, randomness or the environment.

import { Cube } from './cube.mjs';
import { solve } from './twophase.mjs';
import { ORIENTATIONS, rotateCube, movesToOriginal } from './rotate.mjs';

/** Search nodes granted to each orientation's two-phase search. */
export const NODES_PER_ORIENTATION = 10000000;

/** maxLength handed to each orientation's search; 24 leaves room above the 18-move scrambles. */
export const MAX_LENGTH = 24;

/** maxLength of the last-resort search when every orientation came back empty. */
export const FALLBACK_MAX_LENGTH = 22;

/**
 * Solves `cube` as seen in `orientation` and answers the equivalent moves of the original orientation, or null when
 * the search found nothing within its budget. The mapped moves are replayed on `cube` before being trusted.
 */
export function solveInOrientation(cube, orientation, { nodes = NODES_PER_ORIENTATION, maxLength = MAX_LENGTH } = {}) {
  const rotated = rotateCube(cube, orientation);
  const found = solve(rotated, { maxLength, nodes, first: false });
  if (found.moves === null) return null;
  const mapped = movesToOriginal(found.moves, orientation);
  if (!cube.clone().apply(mapped).isSolved()) return null;
  return mapped;
}

/**
 * The verified solution of `cube`: the shortest of the three orientations' searches, else the first solution a plain
 * search finds, else null. Every candidate is replayed on the cube before it is answered.
 */
export function solveCube(cube, config = {}) {
  let best = null;
  for (const orientation of ORIENTATIONS) {
    const found = solveInOrientation(cube, orientation, config);
    if (found !== null && (best === null || found.length < best.length)) best = found;
  }
  if (best !== null) return best;
  const rescue = solve(cube, { maxLength: FALLBACK_MAX_LENGTH, first: true });
  if (rescue.moves !== null && cube.clone().apply(rescue.moves).isSolved()) return rescue.moves;
  return null;
}

/** The text of a solution file: the move names, space separated, empty when no solution was found. */
export function solutionText(moves, moveName) {
  return moves === null ? '' : moves.map(moveName).join(' ');
}
