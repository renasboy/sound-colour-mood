const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')
const controls={pianoSound:{value:'full'},pianoHelp:{},warmth:{value:75}}
const document={getElementById:id=>controls[id]}
new Function('assert','document',['score','piano','synth','audio'].map(read).join('\n')+`
let count=0
ctx={createBuffer(c,n,r){
 count++
 return {duration:n/r,copyToChannel(data){this.data=data}}
}}
loadPiano()
assert.equal(count,15)
for(const {buffer} of pianoBank){
 const a=buffer.data
 assert(a.every(x=>Number.isFinite(x)&&Math.abs(x)<1.7))
 assert(a.findIndex(x=>Math.abs(x)>.05)<100)
 const body=Math.sqrt(a.slice(0,3200).reduce((sum,x)=>sum+x*x,0)/3200)
 assert(body>.33&&body<.5)
 assert.equal(a.at(-1),0)
}
for(const mode of ['full','chords','synth']){
 $('pianoSound').value=mode
 for(style=0;style<11;style++)for(const part of ['keys','fill','bass']){
   for(let n=43;n<=91;n++){
     const take=recordedPiano(part,n,style)
     const keys=part==='keys'&&[2,6,7].includes(style)&&mode!=='synth'
     const melody=part==='fill'&&style===2&&mode==='full'
     assert.equal(!!take,keys||melody)
     if(!take)continue
     const root=pianoBank.find(x=>x.buffer===take.buffer)
     assert(Math.abs(root.hz*take.speed-440*2**((n-69)/12))<1e-6)
   }
 }
}
assert.equal(count,15)
style=2
const note=part=>prepareNote({part,n:67,length:2,gain:.21,delay:.007},.125)
const old=note('keys'),lead=note('fill')
$('pianoSound').value='chords'
assert.equal(note('fill').buffer,lead.buffer)
const chord=note('keys')
assert.notEqual(chord.buffer,old.buffer)
for(const k of ['length','gain','tail','amount','touch','delay'])assert.equal(chord[k],old[k])
$('pianoSound').value='full'
assert.equal(note('fill').buffer,chord.buffer)
ctx.createBuffer=()=>{throw Error('unavailable')}
loadPiano()
assert.equal(note('keys').buffer,old.buffer)
assert($('pianoSound').disabled)
`)(assert,document)
