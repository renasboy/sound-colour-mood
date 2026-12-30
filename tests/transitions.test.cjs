const assert=require('node:assert/strict')
const source=require('fs').readFileSync('src/audio.js','utf8')
const param=()=>({value:1,events:[],cancelAndHoldAtTime(t){this.events.push(['hold',t])},
 setValueAtTime(v,t){this.events.push([v,t])},linearRampToValueAtTime(v,t){this.events.push([v,t])}})
const node=()=>({gain:param(),connect(){}})
new Function('assert','node',source.slice(source.indexOf('let handoff='))+`
let ctx={state:'running',currentTime:10,createGain:node}
let tempo=120,playing=true,bar=8,slot=1,next=10.125,heardCue=null
const $=()=>({value:tempo}),master=node(),toneFilter=node(),visuals=[],effects=[]
let bus=node(),melodic=node(),until
function adjustRoom(){} function placeBand(){} function beginCycle(){}
function schedule(end){if(end)until=end}
const old=bus,chords=melodic
finishBeat()
assert.equal(handoff,10.5)
assert(until>handoff)
tempo=90
restart()
assert.equal(next,10.5)
assert.deepEqual(old.gain.events.at(-1),[0,next])
assert(chords.gain.events.at(-1)[1]>next)
assert.deepEqual(melodic.gain.events.at(-1),[1,chords.gain.events.at(-1)[1]])
ctx.currentTime=10.1
const skipped=bus
finishBeat();restart()
assert.equal(next,10.5)
assert(skipped.gain.events.at(-1)[1]<next)
playing=false
finishBeat();restart()
assert.equal(handoff,0)
assert.equal(bus.gain.events.length,0)
`)(assert,node)
