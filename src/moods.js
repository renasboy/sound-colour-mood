// Each mood selects compatible sounds and scenes. Volume is always listener-controlled.
const moods=[
 {name:'Calm',styles:[5,4,0],scenes:[2,6,9],loops:[3,1,2],speed:.84,heat:87},
 {name:'Playful',styles:[2,7,3],scenes:[5,10,9],loops:[7,0,4],speed:1,heat:73},
 {name:'Focused',styles:[1,0,2],scenes:[8,3,7],loops:[3,0,1],speed:.92,heat:77},
 {name:'Dreamy',styles:[4,5,6],scenes:[7,8,6],loops:[5,6,3],speed:.88,heat:88},
 {name:'Joyful',styles:[8,0,7],scenes:[4,9,5],loops:[7,1,0],speed:1,heat:67},
 {name:'Energised',styles:[9,10,8,3],scenes:[1,4,3],loops:[7,2,4],speed:1,heat:59}
]
const pick=list=>list[Math.floor(Math.random()*list.length)]
const moodSelect=$('mood')
moodSelect.innerHTML='<option value="-1">Custom</option>'+moods.map((m,i)=>'<option value="'+i+'">'+m.name+'</option>').join('')
function resolveJazz(choice){
 return choice==='auto'?pick(Object.keys(jazzSets).filter(id=>id!==jazzId)):choice
}
function applyMix(m,avoid){
 finishBeat()
 jazzId=m.style===2?m.jazzId??'original':'original'
 if(m.style===2)$('jazz').value=m.jazzAuto?'auto':jazzId
 playerId=m.playerId??'classic'
 $('scene').selectedIndex=m.scene
 $('rhythm').selectedIndex=m.rhythm
 $('listen').selectedIndex=m.listen
 $('melody').value=String(m.melody)
 $('arrangement').value=m.arrangement
 $('warmth').value=m.heat
 $('key').value=String(m.key)
 $('tempo').value=m.bpm
 $('tempo').oninput()
 $('day').checked=m.day&&!reduce
 moodSelect.value=String(m.mood)
 select(m.style,m.loop,avoid)
}
function defaultMix(id,st,scene){
 const m=moods[id]
 const choice=st===2?$('jazz').value||'original':'original'
 const idJazz=resolveJazz(choice)
 const base=Math.round(styles[st].bpm*(m?.speed??1))
 return {jazzId:idJazz,jazzAuto:choice==='auto',playerId:nextPlayer(playerId),mood:id,style:st,scene,key:m?pick([-5,-3,0,2]):-5,
   loop:charts[st]?-3:m?pick(m.loops):7,bpm:st===2?jazzTempo(idJazz,base):base,
   heat:m?.heat??75,rhythm:2,listen:0,melody:-1,
   arrangement:[0,2,3].includes(id)?'vary':'jam',day:!reduce}
}
function newExperience(id){
 const m=moods[id]
 const st=pick(m.styles.filter(i=>i!==style))
 applyMix(defaultMix(id,st,pick(m.scenes.filter(i=>i!==sceneIndex()))))
}
moodSelect.onchange=()=>{
 const id=Number(moodSelect.value)
 if(id>=0)newExperience(id)
 else applyMix(defaultMix(-1,style,$('scene').selectedIndex))
}
$('again').onclick=()=>{
 const id=Number(moodSelect.value)
 const m=defaultMix(id,style,$('scene').selectedIndex)
 const choices=moods[id]?.loops||loops.map((_,i)=>i)
 if(!charts[style])m.loop=pick(choices.filter(n=>n!==heardLoop))
 m.key=Number($('key').value)
 applyMix(m,heardTune)
 $('panel').close()
 if(!playing&&!$('play').disabled)$('play').click()
}
$('surprise').onclick=()=>{
 const ids=moods.map((_,i)=>i).filter(i=>i!==Number(moodSelect.value))
 newExperience(pick(ids))
 if(!playing&&!$('play').disabled)$('play').click()
}
const preferenceKey='scm.preferences.v1'
function remember(){
 try{
   localStorage.setItem(preferenceKey,JSON.stringify({volume:Number($('volume').value),awake:awake.checked}))
   $('prefStatus').textContent=''
 }catch{$('prefStatus').textContent='Preferences last only in this tab.'}
}
try{
 const prefs=JSON.parse(localStorage.getItem(preferenceKey))
 if(Number.isInteger(prefs?.volume)&&prefs.volume>=0&&prefs.volume<=100)$('volume').value=prefs.volume
 if(typeof prefs?.awake==='boolean')awake.checked=prefs.awake
}catch{}
$('volume').addEventListener('change',remember)
awake.addEventListener('change',remember)
$('resetPrefs').onclick=()=>{
 $('volume').value=30
 $('volume').oninput()
 awake.checked=true
 syncScreen()
 try{
   localStorage.removeItem(preferenceKey)
   $('prefStatus').textContent='Volume 30% · Screen wake on. Favourites unchanged.'
 }catch{$('prefStatus').textContent='Reset for this tab.'}
}
// Save the sounding progression and lead, even when automatic rotation is on.
const storageKey='scm.favourites.v1'
let saved=[]
function validMix(m){
 const range=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
 return m&&(m.jazzId===undefined||(typeof m.jazzId==='string'&&Object.hasOwn(jazzSets,m.jazzId)))&&
   (m.playerId===undefined||(typeof m.playerId==='string'&&Object.hasOwn(players,m.playerId)))&&range(m.style,0,styles.length-1)&&range(m.scene,1,10)&&
   (range(m.loop,0,loops.length-1)||(m.loop===-3&&charts[m.style]))&&
   range(m.key,-5,6)&&range(m.bpm,60,190)&&range(m.heat,0,100)&&
   range(m.melody,0,melodyNames.length-1)&&range(m.rhythm,0,2)&&range(m.listen,0,2)&&
   ['classic','vary','jam'].includes(m.arrangement)&&range(m.mood,-1,moods.length-1)&&typeof m.day==='boolean'
}
try{
 const data=JSON.parse(localStorage.getItem(storageKey)||'[]')
 if(Array.isArray(data))saved=data.filter(validMix)
}catch{}
function persist(message){
 try{localStorage.setItem(storageKey,JSON.stringify(saved))}
 catch{message='Storage unavailable. Changes last only in this tab.'}
 $('saveStatus').textContent=message
 renderSaved()
}
function renderSaved(){
 $('saved').replaceChildren()
 $('total').textContent=saved.length
 saved.forEach((m,i)=>{
   const item=document.createElement('div'),load=document.createElement('button'),remove=document.createElement('button')
   item.className='savedItem'
   load.textContent=$('scene').options[m.scene].text+' · '+$('style').options[m.style].text+' · '+melodyNames[m.melody]+' · '+(m.loop===-3?charts[m.style].name:loops[m.loop][0])
   if(m.style===2)load.textContent+=' · '+jazzSets[m.jazzId??'original'].name
   load.textContent+=' · '+players[m.playerId??'classic'].name
   load.onclick=()=>{applyMix(m);$('panel').close()}
   remove.textContent='×'
   remove.setAttribute('aria-label','Remove '+load.textContent)
   remove.onclick=()=>{saved.splice(i,1);persist('Removed from favourites.')}
   item.append(load,remove)
   $('saved').append(item)
 })
}
$('save').onclick=()=>{
 const mix={style,jazzId:style===2?jazzId:'original',scene:sceneIndex(),key:Number($('key').value),bpm:Number($('tempo').value),
   rhythm:$('rhythm').selectedIndex,heat:Number($('warmth').value),listen:$('listen').selectedIndex,
   arrangement:$('arrangement').value,mood:Number(moodSelect.value),day:$('day').checked,
   melody:heardTune,loop:heardLoop,playerId}
 if(saved.some(m=>Object.keys(mix).every(k=>(k==='playerId'?m[k]??'classic':k==='jazzId'?m[k]??'original':m[k])===mix[k]))){
   $('saveStatus').textContent='Already saved.'
   return
 }
 saved.unshift(mix)
 persist('Saved on this device.')
}
renderSaved()
