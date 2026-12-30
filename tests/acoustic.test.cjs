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
