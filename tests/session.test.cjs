const assert=require('node:assert/strict')
const script=require('fs').readFileSync('index.html','utf8').split('<script>')[1].split('// Screen wake lock')[0]
const values={warmth:75,key:-5,melody:-1,arrangement:'jam'}
const doc={getElementById:id=>({value:values[id],selectedIndex:id==='rhythm'?2:0})}
const math=Object.create(Math)
let seed=17
math.random=()=> (seed=seed*16807%2147483647)/2147483647
new Function('assert','document','values','Math',script+`
ctx={currentTime:0,createBuffer:(c,n,r)=>({duration:n/r,copyToChannel(){}})}
loadKit();loadPiano();loadUpright();loadGuitar();loadBand()
let count=0
playNote=(note,time,unit)=>{assert(Number.isFinite(note.n+note.gain+time+unit)&&note.buffer);count++}
for(style=0;style<11;style++){
 values.loop=charts[style]?-3:7
 values.tempo=styles[style].bpm
 pool=rankTunes(style,values.tempo,2,values.loop)
 const variants=new Set()
 const sources=new Set()
 for(let run=0;run<5;run++){
   bar=slot=0;chooseTune(-1,0,true);choose(values.loop);next=.065
   visuals.length=0
   let calls=0,returns=0
   const directions=[]
   for(let b=0;b<96;b++){
     schedule(next+15.99*15/values.tempo)
     assert.equal(bar,b+1)
     if(passage){
       assert(!trade&&!bandReply&&!spotlight(b))
       assert.notEqual(passage.line,tune)
       assert(b>=passage.start&&b<passage.start+4)
       directions.push(passage.quiet)
       if(passage.quiet&&b-passage.start<2){
         const start=visuals.findIndex(v=>v.cue?.position===b)
         assert(!visuals.slice(start).some(v=>v.events.some(e=>e.part==='keys')))
       }
     }
     if(trade){
       assert(!spotlight(b)&&b>=4&&b<80)
       if(!trade.answer)calls++
       if(trade.motif.source==='recall'){
         returns++
         assert(b-trade.motif.clock>=24)
         assert(trade.line.every(e=>e.part===(trade.answer?'fill':'keys')))
         const start=visuals.findIndex(v=>v.cue?.position===trade.motif.clock)
         const end=visuals.findIndex(v=>v.cue?.position===trade.motif.clock+1)
         const original=visuals.slice(start,end).filter(v=>v.events.some(e=>e.part==='fill'))
         assert.deepEqual(original.map(v=>v.slot),trade.motif.rhythm.map(x=>x[0]))
         assert.deepEqual(trade.motif.rhythm.map(x=>x[0]),trade.line.flatMap((_,i)=>[i]))
       }else if(trade.motif.source)sources.add(trade.motif.source)
       if(b===4)variants.add(JSON.stringify(trade.line))
     }
   }
   assert.equal(directions.length,8)
   assert.equal(directions.filter(Boolean).length,4)
   assert.equal(returns,2)
   assert(calls>=4&&calls<=7)
 }
 assert.deepEqual(sources,new Set(["bass","drums"]))
 assert(variants.size>1,"Repeated first exchange for style "+style)
}
// Run through a real cycle boundary without restarting the scheduler.
style=10
bar=slot=0;next=.065;chooseTune(-1,0,true);choose(values.loop)
const advance=()=>schedule(next+15.99*15/values.tempo)
for(let b=0;b<96;b++)advance()
assert(keptPhrase)
advance()
assert(!keptPhrase&&!passage&&!trade)
values.melody=pool[0]
for(let b=0;b<96;b++){
 advance()
 assert.equal(tune,values.melody)
 assert(!trade&&!passage&&!keptPhrase)
}
assert(count>0)
`)(assert,doc,values,math)
