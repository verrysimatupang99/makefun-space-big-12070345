import { spawn } from 'node:child_process';
const chrome='/root/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome';
const port=9223;
const proc=spawn(chrome,['--headless','--no-sandbox','--disable-gpu',`--remote-debugging-port=${port}`,'--window-size=1280,800','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function target(){for(let i=0;i<40;i++){try{const list=await fetch(`http://127.0.0.1:${port}/json/list`).then(r=>r.json());const page=list.find(x=>x.type==='page');if(page)return page;}catch{}await sleep(150)}throw new Error('no target')}
const page=await target();
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
let id=0;const pending=new Map();const errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))};
function send(method,params={}){return new Promise(res=>{const n=++id;pending.set(n,res);ws.send(JSON.stringify({id:n,method,params}))})}
async function evaljs(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true});return r.result?.result?.value}
async function key(code,keyName,text=''){for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,code,key:keyName,text})}
async function hold(code,keyName,ms){await send('Input.dispatchKeyEvent',{type:'keyDown',code,key:keyName});await sleep(ms);await send('Input.dispatchKeyEvent',{type:'keyUp',code,key:keyName})}
async function click(x,y){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',buttons:1,clickCount:1})}
await send('Runtime.enable');await send('Page.enable');
await send('Page.navigate',{url:'http://127.0.0.1:8777/index.html'});
await sleep(900);
const out={title:await evaljs('window.__azurite?.state.mode'),geom:await evaljs('JSON.stringify({iw:innerWidth,ih:innerHeight,r:document.querySelector("#game").getBoundingClientRect().toJSON()})')};
await key('Enter','Enter');await sleep(250);
await key('KeyR','r');await sleep(180);
const result={overlay:await evaljs('window.__azurite.state.overlay'),azuriteBefore:await evaljs('window.__azurite.state.azurite')};
result.buyHotspots=await evaljs('JSON.stringify(window.__azurite.hotspots.filter(h=>h.id.startsWith("buy:")).map(h=>({id:h.id,x:h.x,y:h.y,w:h.w,h:h.h})))');
const hs=JSON.parse(result.buyHotspots);
if(hs.length){const h=hs[3];const geom=JSON.parse(await evaljs('JSON.stringify(document.querySelector("#game").getBoundingClientRect().toJSON())'));
 const lx=h.x+h.w/2, ly=h.y+h.h/2;
 const x=geom.x+lx*geom.width/1280, y=geom.y+ly*geom.height/800;
 await click(x,y);await sleep(250);
}
result.after=await evaljs('JSON.stringify({azurite:window.__azurite.state.azurite,upgrades:window.__azurite.state.upgrades,log:window.__azurite.state.log[0]?.title,overlay:window.__azurite.state.overlay})');
result.errors=errors;console.log(JSON.stringify(result,null,2));ws.close();proc.kill();
