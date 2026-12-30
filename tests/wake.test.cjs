const assert=require('node:assert/strict')
const code=require('fs').readFileSync('index.html','utf8')
const source=code.slice(code.indexOf('// Screen wake lock'),code.indexOf("$('play').onclick=async"))
const controls={awake:{checked:true},wakeOptions:{},wakeStatus:{}}
const listeners={}
const document={visibilityState:'visible',addEventListener:(k,f)=>listeners[k]=f}
let pending,requests=0
const api={request(type){assert.equal(type,'screen');requests++;return new Promise(resolve=>pending=resolve)}}
function lock(){return {released:false,addEventListener(k,f){this.onrelease=f},async release(){this.released=true;this.onrelease?.()}}}
const state=new Function('globalThis','document','$','ctx', 'let playing=false;'+source+';return {syncScreen,play(p){playing=p;return syncScreen()}}')
async function test(){
 const ctx={state:'running'}
 await state({},document,k=>controls[k],ctx).play(true)
 assert(controls.wakeOptions.hidden)
 const s=state({navigator:{wakeLock:api},addEventListener:document.addEventListener},document,k=>controls[k],ctx)
 let p=s.play(true),held=lock()
 await s.syncScreen();assert.equal(requests,1)
 pending(held);await p
 await s.play(false);assert(held.released)
 p=s.play(true);held=lock();await s.play(false);pending(held);await p;assert(held.released)
 p=s.play(true);held=lock();pending(held);await p
 document.visibilityState='hidden';await listeners.visibilitychange();assert(held.released)
 document.visibilityState='visible';p=listeners.visibilitychange();held=lock();pending(held);await p
 await held.release();assert(controls.wakeStatus.textContent.includes('sleep'))
 api.request=async()=>{throw Error('denied')};await s.syncScreen()
 api.request=async()=>held=lock();await s.syncScreen();assert(!held.released)
 controls.awake.checked=false;await controls.awake.onchange();assert(held.released)
 controls.awake.checked=true;await s.syncScreen();listeners.pagehide();assert(held.released)
 listeners.pageshow();await Promise.resolve();assert(!held.released)
 ctx.state='interrupted';await s.syncScreen();assert(held.released)
 console.log('wake lifecycle passed')
}
test()
