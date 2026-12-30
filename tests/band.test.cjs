const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')
const instruments=['electricPiano','electricGuitar','trumpet','clarinet','electricBass']
const controls={warmth:{value:75}}
for(const name of instruments)controls[name+'Sound']={value:'sampled',options:[{},{}]}
const document={getElementById:id=>controls[id]}
new Function('assert','document',['score',...instruments,'synth','audio'].map(read).join('\n')+`
let count=0
ctx={createBuffer(c,n,r){
 count++
 return {duration:n/r,copyToChannel(data){this.data=data}}
}}
loadBand()
assert.equal(count,52)
assert.equal(bandBanks.size,5)
for(const [name,bank] of bandBanks){
 for(const {hz,buffer} of bank){
   const a=buffer.data
   assert(a.every(x=>Number.isFinite(x)&&Math.abs(x)<1.7))
   const onset=a.findIndex(x=>Math.abs(x)>.05)
   assert(onset>=0&&onset<160)
   assert.equal(a.at(-1),0)
   assert(hz>38&&hz<1300)
 }
}
const roles=[
 ['electricBass','electricGuitar',null],
 ['electricBass','electricPiano','electricPiano'],
 [null,null,null],
 ['electricBass','electricGuitar','electricGuitar'],
 ['electricBass','electricPiano','clarinet'],
 [null,null,null],
 ['electricBass',null,'electricGuitar'],
 [null,null,'trumpet'],
 ['electricBass','electricGuitar','electricGuitar'],
 [null,null,null],[null,null,null]
]
for(style=0;style<11;style++){
 for(const [i,part] of ['bass','keys','fill'].entries()){
   const name=roles[style][i]
   const n=part==='bass'?36:67
   if(!name){assert.equal(bandNote(part,n,style),null);continue}
   for(let pitch=part==='bass'?30:52;pitch<=(part==='bass'?63:90);pitch++){
     if(part==='keys'&&pitch>81)continue
     const take=bandNote(part,pitch,style)
     assert(take,name+' '+pitch)
     const root=bandBanks.get(name).find(x=>x.buffer===take.buffer)
     assert(Math.abs(root.hz*take.speed-440*2**((pitch-69)/12))<1e-6)
   }
   const note=()=>prepareNote({part,n,length:2,gain:.21,delay:.007},.125)
   const first=note()
   const control=$(name+'Sound')
   control.value='synth'
   const old=note()
   assert.notEqual(first.buffer,old.buffer)
   for(const k of ['length','tail','amount','touch','delay'])assert.equal(first[k],old[k])
   control.value='sampled'
   assert.equal(note().buffer,first.buffer)
 }
}
// One unavailable instrument must leave the other banks playable.
const create=ctx.createBuffer
ctx.createBuffer=(c,n,r)=>{if(n===13760)throw Error('unavailable');return create(c,n,r)}
loadBand()
assert.equal(bandBanks.size,4)
assert($('trumpetSound').disabled)
assert(!bandNote('fill',67,7))
assert(bandNote('fill',67,4))
`)(assert,document)
