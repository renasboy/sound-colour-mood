const assert=require('node:assert/strict')
const source=require('fs').readFileSync('src/scenes.js','utf8')
const clock=new Function('reduce',source.slice(source.indexOf('let storyScene'),source.indexOf('function receive'))+';return {visit,story}')
for(const reduce of [false,true]){
 const {visit,story}=clock(reduce)
 visit(9,100)
 const jump=()=>story(8,3.8,53)
 assert.equal(jump(),-1)
 visit(9,109)
 assert.equal(jump(),reduce?-1:1/3.8)
 visit(9,109)
 assert.equal(jump(),reduce?-1:1/3.8)
 visit(9,112)
 assert.equal(jump(),-1)
 visit(9,162)
 assert.equal(jump(),reduce?-1:1/3.8)
 visit(3,162)
 visit(9,164)
 assert.equal(jump(),-1)
}
const train=new Function(source.slice(source.indexOf('function trainPosition'),source.indexOf('function receive'))+';return trainPosition')()
for(const width of [320,390,844,1440,2560]){
 const east=t=>train(t,width,false),west=t=>train(t,width,true)
 assert(east(1)>east(0)&&west(1)<west(0))
 let crossing=false,alone=false
 for(let t=0;t<45;t+=.1){
   if(Math.abs(east(t)-west(t))<12&&Math.abs(east(t))<width/2)crossing=true
   if(Math.abs(east(t))<width/2&&Math.abs(west(t))>width/2+115)alone=true
 }
 assert(crossing&&alone)
}
