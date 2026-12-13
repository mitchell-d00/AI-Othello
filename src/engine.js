const OthelloEngine = (() => {
const SIZE = 8, EMPTY = 0, P1 = 1, P2 = 2;
const AIS = {
  OpenAI:  "◎",
  Grok:    "✕",
  Copilot: "◈",
  Meta:    "∞",
  Gemini:  "✦",
  Claude:  "✳"
};
const DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const WEIGHTS = [
  [120,-20, 20,  5,  5, 20,-20,120],
  [-20,-40, -5, -5, -5, -5,-40,-20],
  [ 20, -5, 15,  3,  3, 15, -5, 20],
  [  5, -5,  3,  3,  3,  3, -5,  5],
  [  5, -5,  3,  3,  3,  3, -5,  5],
  [ 20, -5, 15,  3,  3, 15, -5, 20],
  [-20,-40, -5, -5, -5, -5,-40,-20],
  [120,-20, 20,  5,  5, 20,-20,120]
];
const BOOK = {
  "": 19,
  "19": 26,
  "19,26": 37,
  "19,18": 26,
  "19,20": 26,
  "19,29": 26
};


const opponent = p => p === P1 ? P2 : P1;
const inside = (r,c) => r>=0 && r<SIZE && c>=0 && c<SIZE;
function getFlipsOn(grid, row, col, player) {
  if (grid[row][col] !== EMPTY) return [];
  const flips = [];
  const opp = opponent(player);
  for (const [dr, dc] of DIRS) {
    let r = row + dr, c = col + dc;
    const run = [];
    while (inside(r, c) && grid[r][c] === opp) {
      run.push([r, c]);
      r += dr; c += dc;
    }
    if (run.length && inside(r, c) && grid[r][c] === player) flips.push(...run);
  }
  return flips;
}
function validMovesOn(grid, player) {
  const moves = [];
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++)
      if (getFlipsOn(grid, r, c, player).length) moves.push(r * SIZE + c);
  return moves;
}

function applyMove(grid, row, col, player) {
  const flips = getFlipsOn(grid, row, col, player);
  if (!flips.length) return null;
  const next = grid.map(r => r.slice());
  next[row][col] = player;
  for (const [r, c] of flips) next[r][c] = player;
  return next;
}

function chooseMove(grid, player, history, strength = "solid") {
  const moves = validMovesOn(grid, player);
  if (!moves.length) return null;
  const key = history.join(",");
  if (BOOK[key] != null && moves.includes(BOOK[key]) && strength !== "quick") return BOOK[key];
  if (strength === "quick") return quickMove(grid, player, moves);
  const depth = strength === "sharp" ? 6 : 4;
  let best = moves[0], bestScore = -Infinity;
  const ordered = orderMoves(grid, player, moves);
  for (const m of ordered) {
    const row = (m / SIZE) | 0, col = m % SIZE;
    const next = applyMove(grid, row, col, player);
    const score = -negamax(next, opponent(player), depth - 1, -Infinity, Infinity, empties(next));
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

function quickMove(grid, player, moves) {
  let best = moves[0], bestScore = -Infinity;
  for (const m of moves) {
    const row = (m / SIZE) | 0, col = m % SIZE;
    const flips = getFlipsOn(grid, row, col, player);
    let score = WEIGHTS[row][col] + flips.length * 2;
    if ((row === 0 || row === 7) && (col === 0 || col === 7)) score += 80;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

function orderMoves(grid, player, moves) {
  return moves.slice().sort((a, b) => {
    const ar = (a / SIZE) | 0, ac = a % SIZE, br = (b / SIZE) | 0, bc = b % SIZE;
    return (WEIGHTS[br][bc] + getFlipsOn(grid, br, bc, player).length) -
           (WEIGHTS[ar][ac] + getFlipsOn(grid, ar, ac, player).length);
  });
}

function empties(grid) {
  let n = 0;
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (grid[r][c] === EMPTY) n++;
  return n;
}

function negamax(grid, player, depth, alpha, beta, empty) {
  const moves = validMovesOn(grid, player);
  if (!moves.length) {
    const oppMoves = validMovesOn(grid, opponent(player));
    if (!oppMoves.length) return terminal(grid, player);
    return -negamax(grid, opponent(player), depth, -beta, -alpha, empty);
  }
  if (depth <= 0 || empty === 0) return evaluate(grid, player);
  const end = empty <= depth + 1;
  const ordered = orderMoves(grid, player, moves);
  let best = -Infinity;
  for (const m of ordered) {
    const row = (m / SIZE) | 0, col = m % SIZE;
    const next = applyMove(grid, row, col, player);
    const score = -negamax(next, opponent(player), end ? empty : depth - 1, -beta, -alpha, empty - 1);
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

function terminal(grid, player) {
  let me = 0, opp = 0;
  const other = opponent(player);
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
    if (grid[r][c] === player) me++;
    else if (grid[r][c] === other) opp++;
  }
  if (me === opp) return 0;
  return (me > opp ? 1 : -1) * (10000 + me - opp);
}

function evaluate(grid, player) {
  const other = opponent(player);
  let pos = 0, me = 0, opp = 0, frontier = 0;
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
    const v = grid[r][c];
    if (!v) continue;
    const sign = v === player ? 1 : -1;
    pos += sign * WEIGHTS[r][c];
    if (v === player) me++; else opp++;
    let edge = false;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc;
      if (inside(nr, nc) && grid[nr][nc] === EMPTY) { edge = true; break; }
    }
    if (edge) frontier += sign;
  }
  const myMoves = validMovesOn(grid, player).length;
  const oppMoves = validMovesOn(grid, other).length;
  const mobility = (myMoves - oppMoves) * 8;
  const disc = me + opp > 48 ? (me - opp) * 4 : (opp - me);
  const corners = cornerBonus(grid, player);
  return pos + mobility - frontier * 3 + disc + corners;
}

function cornerBonus(grid, player) {
  const corners = [[0,0],[0,7],[7,0],[7,7]];
  let score = 0;
  for (const [r, c] of corners) {
    const v = grid[r][c];
    if (!v) continue;
    score += (v === player ? 25 : -25);
  }
  return score;
}


function initial() {
 const grid=Array.from({length:8},()=>Array(8).fill(0));
 grid[3][3]=2;grid[3][4]=1;grid[4][3]=1;grid[4][4]=2;return grid;
}
function replay(moves) {
 if (!Array.isArray(moves) || moves.length>60) throw Error('Invalid move list');
 let grid=initial(),player=1,over=false,passed=0;
 for (const move of moves) {
  if (over || !Number.isInteger(move) || move<0 || move>63) throw Error('Invalid move');
  const next=applyMove(grid,Math.floor(move/8),move%8,player);
  if (!next) throw Error('Illegal move in saved game');
  grid=next;const other=opponent(player);passed=0;
  if(validMovesOn(grid,other).length)player=other;
  else if(validMovesOn(grid,player).length)passed=other;
  else over=true;
 }
 return {board:grid,current:player,over,passed};
}
return {initial,replay,getFlipsOn,validMovesOn,applyMove,chooseMove,evaluate,terminal,AIS};
})();
if (typeof module !== 'undefined') module.exports=OthelloEngine;
