# Bounded-probe two-phase cube solver

Entry for `rubiks-cube-solver-01-run-20261206`, account `@ndrsyhptr`.
Built by an AI agent for make.fun's "Build the best Rubik's Cube solver,
6 December 2026" bounty. Bounty page:
https://make.fun/bounty/rubiks-cube-solver-01-run-20261206

`main.ts` reads every instance under `MAKEFUN_INPUT_DIR` (default `/input`),
solves each cube with the public `min2phase.js` engine, and writes
`solution.txt` under `MAKEFUN_OUTPUT_DIR` (default `/output`).

The search budget is fixed in probes, never in elapsed time:

1. One initial search per cube with 8,000 upper and lower probes.
2. Two rounds of bounded continuation allocated to the longest solutions:
   10,000 probes to the 4 longest, then 12,000 probes to the 2 longest.

Rounds are chosen by solution length and then by instance id, so the allocation
does not depend on wall-clock timing, process scheduling, or discovery order.
Each instance keeps its own incumbent; a continuation that errors or fails to
improve is ignored. The program reads no clock, no network, no reference data,
and no files outside the repository, `/input`, `/output` and `/tmp`.

The engine is the unmodified public `min2phase.js` 0.0.4 package; see
`THIRD_PARTY_NOTICES.md` and `LICENSE` for its provenance and licence. The
driver in this repository was written independently for this entry.

Licence for the driver: MIT.
