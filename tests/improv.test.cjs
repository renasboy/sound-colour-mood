const assert=require('node:assert/strict')
const read=name=>require('node:fs').readFileSync('src/'+name+'.js','utf8')
new Function('assert','document',read('score')+read('audio')+`
const hits=[{at:0,part:"bass",n:36},{at:2,part:"snare",ghostStroke:true},{at:4,part:"kick"},{at:5,part:"snare"},{at:7,part:"bass",n:43},{at:12,part:"snare"}]
assert.deepEqual(rhythmMotif(hits,"bass",65).moves,[0,1])
assert.deepEqual(rhythmMotif(hits,"drums",65).rhythm.map(x=>x[0]),[4,12])
assert.equal(rhythmMotif([],"bass",65),null)
const history=[63,67,65,68].map(n=>({bar:3,n}))
assert.equal(inventMotif(history,9,[1,2],1),null)
assert.equal(inventMotif(history,4,[1],1),null)
let seed=41
const roll=()=> (seed=seed*16807%2147483647)/2147483647
const rhythms=new Set()
for(style=0;style<11;style++){
 const loop=charts[style]?-3:7
 const pool=rankTunes(style,styles[style].bpm,2,loop)
 for(let key=-5;key<=6;key++){
   const motif=inventMotif(history,4,pool,pool[0],roll)
   assert(motif)
   rhythms.add(motif.rhythm.map(x=>x[0]).join())
   for(const answer of [false,true]){
     const trade={motif,answer}
     const b=answer?5:4
     const chart=charts[style]
     const tones=chart?chart.notes[b%chart.notes.length]:answer?[62,66,69]:voicing[0]
     const drums=drumBar(style,b)
     for(let s=0;s<16;s++){
       const parts=pattern(style,b,s,key,loop,drums,true,false,true,b,pool[0],b,players.classic,null,trade)
       const hits=parts.filter(e=>e.part===(answer?'keys':'fill'))
       assert.equal(hits.length,Number(motif.rhythm.some(x=>x[0]===s)))
       if(answer)assert(!parts.some(e=>e.part==='fill'))
       for(const e of hits){
         assert(tones.some(n=>(e.n-key-n)%12===0))
         assert(e.n>=41&&e.n<=79&&e.length>0&&e.length<=16-s)
       }
     }
   }
 }
}
assert(rhythms.size>10)
choose(7)
pool=[1,2,3,4,5]
leadHistory.push(...history)
bar=4;planTrade();assert(trade&&!trade.answer)
bar=5;planTrade();assert(trade.answer)
bar=6;planTrade();assert(!trade)
for(const mode of ['classic','locked','isolated','reprise']){
 bar=4;vary=mode!=='classic';selection=mode==='locked'?1:-1
 listening=mode==='isolated'?1:0;section=mode==='reprise'?5:0
 planTrade();assert(!trade)
}
choose(2)
assert(!idea&&!trade&&!leadHistory.length)
`)(assert,{getElementById:()=>({})})
