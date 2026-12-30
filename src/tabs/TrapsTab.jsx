import { pkey } from '../profile/store';
import { useEffect, useMemo, useRef, useState } from 'react';
import Board from '../components/Board';
import { lastMoveOf, replay } from '../components/common';
import { ALL_TRAPS, moveLabel } from '../data/traps';

// Spaced repetition (Leitner boxes). A perfect drill moves a trap up one box and pushes its next
// review further out; any mistake sends it back to box 0, due again right away.
const STORE_KEY = 'chess-trainer-traps-v1';
const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30, 60];
const MEMORIZED_BOX = 3; // a trap counts as memorized once it's survived a 7-day gap
const DAY = 24 * 60 * 60 * 1000;

function loadSrs() {
  try {
    return JSON.parse(localStorage.getItem(pkey(STORE_KEY))) || {};
  } catch {
    return {};
  }
}
function saveSrs(s) {
  try {
    localStorage.setItem(pkey(STORE_KEY), JSON.stringify(s));
  } catch {
    /* storage unavailable — progress just won't persist */
  }
}

function status(rec, now) {
  if (!rec) return { kind: 'new', label: 'New' };
  if (rec.due <= now) return { kind: 'due', label: 'Due' };
  const days = Math.ceil((rec.due - now) / DAY);
  return { kind: rec.box >= MEMORIZED_BOX ? 'memorized' : 'learning', label: days <= 1 ? 'Tomorrow' : `In ${days}d` };
}

const MARK_CLASS = { '!': 'good', '!?': 'good', '?': 'bad', '??': 'bad', '?!': 'bad' };

export default function TrapsTab({ active, onContinueInCoach }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [trapId, setTrapId] = useState(ALL_TRAPS[0].id);
  const [mode, setMode] = useState('learn'); // 'learn' | 'drill'
  const [ply, setPly] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrongHere, setWrongHere] = useState(0);
  const [flash, setFlash] = useState(null);
  const [srs, setSrs] = useState(loadSrs);
  const [queue, setQueue] = useState([]); // ids still to go in a review session
  const [now, setNow] = useState(() => Date.now());
  const [promo, setPromo] = useState(null); // { from, to } while choosing a promotion piece
  const [run, setRun] = useState(0); // bumps on every (re)start so the auto-play effect always re-arms
  const timer = useRef(null);
  const flashTimer = useRef(null);

  const trap = ALL_TRAPS.find((t) => t.id === trapId);
  const side = trap.side === 'white' ? 'w' : 'b';
  const game = useMemo(() => replay(trap.sans.slice(0, ply)), [trap, ply]);
  const done = ply >= trap.sans.length;
  const turn = game.turn();
  const expected = trap.sans[ply];
  const expectedMove = useMemo(() => {
    if (!expected) return null;
    const m = replay(trap.sans.slice(0, ply)).move(expected);
    return { from: m.from, to: m.to };
  }, [trap, ply, expected]);

  // Refresh "due" status when the tab is opened (reviews come due while the app sits open).
  useEffect(() => {
    if (active) setNow(Date.now());
  }, [active]);

  const dueIds = ALL_TRAPS.filter((t) => srs[t.id] && srs[t.id].due <= now).map((t) => t.id);
  const newIds = ALL_TRAPS.filter((t) => !srs[t.id]).map((t) => t.id);
  const memorized = ALL_TRAPS.filter((t) => (srs[t.id]?.box ?? 0) >= MEMORIZED_BOX).length;

  const visible = ALL_TRAPS.filter(
    (t) =>
      (filter === 'all' || t.side === filter) &&
      (!query || `${t.name} ${t.opening}`.toLowerCase().includes(query.toLowerCase())),
  );

  function showFlash(square, color, ms) {
    clearTimeout(flashTimer.current);
    setFlash({ square, color });
    flashTimer.current = setTimeout(() => setFlash(null), ms);
  }

  function start(id, newMode, newQueue = queue) {
    clearTimeout(timer.current);
    setTrapId(id);
    setMode(newMode);
    setQueue(newQueue);
    setRun((r) => r + 1);
    setPromo(null);
    setPly(0);
    setMistakes(0);
    setWrongHere(0);
    setFlash(null);
  }

  function startReview() {
    const ids = [...dueIds].sort((a, b) => srs[a].due - srs[b].due);
    if (ids.length) start(ids[0], 'drill', ids.slice(1));
  }

  function nextInQueue() {
    if (queue.length) start(queue[0], 'drill', queue.slice(1));
  }

  function randomDrill(pool) {
    // favor traps you know least
    const weights = pool.map((t) => (INTERVAL_DAYS.length - (srs[t.id]?.box ?? 0)) ** 2);
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    const pick = pool.find((_, i) => (r -= weights[i]) < 0) ?? pool[0];
    start(pick.id, 'drill', []);
  }

  // Drill: auto-play the opponent's moves
  useEffect(() => {
    if (mode !== 'drill' || done || turn === side) return;
    timer.current = setTimeout(() => setPly((p) => p + 1), 550);
    return () => clearTimeout(timer.current);
  }, [mode, done, turn, side, ply, run]);

  // Drill: record the result in the spaced-repetition schedule
  const recorded = useRef(null);
  useEffect(() => {
    if (mode !== 'drill' || !done || recorded.current === trapId) return;
    recorded.current = trapId;
    const t = Date.now();
    setNow(t);
    setSrs((s) => {
      const cur = s[trapId] || { box: 0, runs: 0, perfect: 0, lapses: 0 };
      const ok = mistakes === 0;
      // Only a drill that was due (or a brand-new trap) moves the schedule forward, so drilling
      // the same trap five times in a row doesn't fake a month of memory. Mistakes always count.
      const wasDue = !s[trapId] || s[trapId].due <= t;
      const box = !ok ? 0 : wasDue ? Math.min(cur.box + 1, INTERVAL_DAYS.length - 1) : cur.box;
      const next = {
        ...s,
        [trapId]: {
          box,
          due: !ok ? t : wasDue ? t + INTERVAL_DAYS[box] * DAY : cur.due,
          runs: cur.runs + 1,
          perfect: cur.perfect + (ok ? 1 : 0),
          lapses: cur.lapses + (ok ? 0 : 1),
          last: mistakes,
        },
      };
      saveSrs(next);
      return next;
    });
  }, [mode, done, trapId, mistakes]);
  useEffect(() => {
    if (ply === 0) recorded.current = null;
  }, [ply]);

  function onMove({ from, to }) {
    if (done) return false;
    if (mode === 'learn') {
      if (expectedMove && from === expectedMove.from && to === expectedMove.to) {
        setPly(ply + 1);
        return true;
      }
      showFlash(to, 'rgba(220,50,50,.55)', 500);
      return false;
    }
    const legal = replay(trap.sans.slice(0, ply)).moves({ verbose: true }).filter((m) => m.from === from && m.to === to);
    if (!legal.length) return false;
    if (legal.length > 1) {
      // A promotion: let the player choose the piece (the Lasker Trap needs a knight).
      setPromo({ from, to });
      return false;
    }
    return judge(legal[0].san, to);
  }

  function choosePromotion(piece) {
    const { from, to } = promo;
    setPromo(null);
    const m = replay(trap.sans.slice(0, ply)).moves({ verbose: true }).find((x) => x.from === from && x.to === to && x.promotion === piece);
    if (m) judge(m.san, to);
  }

  function judge(san, to) {
    if (san === expected) {
      setPly(ply + 1);
      setWrongHere(0);
      showFlash(to, 'rgba(40,190,90,.55)', 400);
      return true;
    }
    setMistakes((m) => m + 1);
    setWrongHere((w) => w + 1);
    showFlash(to, 'rgba(220,50,50,.6)', 600);
    return false;
  }

  // keyboard navigation in learn mode
  useEffect(() => {
    const h = (e) => {
      if (!active || mode !== 'learn' || e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') setPly((p) => Math.min(trap.sans.length, p + 1));
      if (e.key === 'ArrowLeft') setPly((p) => Math.max(0, p - 1));
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [mode, trap, active]);

  const arrows = [];
  if (expectedMove && (mode === 'learn' || (mode === 'drill' && wrongHere > 0 && turn === side))) {
    arrows.push({ startSquare: expectedMove.from, endSquare: expectedMove.to, color: mode === 'learn' ? 'rgba(40,120,230,.8)' : 'rgba(30,170,80,.9)' });
  }

  const lastIdx = ply - 1;
  const lastNote = lastIdx >= 0 ? trap.notes[lastIdx] : null;
  const isBlunder = lastIdx === trap.blunderAt;
  const rec = srs[trapId];
  const st = status(rec, now);
  const nextDays = rec ? Math.ceil((rec.due - now) / DAY) : 0;

  return (
    <div className="layout openings traps">
      <aside className="panel left">
        <div className="card">
          <input className="search" placeholder="Search traps…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="seg">
            {['all', 'white', 'black'].map((f) => (
              <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : `As ${f[0].toUpperCase() + f.slice(1)}`}
              </button>
            ))}
          </div>
          <div className="btn-row">
            <button className="btn small primary" disabled={!dueIds.length} onClick={startReview}>
              🔁 Review due ({dueIds.length})
            </button>
            {newIds.length > 0 && (
              <button className="btn small" onClick={() => start(newIds[0], 'learn', [])}>
                ✨ Learn a new trap ({newIds.length})
              </button>
            )}
            <button className="btn small" onClick={() => randomDrill(visible.length ? visible : ALL_TRAPS)}>🎲 Random drill</button>
          </div>
          <div className="muted small">
            Memorized: {memorized} / {ALL_TRAPS.length}. A perfect drill pushes the next review further out (1, 3, 7, 14, 30 days); a miss brings it back today.
          </div>
        </div>
        <div className="card grow scroll">
          {visible.map((t) => {
            const s = status(srs[t.id], now);
            return (
              <button key={t.id} className={`line-item trap-item ${t.id === trapId ? 'active' : ''}`} onClick={() => start(t.id, mode, [])}>
                <span className={`side-dot ${t.side}`} />
                <span className="grow">
                  {t.name}
                  <span className="muted small trap-sub">{t.opening} · {t.payoff}</span>
                </span>
                <span className={`badge srs-${s.kind}`}>{s.kind === 'memorized' ? '✓ ' : ''}{s.label}</span>
              </button>
            );
          })}
          {!visible.length && <div className="muted small">No traps match.</div>}
        </div>
      </aside>

      <div className="board-col">
        <Board
          fen={game.fen()}
          orientation={side === 'w' ? 'white' : 'black'}
          movableColor={done ? null : mode === 'learn' ? turn : turn === side ? side : null}
          onMove={onMove}
          arrows={arrows}
          lastMove={lastMoveOf(game)}
          flash={flash}
        />
        {mode === 'learn' && (
          <div className="btn-row center">
            <button className="btn" onClick={() => setPly(0)}>⏮</button>
            <button className="btn" onClick={() => setPly(Math.max(0, ply - 1))}>◀</button>
            <button className="btn primary" onClick={() => setPly(Math.min(trap.sans.length, ply + 1))}>Next ▶</button>
            <button className="btn" onClick={() => setPly(trap.sans.length)}>⏭</button>
          </div>
        )}
      </div>

      <aside className="panel">
        <div className="card">
          <h3>
            {trap.name} <span className={`badge srs-${st.kind}`}>{st.label}</span>
          </h3>
          <div className="muted small">
            {trap.opening} · you play {trap.side} · {trap.payoff}
          </div>
          <p className="small">{trap.summary}</p>
          <div className="seg">
            <button className={mode === 'learn' ? 'on' : ''} onClick={() => start(trapId, 'learn', [])}>📘 Learn</button>
            <button className={mode === 'drill' ? 'on' : ''} onClick={() => start(trapId, 'drill', queue)}>🎯 Drill</button>
          </div>
          {queue.length > 0 && <div className="muted small">Review session: {queue.length} more after this one.</div>}
        </div>

        <div className={`card status ${done ? 'over' : ''}`}>
          {mode === 'learn' ? (
            <div className="trap-note">
              {lastIdx >= 0 ? (
                <div>
                  <b className={`mark ${MARK_CLASS[trap.marks[lastIdx]] || ''}`}>
                    {moveLabel(lastIdx, trap.sans[lastIdx])}
                    {trap.marks[lastIdx]}
                  </b>
                  {isBlunder && <span className="badge srs-due">The mistake</span>}
                  {lastNote && <p className="small">{lastNote}</p>}
                </div>
              ) : (
                <p className="small">Step through the trap. Press Next, use →, or play the move on the board.</p>
              )}
              {done ? (
                <div>
                  <strong>{trap.payoff}!</strong>
                  <p className="small"><b>If it’s played on you:</b> {trap.avoid}</p>
                  <button className="btn primary" onClick={() => start(trapId, 'drill', [])}>🎯 Drill it from memory</button>
                </div>
              ) : (
                <div className="muted small">Next: {moveLabel(ply, expected)}</div>
              )}
            </div>
          ) : done ? (
            <div>
              <strong>{mistakes === 0 ? `🏆 Perfect! ${trap.payoff}.` : `${trap.payoff}, with ${mistakes} mistake${mistakes > 1 ? 's' : ''}.`}</strong>
              <p className="small">
                {mistakes === 0
                  ? rec && rec.due > now
                    ? `Next review: ${nextDays <= 1 ? 'tomorrow' : `in ${nextDays} days`}.`
                    : 'Nice.'
                  : 'It\u2019s back in today\u2019s reviews. Step through it in 📘 Learn, then drill it again.'}
              </p>
              <p className="small"><b>If it’s played on you:</b> {trap.avoid}</p>
              <div className="btn-row">
                {queue.length > 0 ? (
                  <button className="btn primary" onClick={nextInQueue}>Next trap ({queue.length} left)</button>
                ) : (
                  <button className="btn primary" onClick={() => start(trapId, 'drill', [])}>Again</button>
                )}
                <button className="btn" onClick={() => start(trapId, 'learn', [])}>📘 Learn</button>
              </div>
            </div>
          ) : promo ? (
            <div>
              <span>Promote to:</span>
              <div className="btn-row">
                {[['q', 'Queen'], ['r', 'Rook'], ['b', 'Bishop'], ['n', 'Knight']].map(([p, label]) => (
                  <button key={p} className="btn" onClick={() => choosePromotion(p)}>{label}</button>
                ))}
                <button className="btn" onClick={() => setPromo(null)}>Cancel</button>
              </div>
            </div>
          ) : turn === side ? (
            <span>
              Your move. {wrongHere > 0 ? <>Not quite: the trap move is <b>{expected}</b> (green arrow).</> : 'How does the trap go?'}
              <span className="muted small"> Mistakes: {mistakes}</span>
            </span>
          ) : (
            <span className="muted">Opponent is playing…</span>
          )}
          {done && (
            <button className="btn" onClick={() => onContinueInCoach(trap.sans, side)}>
              🔍 Keep playing from here with the Coach
            </button>
          )}
        </div>

        <div className="card grow">
          <h3>Moves</h3>
          <div className="line-moves">
            {trap.sans.map((s, i) => {
              const hidden = mode === 'drill' && i >= ply;
              return (
                <span
                  key={i}
                  className={`lm ${i === ply - 1 ? 'active' : ''} ${hidden ? 'hidden' : ''} ${i === trap.blunderAt && !hidden ? 'blunder' : ''}`}
                  onClick={() => mode === 'learn' && setPly(i + 1)}
                >
                  {i % 2 === 0 && <span className="move-no">{i / 2 + 1}.</span>}
                  {hidden ? '···' : s + trap.marks[i]}
                </span>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
