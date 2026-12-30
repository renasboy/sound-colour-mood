const assert=require('node:assert/strict')
const score=require('fs').readFileSync('src/score.js','utf8')
new Function('assert',score+`
const empty=Array.from({length:16},()=>[])
for(const id of Object.keys(players)){
 const next=nextPlayer(id)
 assert.notEqual(next,id)
 assert.notEqual(next,'classic')
 assert(players[next])
}
const phrase=[{bar:6,n:60},{bar:6,n:64}]
assert.equal(replyFor(7,[]),null)
assert.equal(replyFor(7,[phrase[0]]),null)
assert.equal(replyFor(39,phrase),null)
const turns=[]
for(let b=0;b<96;b++){
 if(replyFor(b,phrase.map(e=>({...e,bar:b-1})))){
   turns.push(b)
   assert(!spotlight(b))
 }
}
assert.deepEqual(turns,[7,39,67])
for(let st=0;st<11;st++)for(let key=-5;key<=6;key++){
 for(const loop of [...Array(8).keys(),...(charts[st]?[-3]:[])]){
  for(const history of [phrase,phrase.slice().reverse()]){
   const answer=replyFor(7,history)
   const notes=Array.from({length:16},(_,i)=>pattern(st,7,i,key,loop,empty,true,false,true,7,5,7,players.crisp,answer))
   const keys=notes.flat().filter(e=>e.part==='keys')
   assert.equal(keys.length,2)
   assert.equal(keys[1].n>keys[0].n,answer.rising)
   assert(!notes.flat().some(e=>e.part==='fill'))
   for(const i of [10,12])assert(notes[i].some(e=>e.part==='bass'))
   assert(notes[14].some(e=>e.part==='snare'))
   for(const e of notes.flat()){
     assert(e.length>0&&Number.isFinite(e.gain+e.n))
     if(st>=9&&e.part==='bass')assert(e.n>=26&&e.n<=37)
   }
  }
 }
}
`)(assert)
