const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')
const controls={bassSound:{value:'sampled'},bassHelp:{},warmth:{}}
const document={getElementById:id=>controls[id]}
new Function('assert','document',['score','upright','synth','audio'].map(read).join('\n')+`
let count=0
ctx={createBuffer(c,n,r){
 count++
 return {duration:n/r,copyToChannel(data){this.data=data}}
}}
loadUpright()
assert.equal(count,8)
for(const {hz,buffer} of uprightBank){
 const a=buffer.data
 assert(a.every(x=>Number.isFinite(x)&&Math.abs(x)<1.6))
 assert(a.findIndex(x=>Math.abs(x)>.05)<120)
 assert.equal(a.at(-1),0)
 // Check tuning against the strongest nearby frequency in the note body.
 let best=0,cents
 for(let c=-20;c<=20;c++){
   const step=2*Math.PI*hz*2**(c/1200)/12000
   let x=0,y=0
   for(let i=480;i<5400;i++){
     const v=a[i]*(1-Math.cos(2*Math.PI*(i-480)/4920))
     x+=v*Math.cos(i*step);y+=v*Math.sin(i*step)
   }
   if(x*x+y*y>best){best=x*x+y*y;cents=c}
 }
 assert(Math.abs(cents)<=6,hz+' Hz off by '+cents)
}
for(style=0;style<11;style++)for(let n=30;n<=64;n++){
 const take=uprightNote(n,style)
 assert.equal(!!take,[2,5,7].includes(style))
 if(!take)continue
 const root=uprightBank.find(x=>x.buffer===take.buffer)
 assert(Math.abs(root.hz*take.speed-440*2**((n-69)/12))<1e-6)
}
style=2
const bass=()=>prepareNote({part:'bass',n:31,length:3.8,gain:.51},.125)
const first=bass()
assert(first.speed>0)
assert.equal(count,8)
$('bassSound').value='synth'
const classic=bass()
assert(!classic.speed)
assert.notEqual(first.buffer,classic.buffer)
$('bassSound').value='sampled'
assert.equal(bass().buffer,first.buffer)
ctx.createBuffer=()=>{throw Error('unavailable')}
loadUpright()
assert.equal(bass().buffer,classic.buffer)
assert($('bassSound').disabled)
`)(assert,document)
