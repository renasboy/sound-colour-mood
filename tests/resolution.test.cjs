const assert=require('node:assert/strict')
const source=require('fs').readFileSync('src/scenes.js','utf8')
const resize=new Function('canvas','g','sceneIndex','devicePixelRatio',
 source.slice(source.indexOf('let w,h'),source.indexOf('new ResizeObserver'))+';return resize')
for(const [clientWidth,clientHeight] of [[390,844],[844,390],[1440,860]]){
 const canvas={clientWidth,clientHeight}
 let scene=1
 const update=resize(canvas,{setTransform(x,b,c,y){
   assert(Math.abs(x*clientWidth-canvas.width)<.001)
   assert(Math.abs(y*clientHeight-canvas.height)<.001)
 }},()=>scene,3)
 for(scene of [5,6,5,8,9,8,4,7,1,7,4,3]){
   update()
   if(scene===8)assert(canvas.width*canvas.height<362000)
   else if(scene===4)assert(canvas.width*canvas.height<602000)
   else if(scene===5||scene===7)assert(canvas.width*canvas.height<542000)
   else {
     assert(canvas.width*canvas.height<1602000)
     if(Math.min(clientWidth,clientHeight)<700)
       assert.deepEqual([canvas.width,canvas.height],[1.5*clientWidth,1.5*clientHeight])
     else assert(canvas.width>=clientWidth)
   }
 }
}

// Reproduce a reload, a wait, and a trip to Ocean and back before Play.
const player=require('fs').readFileSync('src/player.js','utf8')
new Function('assert',`
const canvas={clientWidth:1440,clientHeight:900},devicePixelRatio=2
const g={setTransform(){},save(){},restore(){},translate(){},clearRect(){}}
const touches=[],effects=[],reduce=false,styles=[{colors:[]}],style=0
const frames=[],day={checked:true},$=()=>day
let scene=5,ctx=null
function world(id){frames.push(id)}
function landscape(id){frames.push(id)}
function sceneIndex(){return scene}
function receive(){} function visit(){} function requestAnimationFrame(){} function finishFrame(){}
${source.slice(source.indexOf('let w,h'),source.indexOf('new ResizeObserver'))}
${player.slice(player.indexOf('function draw('),player.lastIndexOf('select(2)'))}
resize()
draw(50);draw(100);draw(5000)
assert.deepEqual(frames,[5])
scene=6;draw(5050)
assert(canvas.width>=1440)
scene=5;draw(5100);draw(5150)
assert(canvas.width*canvas.height<542000)
assert.deepEqual(frames,[5,6,5])
day.checked=false;draw(5200)
resize();draw(5250)
ctx={currentTime:.1};draw(5300)
ctx.currentTime=.15;draw(5350)
assert.equal(frames.length,7)
ctx=null
for(const id of [7,4,7]){
 scene=id
 const before=frames.length
 draw(last+50);draw(last+50)
 assert.equal(frames.length,before+1)
 assert.equal(frames.at(-1),id)
 ctx={currentTime:1};draw(last+50)
 assert.equal(frames.length,before+2)
 ctx=null
}
`)(assert)
