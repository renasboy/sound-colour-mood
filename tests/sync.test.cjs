const assert=require('node:assert/strict')
const read=name=>require('node:fs').readFileSync('src/'+name+'.js','utf8')
const scenes=read('scenes')
const code=read('score')+read('audio')+scenes.slice(scenes.indexOf('let storyScene'),scenes.indexOf('function dot('))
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
reduce=true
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
