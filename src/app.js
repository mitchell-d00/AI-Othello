(() => {
 'use strict';
 const E=OthelloEngine,$=id=>document.getElementById(id),KEY='mitchell-othello-v2';
 const defaults={mode:'cpu',cpuSeat:'2',strength:'solid',boardTheme:'forest',theme:'auto',hints:true,coords:false,sound:false,motion:true,plain:false,sel0:'OpenAI',sel1:'Grok'};
 let prefs={...defaults},line=[],state=E.replay([]),active={mode:'cpu',cpuSeat:'2'},worker=null,timer=0,turnId=0,busy=false,hinted=null,changed=new Set(),images=[null,null],library=[],audio=null,focusIndex=19,storageWarning=false;
 const tell=text=>{$('feedback').textContent=text;};
 const cpu=()=>active.mode==='cpu'?Number(active.cpuSeat):0;
 const cpuTurn=()=>!state.over&&state.current===cpu();
 const name=p=>(p===1?'Black':'White')+(prefs.plain?'':' · '+prefs['sel'+(p-1)]);
 const coordinate=m=>'abcdefgh'[m%8]+(Math.floor(m/8)+1);
 function cleanSettings(raw){
  const clean={...defaults};
  for(const key of Object.keys(defaults)){
   const node=$(key);if(typeof defaults[key]==='boolean'){if(typeof raw?.[key]==='boolean')clean[key]=raw[key];}
   else if(node&&[...node.options].some(o=>o.value===raw?.[key]))clean[key]=raw[key];
  }return clean;
 }
 function documentGame(){return {format:'mitchell-othello-v1',moves:line.slice(),mode:active.mode,cpuSeat:active.cpuSeat};}
 function validateGame(raw){
  if(!raw||raw.format!=='mitchell-othello-v1'||!['hot','cpu'].includes(raw.mode)||!['1','2'].includes(raw.cpuSeat))throw Error('This is not a supported Othello game file.');
  E.replay(raw.moves);return {format:raw.format,moves:raw.moves.slice(),mode:raw.mode,cpuSeat:raw.cpuSeat};
 }
 function persist(){
  try{localStorage.setItem(KEY,JSON.stringify({preferences:prefs,game:documentGame(),library}));return true;}
  catch(error){if(!storageWarning){storageWarning=true;tell('Browser storage is unavailable or full. Export a game to keep it.');}return false;}
 }
 function stopCpu(){turnId++;clearTimeout(timer);if(worker)worker.terminate();worker=null;busy=false;}
 function sound(){if(!prefs.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.frequency.setValueAtTime(430,audio.currentTime);g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);o.start();o.stop(audio.currentTime+.1);}catch(error){}}
 function paintDisc(node,p){node.textContent=prefs.plain?'':E.AIS[prefs['sel'+(p-1)]];node.style.backgroundImage=images[p-1]?'url("'+images[p-1]+'")':'';if(images[p-1])node.textContent='';}
 function draw(){
  document.documentElement.dataset.board=prefs.boardTheme;document.documentElement.dataset.ui=prefs.theme;document.documentElement.dataset.motion=prefs.motion?'on':'off';
  const moves=E.validMovesOn(state.board,state.current),human=!state.over&&!busy&&!cpuTurn();
  const scores=[0,0];state.board.flat().forEach(v=>{if(v)scores[v-1]++;});
  const oldFocus=document.activeElement?.dataset?.index;
  $('board').replaceChildren();
  for(let m=0;m<64;m++){
   const r=Math.floor(m/8),c=m%8,v=state.board[r][c],valid=human&&moves.includes(m),cell=document.createElement('button');
   cell.type='button';cell.className='cell';cell.dataset.index=m;cell.tabIndex=m===focusIndex?0:-1;
   cell.setAttribute('aria-label',coordinate(m)+': '+(v?name(v)+' disc':valid?'legal move, flips '+E.getFlipsOn(state.board,r,c,state.current).length+' discs':'empty'));
   if(v){const disc=document.createElement('span');disc.className='disc p'+v+(prefs.motion&&changed.has(m)?' changed':'');paintDisc(disc,v);cell.append(disc);}
   if(valid&&prefs.hints)cell.classList.add('valid');
   if(m===hinted&&valid)cell.classList.add('valid','hinted');
   if(line.at(-1)===m)cell.classList.add('last');
   if(prefs.coords){const label=document.createElement('span');label.className='coordinate';label.textContent=coordinate(m);cell.append(label);}
   cell.addEventListener('click',()=>{focusIndex=m;if(valid)move(m);else if(!busy&&!state.over)tell('Choose an empty square that traps an opposing line.');});
   cell.addEventListener('keydown',event=>{
    const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8};
    if(event.key in offsets){event.preventDefault();focusIndex=(m+offsets[event.key]*(document.documentElement.dataset.flipped==='true'?-1:1)+64)%64;const next=$('board').querySelector('[data-index="'+focusIndex+'"]');cell.tabIndex=-1;next.tabIndex=0;next.focus();}
   });$('board').append(cell);
  }
  changed.clear();
  if(oldFocus!==undefined)$('board').querySelector('[data-index="'+focusIndex+'"]')?.focus({preventScroll:true});
  for(let i=0;i<2;i++){$('score'+i).textContent=scores[i];$('name'+i).textContent=name(i+1);$('who'+i).textContent=active.mode==='hot'?'Player '+(i+1):cpu()===i+1?'Computer':'You';$('panel'+i).classList.toggle('active',!state.over&&state.current===i+1);paintDisc($('mini'+i),i+1);$('clear'+i).hidden=!images[i];}
  $('status').textContent=state.over?(scores[0]===scores[1]?'A draw · '+scores[0]+' each':(scores[0]>scores[1]?'Black':'White')+' wins · '+Math.max(...scores)+'–'+Math.min(...scores)):name(state.current)+(busy?' is thinking…':' to move');
  $('detail').textContent=state.over?'Both sides have no legal move. Start another game or save this one.':state.passed?name(state.passed)+' has no legal move; the turn passed automatically.':busy?'Local computer search. You can still use the page or undo.':moves.length+' legal '+(moves.length===1?'move':'moves')+' · '+(64-scores[0]-scores[1])+' empty squares';
  $('move-count').textContent='Move '+(line.length+1);$('undo').disabled=!line.length;$('hint').disabled=!human;$('history').replaceChildren();
  line.forEach((m,i)=>{const node=document.createElement('span');node.className='move';node.textContent=(i+1)+'. '+coordinate(m);$('history').append(node);});
  $('level-note').textContent={quick:'Quick: immediate flips and square values.',solid:'Solid: four-ply search and the original endgame policy.',sharp:'Sharp: six-ply search, original opening book and endgame policy.'}[prefs.strength];
 }
 function move(m){
  if(state.over)return;
  const flips=E.getFlipsOn(state.board,Math.floor(m/8),m%8,state.current);if(!flips.length)return;
  changed=new Set([m,...flips.map(([r,c])=>r*8+c)]);line.push(m);state=E.replay(line);hinted=null;sound();persist();draw();queueCpu();
 }
 function queueCpu(){
  if(!cpuTurn())return;
  busy=true;draw();const id=++turnId;
  timer=setTimeout(()=>{
   if(id!==turnId)return;
   const fallback=()=>{if(id!==turnId)return;worker?.terminate();worker=null;busy=false;tell('Background search is unavailable; this turn uses Quick.');move(E.chooseMove(state.board,state.current,line,'quick'));};
   try{
    const url=URL.createObjectURL(new Blob([OTHELLO_WORKER_SOURCE],{type:'text/javascript'}));
    try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
    worker.onmessage=event=>{if(id!==turnId)return;if(event.data.error){fallback();return;}const m=event.data.move;worker.terminate();worker=null;busy=false;if(E.validMovesOn(state.board,state.current).includes(m))move(m);else{tell('Computer returned an invalid move; no move was applied.');draw();}};
    worker.onerror=event=>{event.preventDefault();fallback();};worker.postMessage({board:state.board,current:state.current,line,strength:prefs.strength});
   }catch(error){fallback();}
  },180);
 }
 function newGame(){
  if(line.length&&!state.over&&!confirm('Start a new game? The current game will be replaced. Save a named copy first to keep it.'))return;
  stopCpu();active={mode:$('mode').value,cpuSeat:$('cpuSeat').value};prefs.mode=active.mode;prefs.cpuSeat=active.cpuSeat;line=[];state=E.replay([]);hinted=null;tell('New game. Black plays first.');persist();draw();queueCpu();
 }
 function loadGame(raw){const valid=validateGame(raw);stopCpu();line=valid.moves;active={mode:valid.mode,cpuSeat:valid.cpuSeat};$('mode').value=active.mode;$('cpuSeat').value=active.cpuSeat;state=E.replay(line);hinted=null;persist();draw();queueCpu();}
 function renderLibrary(){
  $('library').replaceChildren();for(const game of library){const li=document.createElement('li');li.className='library-item';const title=document.createElement('span');title.textContent=game.name;const actions=document.createElement('span'),open=document.createElement('button'),remove=document.createElement('button');open.textContent='Open';open.setAttribute('aria-label','Open '+game.name);open.onclick=()=>{if(line.length&&!confirm('Replace the current game with '+game.name+'?'))return;try{loadGame(game.game);tell('Opened '+game.name);}catch(error){tell(error.message);}};remove.textContent='Delete';remove.setAttribute('aria-label','Delete '+game.name);remove.onclick=()=>{if(!confirm('Delete saved game '+game.name+'?'))return;library=library.filter(x=>x.id!==game.id);persist();renderLibrary();};actions.append(open,remove);li.append(title,actions);$('library').append(li);}
 }
 for(let i=0;i<2;i++){
  for(const [key,symbol]of Object.entries(E.AIS)){$('sel'+i).append(new Option(symbol+' '+key,key));}
  $('file'+i).onchange=event=>{const file=event.target.files[0];event.target.value='';if(!file)return;if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>5*1024*1024){tell('Choose a PNG, JPEG, WebP or GIF under 5 MB.');return;}const reader=new FileReader();reader.onload=()=>{images[i]=reader.result;draw();tell('Your image stays in this tab; it is not uploaded or included in saved games.');};reader.onerror=()=>tell('The image could not be read.');reader.readAsDataURL(file);};$('clear'+i).onclick=()=>{images[i]=null;draw();};
 }
 let restored=false;
 try{const raw=JSON.parse(localStorage.getItem(KEY)||'null');if(raw){prefs=cleanSettings(raw.preferences);library=(Array.isArray(raw.library)?raw.library:[]).slice(0,20).filter(item=>{try{return typeof item.name==='string'&&item.name.length<=50&&typeof item.id==='string'&&!!validateGame(item.game);}catch(error){return false;}});if(raw.game){const game=validateGame(raw.game);line=game.moves;active={mode:game.mode,cpuSeat:game.cpuSeat};state=E.replay(line);restored=true;}}}catch(error){tell('A saved game could not be restored. A new game is ready.');}
 for(const key of Object.keys(defaults)){
  const node=$(key);if(typeof defaults[key]==='boolean')node.checked=prefs[key];else node.value=prefs[key];
  node.addEventListener('change',()=>{prefs[key]=node.type==='checkbox'?node.checked:node.value;if(key==='mode'||key==='cpuSeat'){tell('Start a new game to apply the mode or colour change.');persist();return;}if(key==='strength'&&busy)tell('The new level applies on the next computer turn.');persist();draw();});
 }
 if(restored){$('mode').value=active.mode;$('cpuSeat').value=active.cpuSeat;}
 $('undo').onclick=()=>{stopCpu();do{if(!line.length)break;const mover=E.replay(line.slice(0,-1)).current;line.pop();if(active.mode==='hot'||mover!==cpu())break;}while(line.length);state=E.replay(line);hinted=null;persist();draw();tell('Turn undone.');queueCpu();};
 $('hint').onclick=()=>{if(busy||cpuTurn()||state.over)return;hinted=E.chooseMove(state.board,state.current,line,'quick');draw();tell('Try '+coordinate(hinted)+'. A quick suggestion based on square value and immediate flips.');};
 $('new').onclick=newGame;
 $('save').onclick=()=>{const label=$('save-name').value.trim()||'Game '+(library.length+1);if(library.length>=20){tell('Your library has 20 games. Export or delete a copy before adding another.');return;}const item={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),name:label,game:documentGame()};library.push(item);if(!persist()){library.pop();return;}renderLibrary();tell('Saved '+label+' in this browser.');};
 $('export').onclick=()=>{const blob=new Blob([JSON.stringify(documentGame(),null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mitchell-othello.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 $('import').onchange=async event=>{const file=event.target.files[0];event.target.value='';if(!file)return;if(file.size>50000){tell('That game file is too large.');return;}try{const valid=validateGame(JSON.parse(await file.text()));if(line.length&&!confirm('Replace the current game with the imported game?'))return;loadGame(valid);tell('Imported and checked every move.');}catch(error){tell('Import refused: '+error.message);}};
 renderLibrary();draw();queueCpu();MitchellComfort.attach(KEY+'-colors',true);
})();
