// rubiks-cube-solver-01-run-20261206 — independent entry for @ndrsyhptr.
// Reads the 10 public input cubes and writes one solution per instance.
// All search work is measured in fixed probe budgets: no clock, no randomness,
// no network, no reference answers, no files outside the repository and /input.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import engine from './min2phase.cjs';

const INPUT = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fixed work schedule. Each call gets an explicit upper and lower probe bound,
// so a machine that finds an early answer still spends the same bounded work.
const INITIAL_PROBES = 8000;
const EXTRA_ROUNDS = [
  { probes: 10000, places: 4 },
  { probes: 12000, places: 2 },
];

const MOVE = /^[URFDLB](?:2|')?$/;

function parseMoves(raw) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  if (!text || text.startsWith('Error')) return null;
  const list = text.split(/\s+/);
  return list.every((m) => MOVE.test(m)) ? list : null;
}

function shorter(a, b) {
  if (!a) return b;
  if (!b) return a;
  return b.length < a.length ? b : a;
}

// Pruning tables are built once, before any instance is read beyond its path.
engine.initFull();

const ids = readdirSync(INPUT).sort();
const states = [];
for (const id of ids) {
  const facelets = readFileSync(join(INPUT, id, 'cube.txt'), 'utf8').trim();
  const search = new engine.Search();
  const first = parseMoves(search.solution(facelets, 21, INITIAL_PROBES, INITIAL_PROBES, 0));
  if (!first) throw new Error(`no initial solution for ${id}`);
  states.push({ id, search, moves: first });
}

// Give the remaining bounded work to the longest incumbents. Ties break on the
// input id so the choice cannot depend on discovery order or host timing.
for (const round of EXTRA_ROUNDS) {
  const ranked = [...states].sort((a, b) =>
    b.moves.length - a.moves.length || a.id.localeCompare(b.id, 'en'));
  for (const state of ranked.slice(0, round.places)) {
    const candidate = parseMoves(
      state.search.next(round.probes, round.probes, 0));
    state.moves = shorter(state.moves, candidate);
  }
}

for (const state of states) {
  const dir = join(OUTPUT, state.id);
  mkdirSync(dir, { recursive: true, mode: 0o755 });
  writeFileSync(join(dir, 'solution.txt'), state.moves.join(' ') + '\n', { mode: 0o644 });
}
