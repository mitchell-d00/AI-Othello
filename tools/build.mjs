import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
const engine=await read('src/engine.js');
const worker=engine+'\nself.onmessage=e=>{try{const {board,current,line,strength}=e.data;self.postMessage({move:OthelloEngine.chooseMove(board,current,line,strength)});}catch(error){self.postMessage({error:error.message});}};';
const workerLiteral='const OTHELLO_WORKER_SOURCE = '+JSON.stringify(worker).replaceAll('<','\\u003c')+';';
let html=await read('src/index.template.html');
for(const [tag,value] of [['STYLE',await read('src/style.css')],['ENGINE',engine],['WORKER',workerLiteral],['COMFORT',await read('src/comfort.js')],['APP',await read('src/app.js')]])html=html.replace('/* '+tag+' */',()=>value);
if(process.argv.includes('--check')){
 if(html!==await read('index.html'))throw Error('index.html is stale; run node tools/build.mjs');
 console.log('PASS: single HTML matches source build');
}else{await writeFile(new URL('index.html',root),html);console.log('Built offline index.html ('+Buffer.byteLength(html)+' bytes)');}
