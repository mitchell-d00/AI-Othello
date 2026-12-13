// Palette values and contrast rule follow Mitchell D Chess (MIT), reviewed at
// facbdb1ab17ef9751fc2abbffc645955db6ddade, src/app/settings.js.
const MitchellComfort=(()=>{
 const boards=[['forest','Club green','#21694f','#1d6048'],['tournament','Tournament','#eeeed2','#769656'],['walnut','Walnut','#f0d9b5','#b58863'],['ocean','Ocean','#dee3e6','#8ca2ad'],['slate','Slate','#d7dbe1','#5f6d7c'],['coral','Coral','#f6e3d8','#d27d63'],['violet','Violet','#e7e0f0','#8a6fb0'],['midnight','Midnight','#9aa4b1','#3c4655'],['mint','Mint','#e6f2ea','#5aa77b'],['contrast','High contrast','#ffffff','#626b78'],['sand','Blue & sand','#fff3c4','#4f6e94']];
 const pieces=[['classic','Classic','#fbfaf5','#262321'],['ivory','Ivory & ebony','#f2e6cc','#3b2b1f'],['ice','Ice & fire','#dcf0ff','#c2382a'],['metal','Gold & silver','#e8c35a','#9aa4ae'],['mint','Mint & plum','#c8f0da','#5b2d6e'],['sky','Sky & ink','#9fd2ff','#1f2c4d'],['contrast','High contrast','#ffffff','#000000']];
 const valid=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
 function ink(hex){const n=parseInt(hex.slice(1),16),channels=[n>>16,(n>>8)&255,n&255].map(c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4;});const l=.2126*channels[0]+.7152*channels[1]+.0722*channels[2]+.05;return l/.05>=1.05/l?'#000000':'#ffffff';}
 function attach(storageKey,isOthello){
  const $=id=>document.getElementById(id),root=document.documentElement;
  const chosen=boards.find(b=>b[0]===$('boardTheme').value)||boards[0];
  let state={preset:chosen[0],light:chosen[2],dark:chosen[3],first:isOthello?'#262321':'#ba4936',second:isOthello?'#fbfaf5':'#283337',piecePreset:'custom',lastmove:true,flipped:false};
  try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');if(saved){for(const key of ['light','dark','first','second'])if(valid(saved[key]))state[key]=saved[key];if(boards.some(b=>b[0]===saved.preset)||saved.preset==='custom')state.preset=saved.preset;if(pieces.some(p=>p[0]===saved.piecePreset)||saved.piecePreset==='custom')state.piecePreset=saved.piecePreset;for(const key of ['lastmove','flipped'])if(typeof saved[key]==='boolean')state[key]=saved[key];}}catch(error){}
  const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));}catch(error){}};
  function apply(){root.style.setProperty('--felt',state.dark);root.style.setProperty('--felt2',state.light);root.style.setProperty('--sq-light',state.light);root.style.setProperty('--piece0',state.first);root.style.setProperty('--piece1',state.second);root.style.setProperty('--piece0-line',ink(state.first));root.style.setProperty('--piece1-line',ink(state.second));root.dataset.lastmove=state.lastmove?'on':'off';root.dataset.flipped=String(state.flipped);for(const [id,key]of [['lightSquare','light'],['darkSquare','dark'],['firstPiece','first'],['secondPiece','second']])$(id).value=state[key];$('lastmove').checked=state.lastmove;$('flipBoard').checked=state.flipped;}
  $('boardTheme').value=state.preset;$('pieceTheme').value=state.piecePreset;
  $('boardTheme').addEventListener('change',()=>{state.preset=$('boardTheme').value;const preset=boards.find(b=>b[0]===state.preset);if(preset){state.light=preset[2];state.dark=preset[3];}apply();save();});
  $('pieceTheme').addEventListener('change',()=>{state.piecePreset=$('pieceTheme').value;const preset=pieces.find(b=>b[0]===state.piecePreset);if(preset){state.first=isOthello?preset[3]:preset[2];state.second=isOthello?preset[2]:preset[3];}apply();save();});
  for(const [id,key]of [['lightSquare','light'],['darkSquare','dark'],['firstPiece','first'],['secondPiece','second']])$(id).addEventListener('input',()=>{if(!valid($(id).value))return;state[key]=$(id).value;if(key==='light'||key==='dark'){state.preset='custom';$('boardTheme').value='custom';$('boardTheme').dispatchEvent(new Event('change'));}else{state.piecePreset='custom';$('pieceTheme').value='custom';}apply();save();});
  for(const [id,key]of [['lastmove','lastmove'],['flipBoard','flipped']])$(id).addEventListener('change',()=>{state[key]=$(id).checked;apply();save();});
  $('reset-colors').onclick=()=>{state={preset:'forest',light:boards[0][2],dark:boards[0][3],first:isOthello?'#262321':'#ba4936',second:isOthello?'#fbfaf5':'#283337',piecePreset:'custom',lastmove:true,flipped:false};$('boardTheme').value='forest';$('pieceTheme').value='custom';$('boardTheme').dispatchEvent(new Event('change'));apply();save();};
  $('boardTheme').dispatchEvent(new Event('change'));apply();
 }
 return {boards,pieces,ink,attach};
})();
if(typeof module!=='undefined')module.exports=MitchellComfort;
