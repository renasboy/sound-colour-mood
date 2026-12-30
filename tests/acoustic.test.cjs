const assert=require('node:assert/strict')
const read=name=>require('node:fs').readFileSync('src/'+name+'.js','utf8')
const sample=new Function(read('score')+read('synth')+';return sample')()
const rms=x=>Math.sqrt(x.reduce((sum,v)=>sum+v*v,0)/x.length)
for(const style of [2,5,6,7]){
 for(const part of ['keys','bass']){
  for(const n of part==='keys'?[48,60,72,84]:[30,40,50]){
   const wave=sample(part,n,style)
   assert.equal(wave[0],0)
   assert(wave.every(v=>Number.isFinite(v)&&Math.abs(v)<1.9))
   const body=rms(wave.subarray(480,2400))
   assert(body>.3&&body<.8)
   assert(rms(wave.subarray(9600,12000))<body)
  }
 }
}

// A fixed melody should carry a different colour in every style without
// a large step in level when switching bands.
const voices=new Set()
for(let style=0;style<11;style++){
 const wave=sample('fill',60,style,5)
 assert(wave.every(v=>Number.isFinite(v)&&Math.abs(v)<1.9))
 const level=rms(wave.subarray(480,2400))
 assert(level>.44&&level<.68)
 voices.add(wave.slice(240,260).join(','))
}
assert.equal(voices.size,11)

// Compare the fundamental with reference tones just either side. A
// fractional delay must track the same tuning across short and long strings.
for(const [part,style,notes] of [
 ['bass',2,[28,35,43,50]],['keys',5,[48,55,62,70,80,84]],
 ['fill',5,[56,71,79]],['keys',2,[48,60,72,84]]
]){
 for(const n of notes){
   const data=sample(part,n,style,1,'normal',.48)
   function energy(cents){
     const step=2*Math.PI*440*2**((n-69+cents/100)/12)/24000
     let x=0,y=0
     for(let i=0;i<data.length;i++){
       const v=data[i]*Math.sin(Math.PI*i/data.length)**2
       x+=v*Math.cos(step*i);y+=v*Math.sin(step*i)
     }
     return x*x+y*y
   }
   assert(energy(0)>Math.max(energy(-4),energy(4)),part+' '+n)
   assert(rms(data.slice(2400,4800))>.21)
 }
}
