const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')
const controls={guitarSound:{value:'full'},guitarHelp:{},warmth:{value:75}}
const document={getElementById:id=>controls[id]}
new Function('assert','document',['score','guitar','synth','audio'].map(read).join('\n')+`
let count=0
ctx={createBuffer(c,n,r){
 count++
 return {duration:n/r,copyToChannel(data){this.data=data}}
}}
loadGuitar()
assert.equal(count,13)
for(const {buffer} of guitarBank){
 const a=buffer.data
 assert(a.every(x=>Number.isFinite(x)&&Math.abs(x)<1.7))
 const onset=a.findIndex(x=>Math.abs(x)>.05)
 assert(onset>=0&&onset<160)
 const body=Math.sqrt(a.slice(0,3200).reduce((sum,x)=>sum+x*x,0)/3200)
 assert(body>.3&&body<.5)
 assert.equal(a.at(-1),0)
}
for(const mode of ['full','chords','synth']){
 $('guitarSound').value=mode
 for(style=0;style<11;style++)for(const part of ['keys','fill','bass']){
   for(let n=40;n<=87;n++){
     const take=recordedGuitar(part,n,style)
     const active=part==='keys'&&mode!=='synth'||part==='fill'&&mode==='full'
     assert.equal(!!take,style===5&&active)
     if(!take)continue
     const root=guitarBank.find(x=>x.buffer===take.buffer)
     assert(Math.abs(root.hz*take.speed-440*2**((n-69)/12))<1e-6)
   }
 }
}
assert.equal(count,13)
style=5
const note=part=>prepareNote({part,n:67,length:2,gain:.21,delay:.007},.125)
const old=note('keys'),lead=note('fill')
$('guitarSound').value='chords'
assert.equal(note('fill').buffer,lead.buffer)
const chord=note('keys')
assert.notEqual(chord.buffer,old.buffer)
for(const k of ['length','gain','tail','amount','touch','delay'])assert.equal(chord[k],old[k])
$('guitarSound').value='full'
assert.equal(note('fill').buffer,chord.buffer)
ctx.createBuffer=()=>{throw Error('unavailable')}
loadGuitar()
assert.equal(note('keys').buffer,old.buffer)
assert($('guitarSound').disabled)
`)(assert,document)
