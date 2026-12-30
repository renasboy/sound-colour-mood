const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')
const first=readFileDefault()
function readFileDefault(){
 const page=require('node:fs').readFileSync('src/page.html','utf8')
 return page.match(/id="kit"[^>]*><option value="([^"]+)"/)[1]
}
assert.equal(first,'sampled')
const controls={kit:{value:first},kitHelp:{}}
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
 for(const mode of ['hybrid','sampled','synth']){
   const hit=recordedHit('kick','normal',style,0,mode)
   assert.equal(!!hit,mode==='sampled'||mode==='hybrid'&&style>=2&&style<=7)
 }
}
assert(acousticKit.ride.buffers.includes(recordedHit('hat','normal',2,0,'hybrid')))
assert(acousticKit.stick.buffers.includes(recordedHit('snare','normal',5,4,'hybrid')))
assert(acousticKit.ghost.buffers.includes(recordedHit('snare','ghost',5,4,'hybrid')))
assert.equal(allocations,14)
style=2
bar=7
slot=4
next=13
const hit=()=>prepareNote({part:'kick',n:0,length:.9,gain:.4},.125).buffer
const first=hit()
$('kit').value='synth'
const original=hit()
$('kit').value='sampled'
assert.notEqual(first,hit())
assert.equal(first,hit())
$('kit').value='synth'
assert.equal(original,hit())
assert.equal(allocations,15)
assert.deepEqual([bar,slot,next],[7,4,13])
ctx.createBuffer=()=>{throw Error('unavailable')}
loadKit()
assert.equal($('kit').disabled,true)
assert.equal(hit(),original)
`)(assert,document)
