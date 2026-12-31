const assert=require('node:assert/strict')
const html=require('fs').readFileSync('index.html','utf8')
const script=html.split('<script>')[1].split('</script>')[0]
const controls={}
for(const [,id] of html.matchAll(/id="(\w+)"/g))controls[id]={value:0,selectedIndex:0,addEventListener(){},replaceChildren(){},close(){}}
const document={getElementById:id=>controls[id]}
const memory=new Map()
const localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}
assert.doesNotMatch(html,/id="(kit|\w+Sound)"|Synthesised|Hybrid uses/)
assert.match(html,/id="song"/)
assert.doesNotMatch(html,/Tour · all eight|id="shuffle"|New mix/)
const run=new Function('document','localStorage','assert',script.slice(0,script.indexOf('let jam='))+`
const reduce=false,awake=$('awake'),playing=false,heardLoop=7,heardTune=5
function sceneIndex(){return 5}
function syncScreen(){}
function finishBeat(){}
$('volume').oninput=()=>{}
$('play').disabled=true
$('tempo').oninput=()=>{}
let result,style=2
function select(st,loop,avoid){style=st;result={st,loop,avoid}}
`+script.slice(script.indexOf('// Each mood selects'),script.indexOf('const touches=[]'))+`
assert.equal($('volume').value,18)
assert.equal(awake.checked,false)
for(let i=0;i<6;i++){
 newExperience(i)
 assert.equal($('rhythm').selectedIndex,2)
 assert.equal($('listen').selectedIndex,0)
 assert.equal(Number($('melody').value),-1)
 assert.equal($('arrangement').value,[0,2,3].includes(i)?'vary':'jam')
 assert.equal($('tempo').value,songs[songId]?.bpm??Math.round(styles[result.st].bpm*moods[i].speed))
}
applyMix({...defaultMix(-1,2,5),listen:2,rhythm:1,melody:5,day:false})
assert.equal($('listen').selectedIndex,2)
assert.equal($('rhythm').selectedIndex,1)
const before=playerId
$('again').onclick()
assert.notEqual(playerId,before)
const legacy={...defaultMix(-1,2,5),melody:5}
delete legacy.playerId
delete legacy.songId
assert(validMix(legacy))
assert(!validMix({...legacy,songId:'constructor'}))
assert(!validMix({...legacy,songId:'yard'}))
for(const [id,piece] of Object.entries(songs)){
 const mix={...legacy,style:piece.style,songId:id}
 assert(validMix(mix))
 applyMix(JSON.parse(JSON.stringify(mix)))
 assert.equal(songId,id)
 assert.equal(result.st,piece.style)
 assert.equal(Number($('tempo').value),piece.bpm)
}
applyMix(legacy)
assert.equal(songId,'')
assert(!validMix({...legacy,playerId:'constructor'}))
const remembered={...legacy,playerId:playerId}
applyMix(legacy)
assert.equal(playerId,'classic')
applyMix(JSON.parse(JSON.stringify(remembered)))
assert.equal(playerId,remembered.playerId)
$('again').onclick()
assert.equal(result.st,2)
assert.notEqual(result.loop,7)
assert.equal(result.avoid,5)
assert.equal($('scene').selectedIndex,5)
assert.equal($('volume').value,18)
for(const entry of songOrder){
 applyMix({...defaultMix(-1,entry.st,5),songId:entry.id})
 $('again').onclick()
 assert.equal(style,entry.st)
 assert.notEqual(songId,entry.id)
 assert.equal(Number(moodSelect.value),-1)
 assert.equal($('scene').selectedIndex,5)
 assert.equal($('volume').value,18)
}
assert.equal(songOrder.length,36)
const namesOnScreen=songOrder.map(({st,id})=>(id?songs[id].name:sessionTitles[st]).trim().toLowerCase())
assert.equal(new Set(namesOnScreen).size,songOrder.length)
for(let round=0;round<4;round++){
 const heard=new Set()
 for(let n=0;n<songOrder.length;n++){
   const before=style+"/"+songId
   $('surprise').onclick()
   assert.notEqual(style+"/"+songId,before)
   if(songId)assert.equal(songs[songId].style,result.st)
   assert(!songs[songId]?.archived)
   assert(moods[Number(moodSelect.value)].styles.includes(result.st))
   assert(moods[Number(moodSelect.value)].scenes.includes($('scene').selectedIndex))
   heard.add(style+"/"+songId)
 }
 assert.equal(heard.size,songOrder.length)
}
$('resetPrefs').onclick()
assert.equal($('volume').value,30)
assert.equal(awake.checked,true)
`)
memory.set('scm.preferences.v1',JSON.stringify({volume:18,awake:false}))
run(document,localStorage,assert)
assert(!memory.has('scm.preferences.v1'))
