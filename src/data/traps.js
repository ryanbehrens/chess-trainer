// Opening traps to memorize. Each trap is played from the starting position.
//
// `side`  — the side that SETS the trap. That's the side you play in the drill.
// `moves` — space-separated SAN. A trailing ! or ? marks a good move or a mistake; marks are
//           shown in the app and stripped before the moves are played.
// `notes` — keyed by move label, like '5.Nxe5' (White) or '5...Bxd1' (Black). Shown as you step through.
// `payoff`— what you win at the end. 'Checkmate' lines must end in mate.
// `avoid` — how the other side stays out of it (useful when someone tries it on you).
//
// Run `npm run test:traps` after editing: it checks every move is legal, every note matches a
// move, and every mate really is mate.

export const TRAPS = [
  // ───────────────────────────── Traps you set as White ─────────────────────────────
  {
    id: 'scholars-mate',
    name: "Scholar's Mate",
    opening: 'King\u2019s Pawn',
    side: 'white',
    payoff: 'Checkmate',
    summary: 'Queen and bishop gang up on f7, the square only Black\u2019s king defends.',
    moves: 'e4 e5 Bc4 Nc6 Qh5 Nf6?? Qxf7#',
    notes: {
      '2.Bc4': 'The bishop aims straight at f7.',
      '3.Qh5': 'Now the queen hits f7 too (and e5). Two attackers, one defender.',
      '3...Nf6': 'Attacks your queen but ignores the threat. 3...g6 or 3...Qe7 would hold.',
      '4.Qxf7#': 'The bishop protects the queen, so the king can\u2019t take it. Mate.',
    },
    avoid: 'Defend f7 with 3...g6 (then 4.Qf3 Nf6) or 3...Qe7.',
  },
  {
    id: 'legal-mate',
    name: "L\u00e9gal's Mate",
    opening: 'Philidor Defense',
    side: 'white',
    payoff: 'Checkmate',
    summary: 'Ignore the "pin", give up your queen and mate with three minor pieces.',
    moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6? Nxe5! Bxd1?? Bxf7+ Ke7 Nd5#',
    notes: {
      '3...Bg4': 'The bishop pins your knight to your queen. Most players assume the knight can\u2019t move now.',
      '4...g6': 'A slow move that leaves e5 weak.',
      '5.Nxe5': 'Break the pin anyway. Your queen is hanging, but that\u2019s the bait.',
      '5...Bxd1': 'Greedy. 5...dxe5 6.Qxg4 only leaves you a pawn up, but taking the queen loses at once.',
      '6.Bxf7+': 'Drive the king forward. It has to go to e7.',
      '7.Nd5#': 'Bishop and two knights cover every square around the king. Mate.',
    },
    avoid: 'After 5.Nxe5, play 5...dxe5 and accept being a pawn down. Never take the queen.',
  },
  {
    id: 'fried-liver',
    name: 'Fried Liver Attack',
    opening: 'Two Knights Defense',
    side: 'white',
    payoff: 'Strong attack',
    summary: 'Sacrifice a knight on f7 and hunt the king in the center.',
    moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5? Nxf7! Kxf7 Qf3+ Ke6 Nc3',
    notes: {
      '4.Ng5': 'Knight and bishop both hit f7.',
      '4...d5': 'Black blocks the bishop. The best reply.',
      '5...Nxd5': 'Natural, but risky. 5...Na5! is the safe move.',
      '6.Nxf7': 'Give up the knight to drag the king out.',
      '7.Qf3+': 'Check, and a second attack on the d5 knight.',
      '7...Ke6': 'The only way to keep the knight. Other king moves let you win it with Bxd5.',
      '8.Nc3': 'A third attacker on d5. Next come O-O, Re1 and d4 while the king is stuck in the middle.',
    },
    avoid: 'After 4.Ng5 d5 5.exd5, play 5...Na5! instead of 5...Nxd5.',
  },
  {
    id: 'caro-smothered',
    name: 'Caro-Kann Smothered Mate',
    opening: 'Caro-Kann Defense',
    side: 'white',
    payoff: 'Checkmate',
    summary: 'Qe2 sets up a one-move smothered mate on d6.',
    moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2! Ngf6?? Nd6#',
    notes: {
      '5.Qe2': 'Looks odd. Your queen lines up on the e-file with Black\u2019s king.',
      '5...Ngf6': 'The most natural move in the position, and a blunder.',
      '6.Nd6#': 'The e7 pawn is pinned by your queen and can\u2019t take. The king is boxed in by its own pieces. Smothered mate.',
    },
    avoid: 'Play 5...Ndf6 (the other knight) or 5...e6.',
  },
  {
    id: 'petroff-copycat',
    name: 'Petroff Copycat Trap',
    opening: 'Petroff Defense',
    side: 'white',
    payoff: 'Wins the queen',
    summary: 'Copying White in the Petroff loses the queen to a discovered check.',
    moves: 'e4 e5 Nf3 Nf6 Nxe5 Nxe4? Qe2! Nf6?? Nc6+ Be7 Nxd8',
    notes: {
      '3...Nxe4': 'Copying you. 3...d6 first is the real Petroff.',
      '4.Qe2': 'Attack the e4 knight and line up on the e-file with the king.',
      '4...Nf6': 'Retreating is the blunder. 4...Qe7 was needed.',
      '5.Nc6+': 'Discovered check from your queen, and the knight attacks d8.',
      '6.Nxd8': 'You win the queen for a knight.',
    },
    avoid: 'Play 3...d6 4.Nf3 and only then 4...Nxe4. If you already took on e4, answer 4.Qe2 with 4...Qe7.',
  },
  {
    id: 'qga-rook',
    name: "Queen's Gambit Accepted Trap",
    opening: "Queen's Gambit Accepted",
    side: 'white',
    payoff: 'Wins the rook',
    summary: 'Holding on to the c4 pawn with ...b5 opens the long diagonal to a8.',
    moves: 'd4 d5 c4 dxc4 e3 b5? a4 c6 axb5 cxb5?? Qf3',
    notes: {
      '3...b5': 'Black tries to keep the extra pawn.',
      '4.a4': 'Hit the b5 pawn right away.',
      '4...c6': 'Defends b5.',
      '5...cxb5': 'This opens the long diagonal from f3 to a8. Black is already worse after 4.a4, and 5...Nf6 limits the damage.',
      '6.Qf3': 'The a8 rook is attacked and Black can\u2019t save it without losing a piece.',
    },
    avoid: 'Don\u2019t try to keep the c4 pawn with ...b5. Develop with ...Nf6 and ...e6 and win it back later.',
  },
  {
    id: 'damiano',
    name: 'Punishing the Damiano',
    opening: 'Damiano Defense',
    side: 'white',
    payoff: 'Wins the rook',
    summary: 'Against 2...f6, sacrifice the knight on e5 and fork the king and rook.',
    moves: 'e4 e5 Nf3 f6? Nxe5! fxe5?? Qh5+ g6 Qxe5+ Qe7 Qxh8',
    notes: {
      '2...f6': 'Defends e5 with a pawn but opens the h5\u2013e8 diagonal to Black\u2019s king.',
      '3.Nxe5': 'A knight sacrifice.',
      '3...fxe5': 'Taking is the mistake. 3...Qe7 is Black\u2019s best try.',
      '4.Qh5+': 'Check down the open diagonal.',
      '4...g6': '4...Ke7 is even worse: 5.Qxe5+ Kf7 6.Bc4+ and the king gets hunted down.',
      '5.Qxe5+': 'Fork: check, and the h8 rook is attacked.',
      '6.Qxh8': 'You win the rook and Black\u2019s king is still exposed.',
    },
    avoid: 'Don\u2019t play 2...f6. Defend e5 with 2...Nc6 or 2...d6.',
  },

  // ───────────────────────────── Traps you set as Black ─────────────────────────────
  {
    id: 'stafford-queen',
    name: 'Stafford: "Oh no, my queen!"',
    opening: 'Stafford Gambit',
    side: 'black',
    payoff: 'Checkmate',
    summary: 'Let White take your queen, then mate with your bishops and knight.',
    moves: 'e4 e5 Nf3 Nf6 Nxe5 Nc6!? Nxc6 dxc6 d3 Bc5 Bg5?? Nxe4! Bxd8 Bxf2+ Ke2 Bg4#',
    notes: {
      '3...Nc6': 'The Stafford Gambit. You give a pawn for fast development.',
      '5...Bc5': 'The bishop aims at f2.',
      '6.Bg5': 'Pins your knight to your queen. It looks strong, and it loses.',
      '6...Nxe4': 'Ignore the pin! If 7.dxe4, then 7...Qxg5 wins the piece back.',
      '7.Bxd8': 'White takes the queen.',
      '7...Bxf2+': 'Check. The king has to go to e2.',
      '8...Bg4#': 'Your knight and bishops cover the escape squares, and White\u2019s own pieces block the rest. Mate.',
    },
    avoid: 'As White, play 6.Be2 instead of 6.Bg5.',
  },
  {
    id: 'blackburne-shilling',
    name: 'Blackburne Shilling Gambit',
    opening: 'Italian Game',
    side: 'black',
    payoff: 'Checkmate',
    summary: 'Leave e5 hanging; if White grabs it, your queen and knight mate on f3.',
    moves: 'e4 e5 Nf3 Nc6 Bc4 Nd4!? Nxe5? Qg5! Nxf7?? Qxg2 Rf1 Qxe4+ Be2 Nf3#',
    notes: {
      '3...Nd4': 'A cheeky move that leaves e5 hanging.',
      '4.Nxe5': 'Grabbing the pawn is the mistake. 4.Nxd4 or 4.O-O keeps White better.',
      '4...Qg5': 'Hit the knight and the g2 pawn at once.',
      '5.Nxf7': 'Forking your queen and rook looks great for White, but it\u2019s too slow.',
      '5...Qxg2': 'Now the h1 rook is attacked.',
      '6...Qxe4+': 'Check on the e-file.',
      '7.Be2': 'The only block.',
      '7...Nf3#': 'The e2 bishop is pinned by your queen, so it can\u2019t take. Smothered mate.',
    },
    avoid: 'As White, answer 3...Nd4 with 4.Nxd4 or just 4.O-O.',
  },
  {
    id: 'englund',
    name: 'Englund Gambit Trap',
    opening: 'Englund Gambit',
    side: 'black',
    payoff: 'Checkmate',
    summary: 'Grab b2, pin the c3 bishop, and mate on c1.',
    moves: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4? Qb4+ Bd2 Qxb2 Bc3? Bb4! Qd2 Bxc3 Qxc3 Qc1#',
    notes: {
      '3...Qe7': 'You\u2019ll win back e5 later. The queen also eyes b4.',
      '4.Bf4': 'Natural, but it lets your queen in.',
      '4...Qb4+': 'Check, attacking the f4 bishop and the b2 pawn.',
      '5...Qxb2': 'Now the a1 rook is attacked.',
      '6.Bc3': 'Attacks your queen and walks into a pin. 6.Nc3 was correct.',
      '6...Bb4': 'Pin the bishop to White\u2019s queen.',
      '7...Bxc3': 'Take the bishop. White recaptures and thinks your queen is trapped.',
      '8...Qc1#': 'The queen leaving d1 opened the back rank. Mate.',
    },
    avoid: 'As White, answer 5...Qxb2 with 6.Nc3.',
  },
  {
    id: 'elephant',
    name: 'Elephant Trap',
    opening: "Queen's Gambit Declined",
    side: 'black',
    payoff: 'Wins a piece',
    summary: 'The "pinned" f6 knight isn\u2019t pinned. Give up your queen and win it back with interest.',
    moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7! cxd5 exd5 Nxd5?? Nxd5! Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8',
    notes: {
      '4...Nbd7': 'The bait. The d5 pawn looks loose because the f6 knight seems pinned.',
      '6.Nxd5': 'White grabs the pawn.',
      '6...Nxd5': 'The knight can move after all. Give up your queen.',
      '7.Bxd8': 'White takes the queen.',
      '7...Bb4+': 'Check, and White has to give the queen back.',
      '9...Kxd8': 'You come out a whole piece ahead.',
    },
    avoid: 'As White, don\u2019t take on d5 with the knight. 6.e3 or 6.Nf3 is normal.',
  },
  {
    id: 'lasker-trap',
    name: 'Lasker Trap',
    opening: 'Albin Countergambit',
    side: 'black',
    payoff: 'Wins the queen',
    summary: 'A pawn marches to g1 and promotes to a knight with check.',
    moves: 'd4 d5 c4 e5 dxe5 d4 e3? Bb4+ Bd2 dxe3! Bxb4?? exf2+ Ke2 fxg1=N+! Rxg1 Bg4+',
    notes: {
      '4.e3': 'Natural, but wrong. 4.Nf3 is the main move.',
      '5...dxe3': 'Your pawn now threatens f2, and your bishop on b4 is offered.',
      '6.Bxb4': 'Taking the bishop is the blunder. 6.fxe3 was needed.',
      '6...exf2+': 'Check, and the pawn attacks g1.',
      '7.Ke2': '7.Kxf2 loses the queen to 7...Qxd1.',
      '7...fxg1=N+': 'Promote to a KNIGHT, with check. A new queen would allow Qxd8+ first.',
      '8.Rxg1': '8.Ke1 Qh4+ is just as bad.',
      '8...Bg4+': 'A skewer: the king moves and Bxd1 wins the queen.',
    },
    avoid: 'As White, answer 3...d4 with 4.Nf3, and if you play e3, recapture with 6.fxe3.',
  },
  {
    id: 'noahs-ark',
    name: "Noah's Ark Trap",
    opening: 'Ruy Lopez',
    side: 'black',
    payoff: 'Traps the bishop',
    summary: 'Your queenside pawns box in the Spanish bishop.',
    moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4? c5! Qd5 Be6 Qc6+ Bd7 Qd5 c4',
    notes: {
      '5...b5': 'Push the bishop back to b3.',
      '8.Qxd4': 'Recapturing with the queen is the mistake.',
      '8...c5': 'Hit the queen. Now ...c4 will trap the bishop.',
      '9...Be6': 'Develop with tempo.',
      '10...Bd7': 'Block the check. White\u2019s queen goes back to d5 to eye the a8 rook.',
      '11...c4': 'The bishop on b3 has no squares left. It\u2019s lost.',
    },
    avoid: 'As White, play 8.c3 or 8.a4 instead of 8.Qxd4.',
  },
  {
    id: 'siberian',
    name: 'Siberian Trap',
    opening: 'Smith-Morra Gambit',
    side: 'black',
    payoff: 'Checkmate',
    summary: 'Hit the queen with ...Nd4 and open the c7\u2013h2 diagonal for mate.',
    moves: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4! h3?? Nd4! Nxd4 Qh2#',
    notes: {
      '6...Qc7': 'Your queen aims down the diagonal toward h2.',
      '8...Ng4': 'The knight eyes h2 too.',
      '9.h3': 'Kicking the knight is the blunder.',
      '9...Nd4': 'Attack the queen. Wherever it goes, h2 falls.',
      '10.Nxd4': 'Taking the knight or moving the queen both allow mate.',
      '10...Qh2#': 'The g4 knight protects the queen. Mate.',
    },
    avoid: 'As White, don\u2019t play h3 here. 9.Rd1 or 9.Nb5 is fine.',
  },
  {
    id: 'fishing-pole',
    name: 'Fishing Pole Trap',
    opening: 'Ruy Lopez: Berlin',
    side: 'black',
    payoff: 'Checkmate',
    summary: 'Dangle the knight on g4; if White takes it, the h-file opens toward the king.',
    moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4!? h3 h5! hxg4?? hxg4 Ne1 Qh4 f3 g3 Nc3 Qh1#',
    notes: {
      '4...Ng4': 'The bait.',
      '5...h5': 'Leave the knight hanging.',
      '6.hxg4': 'Taking the knight is the blunder.',
      '6...hxg4': 'Your rook now sees all the way down the h-file.',
      '7.Ne1': 'The knight runs from the g4 pawn.',
      '7...Qh4': 'Threatening ...Qh2 mate.',
      '8.f3': 'Making room for the king.',
      '8...g3': 'Now ...Qh1 mate can\u2019t be stopped, whatever White plays.',
      '9...Qh1#': 'The rook on h8 protects the queen, and the g3 pawn covers f2. Mate.',
    },
    avoid: 'As White, never take the knight. After 5.h3 h5, play 6.Ba4 or 6.d4 and White is better.',
  },
  {
    id: 'kieninger',
    name: 'Kieninger Trap',
    opening: 'Budapest Gambit',
    side: 'black',
    payoff: 'Checkmate',
    summary: 'Offer the bishop; if White takes it, the e2 pawn is pinned and Nd3 is mate.',
    moves: 'd4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5! axb4?? Nd3#',
    notes: {
      '5...Bb4+': 'Develop with check.',
      '6...Qe7': 'Your queen lines up on the e-file with the king.',
      '7.a3': 'White attacks the bishop.',
      '7...Ngxe5': 'Ignore the threat. Your bishop is offered.',
      '8.axb4': 'Taking the bishop is the blunder.',
      '8...Nd3#': 'The e2 pawn is pinned by your queen and can\u2019t take. Smothered mate.',
    },
    avoid: 'As White, answer 7...Ngxe5 with 8.Nxe5 Nxe5 9.e3.',
  },
];

/** Strip ! and ? marks; return the plain SAN list and a mark per ply. */
function parse(moves) {
  const sans = [];
  const marks = [];
  for (const tok of moves.trim().split(/\s+/)) {
    const m = tok.match(/^(.*?)([!?]{1,2})?$/);
    sans.push(m[1]);
    marks.push(m[2] || '');
  }
  return { sans, marks };
}

/** Move label for ply i, like "5.Nxe5" or "5...Bxd1". */
export function moveLabel(i, san) {
  const n = Math.floor(i / 2) + 1;
  return i % 2 === 0 ? `${n}.${san}` : `${n}...${san}`;
}

export const ALL_TRAPS = TRAPS.map((t) => {
  const { sans, marks } = parse(t.moves);
  const notes = sans.map((s, i) => t.notes[moveLabel(i, s)] || null);
  // The opponent's blunder: the last move by the losing side marked ?? (or ? if there's no ??).
  const loserParity = t.side === 'white' ? 1 : 0;
  const blunderAt = [...marks.keys()].filter((i) => i % 2 === loserParity && marks[i] === '??').pop()
    ?? [...marks.keys()].filter((i) => i % 2 === loserParity && marks[i] === '?').pop()
    ?? -1;
  return { ...t, sans, marks, notes, blunderAt };
});
