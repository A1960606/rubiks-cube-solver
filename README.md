# rubiks-cube-solver-01 entry

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)


A three-orientation two-phase solver for the make.fun `rubiks-cube-solver-01` contest: it reads each instance's
`cube.txt` (54 letters, Kociemba order U R F D L B), searches the cube under three whole-cube orientations, and writes
the shortest verified solution to `solution.txt` as space-separated half-turn-metric moves (`U U2 U'`).

## How it works

- `cube.mjs` and `twophase.mjs` are make.fun's own two-phase 1.0.0 (cubejs 1.3.2, MIT) taken as-is: the cubie model,
  its coordinates, move tables, pruning tables and the two-phase search. `solve()` keeps searching after its first
  solution for shorter ones until a node budget is spent, and nothing in the stack reads the clock, randomness or the
  environment.
- `rotate.mjs` implements the three orientations in facelet coordinates (x right, y up, z out of F): identity, a +90
  degrees rotation about x (U to F) and a +90 degrees rotation about z (U to L). A rotation moves every facelet to the
  position its rotated position and normal point at, and renames each colour with the face whose centre moved to the
  sticker's new face, so the rotated string stays legal. A move found in a rotated orientation maps straight back to
  the original orientation: turning the new face g is turning the old face f whose centre moved to g's position.
- `solver.mjs` searches each orientation with `maxLength 24`, `first: false` and 10,000,000 nodes, maps the shortest
  verified solution back, and falls back to a plain `maxLength 22, first: true` search when every orientation comes
  back empty. Every candidate is replayed on the original cube before it is trusted, so a broken rotation or mapping
  can never be answered.
- `main.ts` is the entry: `node main.ts` reads `MAKEFUN_INPUT_DIR` (default `/input`) and writes `MAKEFUN_OUTPUT_DIR`
  (default `/output`), one `solution.txt` per instance.

## Practice set score

The entry was run twice on the kit's practice set (10 instances, par 14-16); both runs produced byte-identical
outputs, and the official scorer scored the runs:

- per instance: 200 + 800 x min(1, par/moves)^2 points out of 1000
- total: 1000 x the mean of the ten, i.e. the score below

| run | total | baseline (two-phase 1.0.0) |
| --- | --- | --- |
| practice | 692,470 | 585,405 |

The baseline answers 20-22 moves on this set; the three-orientation search answers 18-20 moves on it.

## Local run

```
node main.ts                                                    # against /input and /output
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out MAKEFUN_REFERENCE_DIR=<kit>/practice/reference MAKEFUN_SCORES_DIR=scores \
  node <kit>/program/scorer/score.ts
node --test tests.mjs                                            # the self-tests (MAKEFUN_KIT_DIR=<kit>)
```

`initTables()` builds the tables once per run (about a second); the ten instances then share the 60-second budget
with about 16 seconds of search at the 10-million-node-per-orientation setting (measured 15.7 s per run on the practice set).
