const assert=require('node:assert/strict')
const score=require('node:fs').readFileSync('src/score.js','utf8')
new Function('assert',score+`
const ids=Object.keys(jazzSets)
assert.equal(ids.length,6)
const fingerprints={keys:new Set(),bass:new Set(),drums:new Set()}
let reference
for(const id of ids){
 const clock=Array.from({length:16},(_,i)=>onset(2,i,id))
 assert(clock.every((v,i)=>v>=i&&v<i+1))
 const lead=[],at={keys:[],bass:[],drums:[]}
 for(let b=0;b<16;b++){
   const alt=b%8>=4
   const drums=drumBar(2,b,alt,id)
   for(let s=0;s<16;s++){
     const notes=pattern(2,b,s,-5,7,drums,true,alt,false,b,1,b,players.classic,null,id)
     for(const e of notes){
       assert(Number.isFinite(e.n+e.length+e.gain)&&e.length>0&&e.gain>0)
       if(e.part==='fill')lead.push([b,s,e.n,e.length])
       if(e.part==='bass')assert(e.n>=26&&e.n<=64)
       if(e.part==='keys')assert(e.n>=36&&e.n<=90)
       if(['hat','kick','snare'].includes(e.part)&&!e.ghostStroke)at.drums.push([b,s,e.part])
     }
     for(const part of ['keys','bass'])if(notes.some(e=>e.part===part))at[part].push([b,s])
   }
 }
 if(id==='original'){
   reference=lead
   assert.equal(at.keys.length,48)
   assert.equal(at.bass.length,56)
 }
 assert.deepEqual(lead,reference)
 for(const part of Object.keys(at))fingerprints[part].add(JSON.stringify(at[part]))
 console.log(id,at.bass.length,at.keys.length)
}
for(const set of Object.values(fingerprints))assert.equal(set.size,6)
for(const id of ids)for(const key of [-5,6])for(let loop=0;loop<loops.length;loop++){
 for(let b=0;b<8;b++){
   const d=drumBar(2,b,b>=4,id)
   for(let s=0;s<16;s++){
     const events=pattern(2,b,s,key,loop,d,true,b>=4,false,b,3,b,players.velvet,null,id)
     for(const e of events)assert(Number.isFinite(e.n+e.length+e.gain))
   }
 }
}
`)(assert)
