const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync('src/score.js','utf8')
new Function('assert',code+`
for(let st=0;st<11;st++){
 pool=rankTunes(st,styles[st].bpm,0,charts[st]?-3:7)
 chooseTune(-1,0,true)
 let previous=-1
 for(let cycle=0;cycle<3;cycle++){
   const heard=[]
   for(let b=0;b<96;b++){
     chooseTune(-1,cycle*96+b)
     if(b%16===0){
       assert.notEqual(tune,previous)
       heard.push(tune)
       previous=tune
     }
     assert.equal(tune,previous)
   }
   assert.equal(new Set(heard.slice(0,5)).size,5)
   assert.equal(heard[0],heard[5])
 }
 chooseTune(0,288)
 chooseTune(0,500)
 assert.equal(tune,0)
}
pool=[1,2,3,4,5]
chooseTune(-1,0,true)
for(let b=16;b<80;b+=16)chooseTune(-1,b)
pool=[6,7,8,9,10]
remaining=pool.slice()
chooseTune(-1,80)
assert(pool.includes(tune))
for(let b=0;b<96;b++)for(let slot=0;slot<16;slot++){
 const band=['hat','kick','bass','keys','snare','fill'].map(part=>({part,gain:1}))
 const shaped=shapeBand(band,b,slot)
 assert(shaped.every(e=>e.gain>0&&e.gain<=1))
 for(const part of ['kick','bass'])assert.equal(shaped.find(e=>e.part===part).gain,1)
 assert.equal(shaped.some(e=>e.part==='hat'),!(slot%4&&(b<4||b>=76&&b<82)))
}
`)(assert)
