# Chess Trainer

Local chess app for learning: play Stockfish, get best-move coaching, and drill openings.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Tabs
- **Play vs Bot**: Stockfish 19 (WASM, runs in your browser) at 8 strength levels, from ~600 up to full strength. Has take-back, hints, and a "Review in Coach" button.
- **Best-Move Coach**: you play one side. The engine shows its top 3 moves with arrows, evals and lines, and grades every move you make (Best / Excellent / Good / Inaccuracy / Mistake / Blunder / Book). The opponent can follow opening theory and then switch to Stockfish, play Stockfish from move 1, or be you (analysis mode). Turn off "Show best moves" to guess before you look.
- **Openings**: 26 openings and 83 lines, each 8–16 moves deep, including the Stafford Gambit with its main trap lines. **Study** steps through a line with an explanation of the plan. **Drill** has you play your side from memory; progress is saved in your browser, and a line counts as mastered after 3 perfect runs.
- **Traps**: 16 classic opening traps (7 you set as White, 9 as Black). **Learn** steps through each trap with a note on every key move and marks the opponent's mistake. **Drill** has you play the trap from memory. Reviews are spaced out (1, 3, 7, 14, 30, 60 days) after each perfect run, and a miss brings the trap back the same day; **Review due** runs everything that's due.

## Adding openings
Edit `src/data/openings.js` (lines are plain SAN strings), then run `npm run test:openings` to check every move is legal. Lines with `trap: true` are left out of the Coach's and Play tab's opening book, because they contain deliberate blunders.

## Adding traps
Edit `src/data/traps.js`, then run `npm run test:traps`. It checks every move is legal, every note matches a move, each line ends on your move, and every "Checkmate" line really ends in mate.
