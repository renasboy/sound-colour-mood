const assert=require('node:assert/strict')
const read=name=>require('node:fs').readFileSync('src/'+name+'.js','utf8')
const scenes=read('scenes')
const code=read('score')+read('songs')+read('catalogue')+read('audio')+scenes.slice(scenes.indexOf('let storyScene'),scenes.indexOf('function dot('))
const document={getElementById:()=>({children:[]})}
new Function('assert','document',code+`
let reduce=false
const effects=[]
function showLoop(){}
pool=[5,4,3,2,1]
chooseTune(-1,0,true)
const unit=15/112
for(bar=0;bar<192;bar++){
 chooseTune(-1,bar)
 const cue=arrangementCue(unit)
 const time=10+bar*16*unit
 visuals.push({time,events:[],slot:0,cue})
 receive(time-.001)
 assert.equal(heardCue?.position,bar?(bar-1)%96:undefined)
 receive(time)
 assert.equal(heardCue.position,bar%96)
 assert.equal(heardCue.melody,tune)
 const active=bar%96<4||bar%96>=80&&bar%96<84
 receive(time+8*unit)
 assert.equal(signature>0,active)
 assert(Math.abs(intensity)<=1.00001)
 const same=[intensity,signature]
 visit(3,time);visit(6,time)
 receive(time+8*unit)
 assert.deepEqual([intensity,signature],same)
}
section=5;bar=tuneStart=80;tune=1;theme=2
assert(!arrangementCue(unit).opening)
theme=tune
const score=songs.lanterns.bars
assert.equal(score.length,64)
for(const [i,row] of score.entries()){
 heardCue={time:400+i,position:i,seconds:1,arc:row.arc}
 followBand(400+i)
 const before=intensity
 followBand(400+i+.5)
 const phase=flourish
 assert.equal(phase>=0,row.mode==='lift')
 followBand(400+i+.5)
 assert.equal(flourish,phase)
 followBand(401+i)
 assert(Math.abs(intensity)<=1)
 const end=intensity
 heardCue={time:401+i,position:(i+1)%64,seconds:1,arc:score[(i+1)%64].arc}
 followBand(401+i)
 assert(Math.abs(intensity-end)<1e-8)
 assert(Number.isFinite(before))
}
reduce=true
heardCue={time:480,position:26,seconds:1,arc:score[26].arc}
followBand(480.5)
assert.equal(flourish,-1)
visuals.push({time:500,events:[],slot:0,cue:arrangementCue(unit)})
receive(501)
assert.deepEqual([signature,intensity],[0,0])
selection=1
assert.equal(arrangementCue(unit),null)
selection=-1;listening=2
assert.equal(arrangementCue(unit),null)
listening=0;vary=false
assert.equal(arrangementCue(unit),null)
`)(assert,document)
