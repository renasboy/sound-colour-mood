// Screen wake lock is optional. Playback never waits for a permission decision.
let screenLock=null,requesting=false,pageActive=true
const awake=$('awake')
const wakeAPI=globalThis.navigator?.wakeLock
$('wakeOptions').hidden=!wakeAPI
function wantsScreen(){
 return pageActive&&awake.checked&&playing&&ctx?.state==='running'&&document.visibilityState==='visible'
}
async function syncScreen(){
 if(!wakeAPI)return
 if(!wantsScreen()){
   const held=screenLock
   screenLock=null
   $('wakeStatus').textContent=''
   if(held)await held.release().catch(()=>{})
   return
 }
 if(screenLock||requesting)return
 requesting=true
 try{
   const lock=await wakeAPI.request('screen')
   // The listener may have paused or switched tabs during the request.
   if(!wantsScreen()){
     lock.release().catch(()=>{})
     return
   }
   if(lock.released)throw new Error('Already released')
   screenLock=lock
   $('wakeStatus').textContent='Screen awake during playback.'
   lock.addEventListener('release',()=>{
     if(screenLock!==lock)return
     screenLock=null
     $('wakeStatus').textContent=wantsScreen()?'Device sleep settings are active.':''
   },{once:true})
 }catch{
   if(wantsScreen())$('wakeStatus').textContent='Device sleep settings are active.'
 }finally{
   requesting=false
 }
}
awake.onchange=syncScreen
document.addEventListener('visibilitychange',syncScreen)
globalThis.addEventListener?.('pagehide',()=>{pageActive=false;syncScreen()})
globalThis.addEventListener?.('pageshow',()=>{pageActive=true;syncScreen()})
