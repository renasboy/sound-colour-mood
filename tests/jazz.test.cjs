const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('index.html','utf8')
const script=html.split('<script>')[1].split('// Screen wake lock')[0]
const controls={tempo:92,warmth:75,pianoSound:'full',bassSound:'sampled',kit:'sampled',trumpetSound:'sampled',clarinetSound:'sampled'}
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
loadBand()
for(const [id,song] of Object.entries(songs)){
 songId=id
 controls.tempo=song.bpm
 bar=slot=0
 next=.065
 visuals.length=0
 const duration=song.steps*15/song.bpm
 assert.equal(song.bars.length,48)
 for(let b=0;b<48;b++){
   const row=song.bars[b]
   for(const e of row.line)assert(e.at>=0&&e.at+e.length<=song.steps)
   for(let s=0;s<song.steps;s++){
     for(const e of songEvents(id,b,s)){
       assert(Number.isFinite(e.gain+e.n+e.length)&&e.length>0)
       const note=prepareNote(e,15/song.bpm)
       if(e.part==='fill'){
         const bank=row.voice==='piano'?pianoBank:bandBanks.get(row.voice)
         assert(bank.some(t=>t.buffer===note.buffer))
       }
     }
   }
 }
 schedule(.065+48*duration+.001)
 const downbeats=visuals.filter(e=>e.slot===0)
 assert.equal(downbeats.length,49)
 downbeats.forEach((v,i)=>{
   assert(Math.abs(v.time-(.065+i*duration))<1e-8)
   assert.equal(v.cue.position,i%48)
   assert.equal(v.cue.steps,song.steps)
   assert.equal(v.c,i%4)
   assert.equal(v.page,Math.floor(i%48/4))
 })
 assert.equal(visuals.at(-1).cue.position,0)
}
`)(assert,document,controls,mock,node)
