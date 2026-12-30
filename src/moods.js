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
function applyMix(m){
 $('scene').selectedIndex=m.scene
 $('rhythm').selectedIndex=m.rhythm
 $('listen').selectedIndex=m.listen
 $('melody').value=String(m.melody)
 $('arrangement').value=m.arrangement
 $('warmth').value=m.heat
 $('key').value=String(m.key)
 $('tempo').value=m.bpm
 $('tempo').oninput()
 $('day').checked=m.day
 moodSelect.value=String(m.mood)
 select(m.style,m.loop)
}
function newExperience(id){
 const m=moods[id]
 const st=pick(m.styles.filter(i=>i!==style))
 applyMix({mood:id,style:st,scene:pick(m.scenes.filter(i=>i!==sceneIndex())),
   key:pick([-5,-3,0,2]),loop:charts[st]?-3:pick(m.loops),bpm:Math.round(styles[st].bpm*m.speed),
   heat:m.heat,rhythm:id===0?0:pick([0,1,2]),listen:0,melody:-1,
   arrangement:[0,2,3].includes(id)?'vary':'jam',day:!reduce})
}
moodSelect.onchange=()=>{
 if(Number(moodSelect.value)>=0)newExperience(Number(moodSelect.value))
}
$('surprise').onclick=()=>{
 const ids=moods.map((_,i)=>i).filter(i=>i!==Number(moodSelect.value))
 newExperience(pick(ids))
 if(!playing&&!$('play').disabled)$('play').click()
}
$('panel').addEventListener('change',e=>{
 if(e.target!==moodSelect&&e.target.id!=='volume')moodSelect.value='-1'
})
// Save the sounding progression and lead, even when automatic rotation is on.
const storageKey='scm.favourites.v1'
let saved=[]
function validMix(m){
 const range=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
 return m&&range(m.style,0,styles.length-1)&&range(m.scene,1,10)&&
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
   load.onclick=()=>{applyMix(m);$('panel').close()}
   remove.textContent='×'
   remove.setAttribute('aria-label','Remove '+load.textContent)
   remove.onclick=()=>{saved.splice(i,1);persist('Removed from favourites.')}
   item.append(load,remove)
   $('saved').append(item)
 })
}
$('save').onclick=()=>{
 const mix={style,scene:sceneIndex(),key:Number($('key').value),bpm:Number($('tempo').value),
   rhythm:$('rhythm').selectedIndex,heat:Number($('warmth').value),listen:$('listen').selectedIndex,
   arrangement:$('arrangement').value,mood:Number(moodSelect.value),day:$('day').checked,
   melody:heardTune,loop:heardLoop}
 if(saved.some(m=>JSON.stringify(m)===JSON.stringify(mix))){
   $('saveStatus').textContent='Already saved.'
   return
 }
 saved.unshift(mix)
 persist('Saved on this device.')
}
renderSaved()
