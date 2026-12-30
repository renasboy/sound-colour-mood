const assert=require('node:assert/strict')
const code=require('fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(code)
const value={value:65}
const document={getElementById:()=>value}
const param=()=>({setTargetAtTime(v){this.value=v},setValueAtTime(v,t){assert(Number.isFinite(v+t)&&t>=(this.last||0));this.last=t},linearRampToValueAtTime(v,t){this.setValueAtTime(v,t)}})
const node=()=>({gain:param(),frequency:param(),connect(to){this.dest=to;return to},start(){},stop(t){assert(Number.isFinite(t))}})
const mock={sampleRate:48000,currentTime:0,createGain:node,createConvolver:node,createBiquadFilter:node,createBufferSource:node,createBuffer:(c,n,r)=>({duration:n/r,getChannelData:()=>new Float32Array(n),copyToChannel:()=>{}})}
eval(code.slice(0,code.indexOf("// Screen wake lock"))+`
ctx=mock;master=node();setupRoom();bus=node();melodic=node()
placeBand()
assert.equal(seats.keys,melodic)
assert.equal(seats.hat,bus)
mock.createStereoPanner=()=>({...node(),pan:param()})
placeBand()
assert(seats.keys.pan.value<0 && seats.fill.pan.value>0)
for(const [part,position] of Object.entries(seats)){
 const angle=(1+position.pan.value)*Math.PI/4
 const sum=(Math.sin(angle)+Math.cos(angle))*position.dest.gain.value
 assert(Math.abs(sum-2)<1e-6)
 assert.equal(position.dest.dest,part==='hat'?bus:melodic)
}
assert(!seats.kick&&!seats.bass&&!seats.snare)
const breaks=[]
for(let b=0;b<192;b++)if(spotlight(b))breaks.push(b)
assert.equal(breaks.length,10)
assert(breaks.every((b,i)=>!i||b-breaks[i-1]>=16))
for(style=0;style<11;style++){
 const openings=styles[style].hat.filter(s=>articulation({part:"hat"},style,1,s)==="loose")
 assert.equal(openings.length,1)
 assert.equal(articulation({part:"snare",ghostStroke:true},style,1,14),"ghost")
 assert.equal(articulation({part:"snare",gain:.05},style,1,4),"normal")
 for(const [part,stroke] of [["snare","ghost"],["hat","loose"]]){
  const data=sample(part,0,style,0,stroke)
  assert(data.every(Number.isFinite))
  if(part==="hat")assert(data.length>sample(part,0,style).length)
 }
 for(const part of ["keys","bass","fill"]){
  const touches=Array.from({length:64},(_,i)=>touchFor(part,style,Math.floor(i/16),i%16,.13))
  assert(touches.every(v=>Math.abs(v)<=1))
  assert(Math.min(...touches)<0&&Math.max(...touches)>0)
 }
 assert.equal(touchFor("kick",style,0,0,.76),0)
 for(const amount of [0,65,100]){
   value.value=amount;adjustRoom()
   assert.equal(wet.gain.value,spaces[style][0]*(amount/100)*1.6)
   for(const part of ['kick','snare','bass','hat','keys','fill'])playNote(prepareNote({part,n:52,gain:.3,length:.75},15/190),0,15/190)
 }
 for(let b=0;b<96;b++){
  const local=b%12,d=drumBar(style,local)
  const parts=new Set()
  for(let i=0;i<16;i++){
   const ev=pattern(style,local,i,-5,7,d,true,false,true,b)
   if(!spotlight(b))assert.deepEqual(ev,pattern(style,local,i,-5,7,d,true,false,false,b))
   ev.forEach(e=>parts.add(e.part))
  }
  if(spotlight(b))assert.deepEqual([...parts].sort(),({15:['bass','fill','keys'],35:['keys'],51:['bass'],75:['hat','kick','snare'],91:['fill']})[b])
 }
}
console.log('11 styles passed',breaks)
`)
