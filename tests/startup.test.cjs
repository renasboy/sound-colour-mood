const assert=require('node:assert/strict')
const src=require('fs').readFileSync('index.html','utf8').split('<script>')[1].split('// Screen wake lock')[0]
const param={setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){}}
const node=()=>({gain:param,frequency:param,connect(to){return to},start(t){starts.push(t)},stop(){}})
const starts=[]
const mock={currentTime:0,createGain:node,createBiquadFilter:node,createBufferSource:node,createBuffer:(c,n,r)=>({duration:n/r,copyToChannel(){mock.currentTime+=.02}})}
const document={getElementById:id=>({value:({warmth:75,tempo:112,key:-5,melody:-1,loop:7,arrangement:'vary'})[id],selectedIndex:0})}
new Function('starts','assert','mock','document','node',src+`
ctx=mock;master=node();toneFilter=node();bus=node();melodic=node()
pool=rankTunes(style,112,0,7);chooseTune(-1,0,true);choose(7);next=.065

// Simulate a device that takes 20 ms per buffer, exceeding the 65 ms lead.
schedule()
assert(mock.currentTime>.065)
assert(visuals[0].time>mock.currentTime)
assert.equal(starts.length,visuals[0].events.length)
visuals[0].events.forEach((e,i)=>assert.equal(starts[i],visuals[0].time+(e.delay||0)))
const note={part:'keys',n:69,length:1,gain:.21}
const short=prepareNote(note,.1).buffer
const long=prepareNote({...note,length:7},.1).buffer
assert(long.duration>short.duration)
assert.equal(prepareNote(note,.1).buffer,long)
for(style=0;style<11;style++){
 for(const part of ['bass','fill','keys']){
   if(style===3&&part==='keys')continue // includes fresh pick noise
   const full=sample(part,53,style,1)
   const clip=sample(part,53,style,1,'normal',.25)
   assert.deepEqual(clip,full.subarray(0,clip.length))
 }
}
`)(starts,assert,mock,document,node)
