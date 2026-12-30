const assert=require('node:assert/strict')
const source=require('fs').readFileSync('src/scenes.js','utf8')
const resize=new Function('canvas','g','sceneIndex','devicePixelRatio',
 'let w,h,last,paintMode;'+source.slice(source.indexOf('function resize'),source.indexOf('new ResizeObserver'))+';return resize')
for(const [clientWidth,clientHeight] of [[390,844],[844,390],[1440,860]]){
 const canvas={clientWidth,clientHeight}
 let scene=1
 const update=resize(canvas,{setTransform(x,b,c,y){
   assert(Math.abs(x*clientWidth-canvas.width)<.001)
   assert(Math.abs(y*clientHeight-canvas.height)<.001)
 }},()=>scene,3)
 for(scene of [1,8,9,8,4]){
   update()
   if(scene===8)assert(canvas.width*canvas.height<362000)
   else {
     assert(canvas.width*canvas.height<1602000)
     if(Math.min(clientWidth,clientHeight)<700)
       assert.deepEqual([canvas.width,canvas.height],[1.5*clientWidth,1.5*clientHeight])
     else assert(canvas.width>=clientWidth)
   }
 }
}
