// Whole-cube rotations for the three-orientation search. The two-phase solver's subgroup depends on which axis is
// U/D, so solving the same cube with different faces renamed to U/D gives genuinely different decompositions.
//
// Coordinates: x right, y up, z out of F. A facelet is addressed by (face, row, col), row 0 at the top of the face
// as seen from outside, col 0 on the left. The facelet's position and outward normal in the two rotations used here
// are computed from those coordinates, so the permutation below is checked by geometry rather than by hand.

import { Cube, FACES } from './cube.mjs';

const NORMALS = [
  [0, 1, 0],  // U
  [1, 0, 0],  // R
  [0, 0, 1],  // F
  [0, -1, 0], // D
  [-1, 0, 0], // L
  [0, 0, -1], // B
];

function faceletPosition(face, row, col) {
  const a = col - 1;
  const b = 1 - row;
  switch (FACES[face]) {
    case 'U': return [a, 1, row - 1];
    case 'R': return [1, b, -a];
    case 'F': return [a, b, 1];
    case 'D': return [a, -1, 1 - row];
    case 'L': return [-1, b, a];
    default:  return [-a, b, -1]; // B
  }
}

function positionToRowCol(face, [x, y, z]) {
  switch (FACES[face]) {
    case 'U': return [z + 1, x + 1];
    case 'R': return [1 - y, 1 - z];
    case 'F': return [1 - y, x + 1];
    case 'D': return [1 - z, x + 1];
    case 'L': return [1 - y, z + 1];
    default:  return [1 - y, 1 - x]; // B
  }
}

const identity = (p) => p;
const rotateX = ([x, y, z]) => [x, -z, y];
const rotateZ = ([x, y, z]) => [-y, x, z];

function normalFace(n) {
  return NORMALS.findIndex((m) => m[0] === n[0] && m[1] === n[1] && m[2] === n[2]);
}

const POSITION = new Array(54);
const NORMAL = new Array(54);
for (let face = 0; face < 6; face++) {
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const i = face * 9 + row * 3 + col;
      POSITION[i] = faceletPosition(face, row, col);
      NORMAL[i] = NORMALS[face];
    }
  }
}

function makeOrientation(name, rotate) {
  const perm = new Int32Array(54);
  const rename = new Array(6);
  const renameByLetter = new Array(128).fill('?');
  const moveMap = new Array(6);

  // old face -> the new face its centre occupies, and new face -> the old face that moved there.
  for (let face = 0; face < 6; face++) {
    const newFace = normalFace(rotate(NORMALS[face]));
    rename[face] = FACES[newFace];
    renameByLetter[FACES.charCodeAt(face)] = FACES[newFace];
    moveMap[newFace] = face;
  }

  for (let i = 0; i < 54; i++) {
    const newFace = normalFace(rotate(NORMAL[i]));
    const [row, col] = positionToRowCol(newFace, rotate(POSITION[i]));
    perm[i] = newFace * 9 + row * 3 + col;
  }

  if (new Set(perm).size !== 54) throw new Error(`rotation ${name} is not a permutation`);
  return Object.freeze({ name, perm, rename: Object.freeze(rename), renameByLetter: Object.freeze(renameByLetter), moveMap: Object.freeze(moveMap) });
}

/** The three orientations searched: identity, x +90 degrees (U to F), z +90 degrees (U to L). */
export const ORIENTATIONS = Object.freeze([
  makeOrientation('identity', identity),
  makeOrientation('x+90', rotateX),
  makeOrientation('z+90', rotateZ),
]);

/** Rotates a facelet string: facelet i's sticker goes to facelet perm[i], its colour renamed with the face whose
 * centre moved to the sticker's new face, so the centres keep matching the face letters. */
export function rotateFacelets(facelets, orientation) {
  const out = new Array(54);
  const renameByLetter = orientation.renameByLetter;
  for (let i = 0; i < 54; i++) {
    out[orientation.perm[i]] = renameByLetter[facelets.charCodeAt(i)];
  }
  return out.join('');
}

/** Rotates a Cube into the new orientation. */
export function rotateCube(cube, orientation) {
  const rotated = Cube.fromFacelets(rotateFacelets(cube.toFacelets(), orientation));
  if (rotated === null) throw new Error(`rotation ${orientation.name} produced an invalid cube`);
  return rotated;
}

/** Maps moves found in the rotated orientation back to moves of the original orientation. */
export function movesToOriginal(moves, orientation) {
  return moves.map((m) => orientation.moveMap[(m / 3) | 0] * 3 + (m % 3));
}
