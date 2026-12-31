const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')
const controls={}
const document={getElementById:id=>controls[id]||{}}
new Function('assert','document',['score','kit','synth','audio'].map(read).join('\n')+`
let allocations=0
ctx={createBuffer(c,n,r){
 allocations++
 return {duration:n/r,copyToChannel(data){this.data=data}}
}}
const start=performance.now()
loadKit()
console.log('Kit preparation (ms)',performance.now()-start)
assert.equal(allocations,14)
for(const pool of Object.values(acousticKit)){
 const [a,b]=pool.buffers
 assert.notDeepEqual(a.data,b.data)
 for(const {data} of pool.buffers){
   assert(data.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
   assert(data.some(x=>Math.abs(x)>.2))
   assert.equal(data.at(-1),0)
 }
}
for(style=0;style<11;style++){
 assert(recordedHit('kick','normal',style,0))
}
assert(acousticKit.ride.buffers.includes(recordedHit('hat','normal',2,0)))
assert(acousticKit.stick.buffers.includes(recordedHit('snare','normal',5,4)))
assert(acousticKit.ghost.buffers.includes(recordedHit('snare','ghost',5,4)))
assert.equal(allocations,14)
style=2
bar=7
slot=4
next=13
const hit=()=>prepareNote({part:'kick',n:0,length:.9,gain:.4},.125).buffer
const first=hit(),ready=acousticKit
acousticKit=null
const original=hit()
acousticKit=ready
assert.notEqual(first,hit())
assert.equal(first,hit())
acousticKit=null
assert.equal(original,hit())
assert.equal(allocations,15)
assert.deepEqual([bar,slot,next],[7,4,13])
ctx.createBuffer=()=>{throw Error('unavailable')}
loadKit()
assert.equal(acousticKit,null)
assert.equal(hit(),original)
`)(assert,document)
