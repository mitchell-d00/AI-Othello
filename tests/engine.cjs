const assert=require('node:assert/strict');
const test=require('node:test');
const E=require('../src/engine.js');

test('opening, flips and occupied/illegal squares',()=>{
 const b=E.initial();assert.deepEqual(E.validMovesOn(b,1),[19,26,37,44]);
 assert.deepEqual(E.getFlipsOn(b,2,3,1),[[3,3]]);
 const next=E.applyMove(b,2,3,1);assert.equal(next[3][3],1);assert.equal(b[3][3],2);
 assert.equal(E.applyMove(b,0,0,1),null);assert.equal(E.applyMove(b,3,3,1),null);
 assert.equal(E.replay([19]).board.flat().filter(v=>v===1).length,4);
});
test('one placement flips all eight bounded rays',()=>{
 const b=Array.from({length:8},()=>Array(8).fill(0));
 for(const [dr,dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]){b[3+dr][3+dc]=2;b[3+2*dr][3+2*dc]=1;}
 assert.equal(E.getFlipsOn(b,3,3,1).length,8);
 assert.equal(E.applyMove(b,3,3,1).flat().filter(v=>v===2).length,0);
});
test('saved games reject nonmoves, illegal moves and excess length',()=>{
 for(const moves of [[0],[19,19],[64],[-1],[1.5],['19'],null,Array(61).fill(19)])assert.throws(()=>E.replay(moves));
});
test('64 seeded full playouts conserve discs, pass legally and finish honestly',()=>{
 let seed=123456789,passes=0;
 const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 for(let game=0;game<64;game++){
  let line=[],s=E.replay([]);
  while(!s.over){
   const moves=E.validMovesOn(s.board,s.current);assert(moves.length>0);
   const before=s.board.flat().filter(Boolean).length;
   line.push(moves[random(moves.length)]);s=E.replay(line);
   assert.equal(s.board.flat().filter(Boolean).length,before+1);
   assert(s.board.flat().every(v=>[0,1,2].includes(v)));
   if(s.passed){passes++;assert.equal(E.validMovesOn(s.board,s.passed).length,0);assert(E.validMovesOn(s.board,s.current).length>0);}
   assert(line.length<=60);
  }
  assert.equal(E.validMovesOn(s.board,1).length,0);assert.equal(E.validMovesOn(s.board,2).length,0);
  assert.equal(Math.sign(E.terminal(s.board,1)),-Math.sign(E.terminal(s.board,2))||0);
 }
 assert(passes>0,'forced passes must be exercised');
});
test('all three original levels return legal opening and early-game moves',()=>{
 for(const strength of ['quick','solid','sharp'])for(const line of [[],[19],[19,18]]){
  const s=E.replay(line),move=E.chooseMove(s.board,s.current,line,strength);
  assert(E.validMovesOn(s.board,s.current).includes(move));
 }
 const full=Array.from({length:8},()=>Array(8).fill(1));assert.equal(E.chooseMove(full,2,[],'sharp'),null);
});
