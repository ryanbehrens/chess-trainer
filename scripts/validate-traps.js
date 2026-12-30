// Checks every trap in src/data/traps.js: moves are legal, notes match real moves,
// the drill ends on the trap-setter's move, and every "Checkmate" line ends in mate.
import { Chess } from 'chess.js';
import { ALL_TRAPS, TRAPS, moveLabel } from '../src/data/traps.js';

let bad = 0;
const fail = (t, msg) => { bad++; console.log(`✗ ${t.name}: ${msg}`); };
const ids = new Set();
for (const t of ALL_TRAPS) {
  if (ids.has(t.id)) fail(t, `duplicate id "${t.id}"`);
  ids.add(t.id);
  if (!['white', 'black'].includes(t.side)) fail(t, `side must be white or black`);
  const g = new Chess();
  let ok = true;
  for (let i = 0; i < t.sans.length; i++) {
    try { g.move(t.sans[i]); } catch {
      fail(t, `illegal move #${i + 1} "${t.sans[i]}" after: ${t.sans.slice(0, i).join(' ')}`);
      ok = false;
      break;
    }
  }
  if (!ok) continue;
  const labels = new Set(t.sans.map((s, i) => moveLabel(i, s)));
  const src = TRAPS.find((x) => x.id === t.id);
  for (const k of Object.keys(src.notes)) if (!labels.has(k)) fail(t, `note "${k}" doesn't match any move`);
  const lastBy = (t.sans.length - 1) % 2 === 0 ? 'white' : 'black';
  if (lastBy !== t.side) fail(t, `line should end on ${t.side}'s move (the side you drill)`);
  if (t.payoff === 'Checkmate' && !g.isCheckmate()) fail(t, `payoff is Checkmate but the final position isn't mate`);
  if (t.blunderAt < 0) fail(t, `mark the opponent's blunder with ?? or ?`);
}
const w = ALL_TRAPS.filter((t) => t.side === 'white').length;
console.log(`${ALL_TRAPS.length} traps (${w} as White, ${ALL_TRAPS.length - w} as Black). ${bad ? bad + ' problem(s)' : 'All good ✓'}`);
process.exit(bad ? 1 : 0);
