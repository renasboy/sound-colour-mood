const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('index.html','utf8')
const script=html.split('<script>')[1].split('// Screen wake lock')[0]
const controls={tempo:92,warmth:75}
const document={getElementById:id=>({value:controls[id]||'sampled'})}
const param={setValueAtTime(){},linearRampToValueAtTime(){}}
const node=()=>({gain:param,frequency:param,playbackRate:{value:1},connect(to){return to},
 start(t){assert(Number.isFinite(t)&&this.buffer);this.at=t},
 stop(t){assert(t>this.at)}})
const mock={currentTime:0,createGain:node,createBiquadFilter:node,createBufferSource:node,
 createBuffer:(c,n,r)=>({duration:n/r,copyToChannel(){}})}
new Function('assert','document','controls','mock','node',script+`
ctx=mock
bus=node()
loadKit()
loadPiano()
loadUpright()
loadGuitar()
loadBand()
const list=styles.flatMap((_,i)=>styleSongs(i))
assert.equal(new Set(list).size,25)
assert(!list.includes('quay'))
styles.forEach((_,i)=>assert(styleSongs(i).length))
assert.throws(()=>writeSong('tram'),/Duplicate song/)
const strum=s=>songEvents('linen',0,s).filter(e=>e.part==='keys').map(e=>e.delay)
assert.deepEqual(strum(0),[0,.008,.016,.024])
assert.deepEqual(strum(3),strum(0).reverse())
const horn=songEvents('brass',0,0).find(e=>e.part==='fill')
assert(horn.length<1.6)
const breaks={awning:'Trading twos',velvet:'After a breath',skate:'Pairs',wire:'Relay',drift:'Sonar'}
for(const [id,section] of Object.entries(breaks)){
 const rows=songs[id].bars
 const start=rows.findIndex(row=>row.section===section)
 assert(start>0&&start%4===0)
 const parts=i=>Array.from({length:16},(_,s)=>songEvents(id,start+i,s)).flat()
 if(id==='wire'){
   assert(parts(0).some(e=>e.part==='bass'))
   assert.deepEqual(new Set(parts(1).map(e=>e.part)),new Set(['kick','snare','hat']))
 }else{
   const leads=[0,1,2,3].flatMap(parts).filter(e=>e.part==='fill')
   assert.equal(new Set(leads.map(e=>e.voice)).size,2)
 }
}
const themes=new Set()
for(const [id,song] of Object.entries(songs)){
 style=song.style
 const bars=song.bars.length
 assert(bars>=32&&bars<=96&&bars%4===0)
 const theme=JSON.stringify(song.bars.slice(0,8).map(x=>x.line))
 assert(!themes.has(theme))
 themes.add(theme)
 songId=id
 controls.tempo=song.bpm
 bar=slot=0
 next=.065
 visuals.length=0
 const duration=song.steps*15/song.bpm
 if(id==='tram'||id==='quay')assert.equal(bars,48)
 for(let b=0;b<bars;b++){
   const row=song.bars[b]
   for(const e of [...row.line,...(row.reply?.line||[])])assert(e.at>=0&&e.at+e.length<=song.steps)
   for(let s=0;s<song.steps;s++){
     for(const e of songEvents(id,b,s)){
       assert(Number.isFinite(e.gain+e.n+e.length)&&e.length>0)
       const note=prepareNote(e,15/song.bpm)
       assert(note.buffer.duration>0)
       if(e.part==='bass'){
         const electric=bandBanks.get('electricBass').some(t=>t.buffer===note.buffer)
         assert.equal(note.attack||0,song.parts&&electric?.007:0)
       }
       if(style>=9&&e.part==='bass')assert(e.n>=26&&e.n<=37)
       if(e.part==='fill'&&e.voice!=='native'){
         const bank=e.voice==='piano'?pianoBank:bandBanks.get(e.voice)
         assert(bank.some(t=>t.buffer===note.buffer),id+" "+e.n)
       }
     }
   }
 }
 if(['platform','porch','window'].includes(id)){
   const voices=new Set()
   let calls=0,replies=0
   for(const row of song.bars){
     if(!row.reply)continue
     voices.add(row.voice);voices.add(row.reply.voice)
     if(row.line.length&&row.reply.line.length){
       if(row.line[0].at<row.reply.line[0].at)calls++
       if(row.line[0].at>row.reply.line[0].at)replies++
     }
   }
   assert.equal(voices.size,2)
   assert(calls>0&&replies>0)
 }
 schedule(.065+bars*duration+.001)
 console.log(song.name,bars,Math.round(duration*bars))
 const downbeats=visuals.filter(e=>e.slot===0)
 assert.equal(downbeats.length,bars+1)
 downbeats.forEach((v,i)=>{
   assert(Math.abs(v.time-(.065+i*duration))<1e-8)
   assert.equal(v.cue.position,i%bars)
   assert.equal(v.cue.steps,song.steps)
   assert.equal(v.c,i%4)
   assert.equal(v.page,Math.floor(i%bars/4))
 })
 assert.equal(visuals.at(-1).cue.position,0)
}
`)(assert,document,controls,mock,node)
