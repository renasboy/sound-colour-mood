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
   let calls=0
   for(let b=0;b<96;b++){
     schedule(next+15.99*15/values.tempo)
     assert.equal(bar,b+1)
     if(trade){
       assert(!spotlight(b)&&b>=4&&b<80)
       if(!trade.answer)calls++
       if(trade.motif.source)sources.add(trade.motif.source)
       if(b===4)variants.add(JSON.stringify(trade.line))
     }
   }
   assert(calls>=4&&calls<=7)
 }
 assert.deepEqual(sources,new Set(["bass","drums"]))
 assert(variants.size>1,"Repeated first exchange for style "+style)
}
assert(count>0)
`)(assert,doc,values,math)
