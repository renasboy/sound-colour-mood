const touches=[]
let hideHint,hinted=false
function immerse(on){
 if(on){
   const request=stage.requestFullscreen||stage.webkitRequestFullscreen
   if(request)try{Promise.resolve(request.call(stage)).catch(()=>{})}catch{}
 }else if(document.fullscreenElement||document.webkitFullscreenElement){
   const exit=document.exitFullscreen||document.webkitExitFullscreen
   if(exit)try{Promise.resolve(exit.call(document)).catch(()=>{})}catch{}
 }
 stage.classList.toggle('immersive',on)
 clearTimeout(hideHint)
 $('hint').textContent=on&&!hinted?'Double-tap or press Esc to show controls':''
 if(on){
   hinted=true
   stage.focus({preventScroll:true})
   hideHint=setTimeout(()=>$('hint').textContent='',3500)
 }else $('immerse').focus({preventScroll:true})
}
function fullscreenChanged(){
 if(!document.fullscreenElement&&!document.webkitFullscreenElement&&stage.classList.contains('immersive'))immerse(false)
}
document.addEventListener('fullscreenchange',fullscreenChanged)
document.addEventListener('webkitfullscreenchange',fullscreenChanged)
$('immerse').onclick=()=>{
 previousTap=null
 immerse(true)
 if(!playing&&!$('play').disabled)$('play').click()
}
stage.onkeydown=e=>{
 if(e.key==='Escape'&&stage.classList.contains('immersive'))immerse(false)
 if(e.key==='ArrowRight')moveScene(1)
 if(e.key==='ArrowLeft')moveScene(-1)
}
let previousTap=null
function touchAt(x,y){
 const now=performance.now()
 if(stage.classList.contains('immersive')&&previousTap&&now-previousTap.time<420&&Math.hypot(previousTap.x-x,previousTap.y-y)<50){
   previousTap=null;immerse(false);return
 }
 previousTap={x,y,time:now}
 touches.push({x:x/w,y:y/h,time:now,scene:sceneIndex()})
 if(touches.length>14)touches.shift()
}
// Use the same short-lived note effects as the scene. No separate timer
// or particle queue, so pause, seeking a new mix and reduced motion agree.
function paintExchange(scene,now){
 if(reduce||scene===4||scene===5)return
 const size=Math.min(w,h)
 g.save()
 g.lineCap='round'
 let previous=null
 for(const e of effects){
   if(!e.echo)continue
   const f=(now-e.time)/1.25
   if(f<0||f>=1)continue
   const p=echoPoint(e.echo),x=p.x*w
   const water=scene===2||scene===6||scene===9
   const y=water?h*(p.y+.26):p.y*h
   const color=scene===10?'#50385d':p.color
   const r=size*(.018+.056*f)
   g.globalAlpha=(1-f)**1.5
   g.strokeStyle=color;g.lineWidth=Math.max(1.5,size*.004)
   if(water){
     for(const k of [.6,1]){
       g.beginPath();g.ellipse(x,y,r*k*1.6,r*k*.42,0,0,tau);g.stroke()
     }
     dot(x,y-r*.7*Math.sin(Math.PI*f),size*.009,'#fffada')
   }else if(scene===3){
     // Small bursts clear of the train line.
     for(let j=0;j<10;j++){
       const a=tau*j/10+e.echo.id
       const dx=r*Math.cos(a),dy=r*Math.sin(a)
       g.beginPath();g.moveTo(x+dx*.6,y+dy*.6);g.lineTo(x+dx,y+dy);g.stroke()
     }
   }else if(scene===8){
     g.fillStyle=color+'8c'
     g.beginPath()
     for(let j=0;j<24;j++){
       const a=tau*j/24,d=r*(1+.21*Math.cos(5*a+f*6))
       g.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))
     }
     g.closePath();g.fill();g.stroke()
   }else{
     if(previous&&previous.id===e.echo.id&&previous.answer===e.echo.answer){
       g.beginPath();g.moveTo(previous.x,previous.y);g.lineTo(x,y);g.stroke()
     }
     if(scene===10){
       g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.stroke()
     }else{
       g.beginPath();g.arc(x,y,r,0,tau);g.stroke()
     }
     dot(x,y,size*.009,color)
     previous={x,y,id:e.echo.id,answer:e.echo.answer}
   }
   if(e.echo.source==='recall'){
     g.beginPath();g.ellipse(x,y,r*1.4,r*(water?.54:1.4),0,0,tau);g.stroke()
   }
 }
 g.restore()
}
function finishFrame(ms){
 const scene=sceneIndex()
 g.save()
 // Four minutes of playback per light cycle. Pausing freezes the sky.
 if($('day').checked&&!reduce){
   const angle=(ctx?ctx.currentTime:0)*tau/240
   const daylight=Math.sin(angle),dusk=Math.cos(angle)
   const outdoor=[2,3,5,9,10].includes(scene)
   const night=Math.max(0,-daylight),day=Math.max(0,daylight)
   const sky=g.createLinearGradient(0,0,0,h)
   const hue=daylight>=0?202:248
   sky.addColorStop(0,'hsla('+hue+',65%,'+(daylight>=0?70:14)+'%,'+(.35*day+.62*night)+')')
   sky.addColorStop(.58,'rgba('+(dusk>0?'255,177,106':'251,92,112')+','+Math.abs(dusk)*.36+')')
   sky.addColorStop(1,'rgba(9,12,56,'+(.34*night)+')')
   g.globalAlpha=outdoor?1:.42
   g.fillStyle=sky;g.fillRect(0,0,w,h)
   if(outdoor&&night>.02){
     g.globalAlpha=.72*night
     for(let i=0;i<70;i++)dot(w*(.5+.49*Math.sin(73*i)),h*(.2+.19*Math.cos(21*i)),.7+i%3*.3,'#fff7ca')
   }
 }
 if(heardCue?.exchange||effects.some(e=>e.echo))paintExchange(scene,ctx.currentTime)
 // The three rings echo the page mark. Their spacing follows the lead
 // identity so the same figure comes back with the opening melody.
 if(signature>0){
   const size=Math.min(w,h),r=size*.049
   g.save()
   g.translate(w*.5,h*(h<460?.49:.355))
   g.rotate(heardCue.melody*.37)
   g.lineWidth=Math.max(1,size*.0035)
   for(let i=0;i<3;i++){
     const a=tau*i/3,d=r*(1.85-1.28*signature)
     g.globalAlpha=signature*.83
     g.strokeStyle=['#77ebe8','#f59bc7','#c7a6ff'][i]
     g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,r,0,tau);g.stroke()
   }
   g.restore()
 }
 while(touches.length&&ms-touches[0].time>1300)touches.shift()
 for(const touch of touches){
   if(touch.scene!==scene)continue
   const f=Math.max(0,(ms-touch.time)/1300),travel=reduce?.25:1-(1-f)**3
   const x=touch.x*w,y=touch.y*h,r=Math.min(w,h)*.17*travel
   g.globalAlpha=1-f
   g.lineWidth=1.5
   if([2,6,9].includes(scene)){
     g.strokeStyle='#c0ffff'
     for(const scale of [.55,1]){
       g.beginPath();g.ellipse(x,y,r*scale,r*scale*.43,0,0,tau);g.stroke()
     }
   }else if(scene===5||scene===10){
     for(let i=0;i<8;i++){
       const a=i*tau/8+travel*.6
       g.fillStyle=scene===5?'#ffbdcc':'#463d58'
       g.beginPath();g.ellipse(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4,r*.28,r*.13,a,0,tau);g.fill()
     }
     dot(x,y,r*.2,'#ffdb68')
   }else{
     for(let i=0;i<20;i++){
       const a=i*2.4,d=r*(.5+i%4*.2)
       dot(x+Math.cos(a)*d,y+Math.sin(a)*d,3*(1-f),styles[style].colors[i%4])
     }
   }
 }
 g.restore()
}
if(reduce){
 $('day').checked=false
 $('day').disabled=true
}
// Shared radial coordinates for Orbit contours and bass pulses.
const circle=Array.from({length:121},(_,i)=>{
 const a=tau*i/120
 return {a,x:Math.cos(a),y:Math.sin(a)}
})
function draw(ms){
 requestAnimationFrame(draw)
 if(ms-last<(w<700?32:20))return
 last=ms
 const now=ctx?ctx.currentTime:0
 receive(now)
 const t=reduce?0:now,palette=styles[style].colors
 const r=Math.min(w*.33,h*.34),pulse=reduce?0:effects.reduce((p,e)=>e.part==='kick'?Math.max(p,Math.exp(-9*(now-e.time))):p,0)
 const scene=sceneIndex()
 visit(scene,now)
 if(scene!==renderMode)resize()
 // No audio clock before first Play. Keep a single still frame until
 // a resize, gesture, scene change or playback invalidates it.
 const still=(!ctx||ctx.state==='suspended')&&!touches.length
   ?1+style*2+Number($('day').checked):0
 if(still&&idleFrame===still)return
 idleFrame=still
 // Only Orbit and Harbour have transparent backgrounds.
 if(scene<=2)g.clearRect(0,0,w,h)
 g.save();g.translate(w/2,h/2)
 g.globalCompositeOperation='lighter'
 if(scene>=5){world(scene,t,now,palette);g.restore();finishFrame(ms);return}
 if(scene!==1)landscape(scene,t,now,palette)
 if(scene===2||scene===3||scene===4){g.restore();finishFrame(ms);return}
 const alignment=story(12,16,96)
 if(alignment>=0){
   const open=Math.sin(Math.PI*alignment)**2
   for(let i=0;i<12;i++){
     const a=tau*i/12+t*.24,d=r*(.18+.58*open)
     g.save();g.rotate(a);g.globalAlpha=.6*open
     g.strokeStyle=palette[i%4];g.beginPath()
     g.ellipse(d/2,0,d*.5,d*.13,0,0,tau);g.stroke()
     dot(d,0,r*(.022+.014*pulse),palette[i%4]);g.restore()
   }
 }
 // Counter-rotating geometry leaves the outer contours readable.
 for(let ring=0;ring<2;ring++){
   const sides=6+style%3
   g.beginPath()
   for(let j=0;j<=sides*2;j++){
     const a=j*Math.PI/sides+(ring?1:-1)*t*.19
     const d=r*(j%2?.28+.09*pulse:.62-ring*.12)
     g.lineTo(Math.cos(a)*d,Math.sin(a)*d)
   }
   g.globalAlpha=.42;g.strokeStyle=palette[ring*2];g.stroke()
 }
 // Layered, rotating contours around a quiet centre.
 for(let j=0;j<20;j++){
   const k=j/20
   g.strokeStyle=palette[Math.floor(k*4)];g.globalAlpha=.26
   g.beginPath()
   for(const {a,x,y} of circle){
     const radius=r*(.86+k*.34+.085*intensity+.09*pulse+.12*Math.sin((5+style%3)*a+t*.63+k*4)+.065*Math.cos(3*a-t*.8+k*5))
     g.lineTo(x*radius,y*radius)
   }
   g.stroke()
 }
 for(let i=0;i<100;i++){
   const a=t*.053+i*2.4,d=r*(1.12+.55*Math.sin(i*37)**2)
   g.globalAlpha=.25+.22*Math.sin(i+t)
   dot(Math.cos(a)*d,Math.sin(a)*d,1+i%3*.45,palette[i%4])
 }
 if(!reduce)for(const e of effects){
   const age=now-e.time,a=e.angle
   if(age<0||age>=1.35)continue
   const color=palette[(e.n+e.c)%4]
   g.globalAlpha=Math.max(0,1-age/1.35)*.8
   if(e.part==='bass'){
     g.strokeStyle=color;g.beginPath()
     for(const {a,x,y} of circle){
       const d=r*(.91+.53*age+.055*Math.sin(6*a-age*8))
       g.lineTo(x*d,y*d)
     }
     g.stroke()
   }else if(e.part==='keys'){
     const angle=a+e.n*2.4+age*.25,d=r*(1+.19*age)
     g.save();g.translate(Math.cos(angle)*d,Math.sin(angle)*d);g.rotate(angle+age)
     g.fillStyle=color;g.beginPath()
     g.ellipse(0,0,r*.092,r*.045,0,0,tau);g.fill();g.restore()
   }else if(e.part==='fill'){
     for(let j=0;j<24;j++){
       const b=a+age*2-j*.021
       dot(Math.cos(b)*r*1.25,Math.sin(b)*r*1.25,(24-j)*.23,color)
     }
   }else if(age<.55){
     g.globalAlpha=(1-age/.55)*.76
     for(let j=0;j<(e.part==='hat'?4:20);j++){
       const b=a+j*2.4,d=r*(.9+age*(.5+j%5*.33))
       dot(d*Math.cos(b),d*Math.sin(b),e.part==='hat'?1.5:2.6,palette[j%4])
     }
   }
 }
 g.restore()
 finishFrame(ms)
}
select(2)
requestAnimationFrame(draw)
