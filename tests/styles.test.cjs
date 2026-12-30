const assert=require('node:assert/strict')
const code=require('fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(code)
const {charts,pattern,drumBar,sample}=new Function(code.slice(0,code.indexOf('let jam='))+';return {charts,pattern,drumBar,sample}')()
let count=0
for(let st=0;st<11;st++){
 for(const loop of [...Array(8).keys(),...(charts[st]?[-3]:[])])for(const alt of [false,true])for(let key=-5;key<=6;key++){
   count++
   for(let b=0;b<16;b++){
    const d=drumBar(st,b,alt)
    for(let i=0;i<16;i++)for(const e of pattern(st,b,i,key,loop,d,true,alt,true,b)){
      assert([e.n,e.length,e.gain].every(Number.isFinite))
      if(st>=9&&e.part==='bass')assert(e.n>=26&&e.n<=37)
    }
   }
 }
 for(const part of ['kick','snare','hat','bass','keys','fill'])assert(sample(part,48,st).every(Number.isFinite))
}
console.log(count)
