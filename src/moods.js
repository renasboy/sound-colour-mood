// Each mood selects compatible sounds and scenes. Volume is always listener-controlled.
const moods=[
 {name:'Calm',styles:[5,4,0],scenes:[2,6,9],loops:[3,1,2],speed:.84,heat:87},
 {name:'Playful',styles:[2,7,3],scenes:[5,10,9],loops:[7,0,4],speed:1,heat:73},
 {name:'Focused',styles:[1,0,2],scenes:[8,3,7],loops:[3,0,1],speed:.92,heat:77},
 {name:'Dreamy',styles:[4,5,6],scenes:[7,8,6],loops:[5,6,3],speed:.88,heat:88},
 {name:'Joyful',styles:[8,0,7],scenes:[4,9,5],loops:[7,1,0],speed:1,heat:67},
 {name:'Energised',styles:[9,10,8,3],scenes:[1,4,3],loops:[7,2,4],speed:1,heat:59}
]
const songOrder=styles.flatMap((_,i)=>styleSongs(i))
const nextSongId=()=>songOrder[(songOrder.indexOf(songId)+1)%songOrder.length]
const pick=list=>list[Math.floor(Math.random()*list.length)]
const moodSelect=$('mood')
moodSelect.innerHTML='<option value="-1">Custom</option>'+moods.map((m,i)=>'<option value="'+i+'">'+m.name+'</option>').join('')
function applyMix(m,avoid){
 finishBeat()
 songId=songs[m.songId]?.style===m.style?m.songId:''
 playerId=m.playerId??'classic'
 $('scene').selectedIndex=m.scene
 $('rhythm').selectedIndex=m.rhythm
 $('listen').selectedIndex=m.listen
 $('melody').value=String(m.melody)
 $('arrangement').value=m.arrangement
 $('warmth').value=m.heat
 $('key').value=String(m.key)
 jamTempo=m.bpm
 $('tempo').value=songs[songId]?.bpm??m.bpm
 $('tempo').oninput()
 $('day').checked=m.day&&!reduce
 moodSelect.value=String(m.mood)
 select(m.style,m.loop,avoid)
}
function defaultMix(id,st,scene){
 const m=moods[id]
 return {songId:songId?styleSongs(st)[0]:'',playerId:nextPlayer(playerId),mood:id,style:st,scene,key:m?pick([-5,-3,0,2]):-5,
   loop:charts[st]?-3:m?pick(m.loops):7,bpm:Math.round(styles[st].bpm*(m?.speed??1)),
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
 if(songId){
   const nextId=nextSongId()
   const st=songs[nextId].style
   const mood=Number(moodSelect.value)
   const mix=defaultMix(moods[mood]?.styles.includes(st)?mood:-1,st,$('scene').selectedIndex)
   applyMix({...mix,songId:nextId})
   $('panel').close()
   if(!playing&&!$('play').disabled)$('play').click()
   return
 }
 const id=Number(moodSelect.value)
 const m=defaultMix(id,style,$('scene').selectedIndex)
 const choices=moods[id]?.loops||loops.map((_,i)=>i)
 if(!charts[style])m.loop=pick(choices.filter(n=>n!==heardLoop))
 m.key=Number($('key').value)
 applyMix(m,heardTune)
 $('panel').close()
 if(!playing&&!$('play').disabled)$('play').click()
}
// Keep a session-only deck. Prefer a different style, but play both Jazz
// titles before refilling. Manual selection can consume the last candidate.
let unplayed=[]
function nextSurprise(){
 if(!unplayed.some(id=>id!==songId))unplayed=songOrder.slice()
 const choices=unplayed.filter(id=>id!==songId)
 const different=choices.filter(id=>songs[id].style!==style)
 const id=pick(different.length?different:choices)
 unplayed.splice(unplayed.indexOf(id),1)
 return id
}
$('surprise').onclick=()=>{
 const id=nextSurprise(),st=songs[id].style
 const compatible=moods.map((_,i)=>i).filter(i=>moods[i].styles.includes(st))
 const other=compatible.filter(i=>i!==Number(moodSelect.value))
 const mood=pick(other.length?other:compatible)
 const scene=pick(moods[mood].scenes.filter(i=>i!==sceneIndex()))
 applyMix({...defaultMix(mood,st,scene),songId:id})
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
 return m&&(m.songId===undefined||m.songId===''||(typeof m.songId==='string'&&Object.hasOwn(songs,m.songId)&&songs[m.songId].style===m.style))&&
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
   if(m.songId)load.textContent=$('scene').options[m.scene].text+' · '+$('style').options[m.style].text+' · '+songs[m.songId].name
   else load.textContent+=' · '+players[m.playerId??'classic'].name
   load.onclick=()=>{applyMix(m);$('panel').close()}
   remove.textContent='×'
   remove.setAttribute('aria-label','Remove '+load.textContent)
   remove.onclick=()=>{saved.splice(i,1);persist('Removed from favourites.')}
   item.append(load,remove)
   $('saved').append(item)
 })
}
$('save').onclick=()=>{
 const mix={style,songId,scene:sceneIndex(),key:Number($('key').value),bpm:songId?jamTempo:Number($('tempo').value),
   rhythm:$('rhythm').selectedIndex,heat:Number($('warmth').value),listen:$('listen').selectedIndex,
   arrangement:$('arrangement').value,mood:Number(moodSelect.value),day:$('day').checked,
   melody:songId?tune:heardTune,loop:songId?currentLoop:heardLoop,playerId}
 if(saved.some(m=>Object.keys(mix).every(k=>(k==='playerId'?m[k]??'classic':k==='songId'?m[k]??'':m[k])===mix[k]))){
   $('saveStatus').textContent='Already saved.'
   return
 }
 saved.unshift(mix)
 persist('Saved on this device.')
}
renderSaved()
