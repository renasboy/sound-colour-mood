const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const effects=[],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let w,h,last=0,renderMode,idleFrame=0,cosmosSky=null,city=null
// Keep extra line detail for Harbour and Sketchbook. Values are maximum
// backing pixels, independent of the text and control resolution.
const budgets={1:650000,2:1100000,3:680000,4:600000,5:540000,
               6:580000,7:540000,8:360000,9:580000,10:800000}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 // The artwork has its own pixel budget. Keep browser text at native DPI.
 idleFrame=0
 cosmosSky=null
 city=null
 renderMode=sceneIndex()
 const paintMode=renderMode===8
 const cap=budgets[renderMode]||1600000
 const density=paintMode?1:Math.min(w,h)<700?1.5:2
 const d=Math.min(devicePixelRatio||1,density,Math.sqrt(cap/Math.max(1,w*h)))
 canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d))
 g.setTransform(canvas.width/(w||1),0,0,canvas.height/(h||1),0,0)
}
new ResizeObserver(resize).observe(canvas)
resize()
// Use the audio clock so pausing freezes a story. Each visit starts fresh.
let storyScene=0,storyStart=0,storyTime=0,solo=''
function visit(scene,now){
 if(scene!==storyScene){
   storyScene=scene
   storyStart=now
 }
 storyTime=now-storyStart
}
function story(start,duration,period){
 if(reduce||storyTime<start)return -1
 const phase=(storyTime-start)%period
 return phase<duration?phase/duration:-1
}
// Both services meet near the centre once, then drift apart between visits.
function trainPosition(seconds,width,reverse){
 const distance=width+230
 const duration=distance/Math.max(reverse?82:65,width/12)
 const period=duration+(reverse?11:5)
 const elapsed=(seconds+(reverse?0:1))%period
 return (reverse?-1:1)*distance*(elapsed/duration-.5)
}
// Signed movement around the normal scene look. Use the same eight-bar
// levels as shapeBand and interpolate by audio time, never by frame count.
let intensity=0,signature=0,flourish=-1
function followBand(now){
 intensity=signature=0
 flourish=-1
 if(reduce||!heardCue||now<heardCue.time)return
 const {time,position,seconds,opening}=heardCue
 const bar=position+Math.min(1,(now-time)/seconds)
 const arc=heardCue.arc
 if(arc){
   const f=bar-position,phase=(arc.index+f)/arc.count
   const blend=f*f*(3-2*f)
   intensity=arc.index?arc.to:arc.from+(arc.to-arc.from)*blend
   if(arc.outro)intensity+=(-.65-intensity)*blend
   if(arc.to===1)flourish=phase
   if(position<4)signature=Math.sin(Math.PI*bar/4)**2
   return
 }
 const step=Math.min(11,Math.floor(bar/8)),f=bar/8-step
 const levels=dynamics.hat
 intensity=(levels[step]*(1-f)+levels[step+1]*f-.71)/.29
 if(heardCue.change){
   const blend=Math.sin(Math.PI*(bar%4)/4)**2
   intensity+=(heardCue.change-intensity)*blend*.68
 }
 const phrase=bar-position+position%16
 if(opening&&phrase<4)signature=Math.sin(Math.PI*phrase/4)**2
}
function receive(now){
 while(visuals.length&&visuals[0].time<=now){
   const {time,c,slot,events,loop,pass,spot,page,cue,tune:activeTune}=visuals.shift()
   if(!slot){
     solo=spot||''
     heardCue=cue?{...cue,time}:null
   }
   if(!slot)showLoop(loop,pass,spot,page,activeTune)
   if(!slot)Array.from($('progress').children).forEach((el,i)=>el.classList.toggle('on',i===c))
   const exchange=reduce?null:heardCue?.exchange
   for(const e of events){
     const effect={...e,time:time+(e.delay||0),c,angle:slot*tau/(cue?.steps||16)+c*.53}
     if(exchange&&e.part===(exchange.keys?'keys':'fill')){
       const index=exchange.slots.indexOf(slot)
       if(index>=0)effect.echo={...exchange,index}
     }
     effects.push(effect)
   }
 }
 while(effects.length&&effects[0].time<now-2)effects.shift()
 followBand(now)
}
// A phrase keeps its colour and route when it returns on a different
// instrument. Its answer traces the opposite bank, note by note.
function echoPoint(note){
 const {id,index,answer,slots}=note
 const step=(index+.5)/slots.length
 const lane=.13+.33*step
 return {x:answer?1-lane:lane,y:.4+.064*Math.sin(id*1.7+index*2.1),
   color:['#ffda78','#79f6dc','#ff9ad8','#adbaff'][(id+Math.floor(id/4))%4]}
}
function dot(x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
}
// Each scene listens to the same timed hits as the instrument voices.
function daylight(t){
 return $('day').checked&&!reduce?Math.sin(t*tau/240):0
}
// Cache the stationary architecture and group windows by pitch class.
// Only groups with sounding notes need an extra pass.
function buildCity(width,height){
 const layerCanvas=document.createElement('canvas')
 layerCanvas.width=canvas.width;layerCanvas.height=canvas.height
 const ink=layerCanvas.getContext('2d')
 ink.scale(canvas.width/w,canvas.height/h)
 ink.translate(width,height)
 const groups=Array.from({length:12},()=>[]),beacons=[]
 for(let layer=0;layer<2;layer++){
   const count=Math.max(10,Math.round(w/(layer?58:32))),bw=w/count
   for(let j=0;j<count;j++){
     const x=-width+j*bw,edge=Math.abs((x+bw*.5)/width)
     const top=height*(.73-(.45+.7*Math.sin(31.7*j+layer)**2)*edge-(layer?0:.18))
     ink.globalAlpha=1
     ink.fillStyle=layer?'#0c1226':'#342b4c'
     ink.fillRect(x,top,bw-1,height-top)
     if(!layer)continue
     if(j%3===0){
       ink.fillRect(x+bw*.22,top-12,bw*.56,13)
       ink.fillRect(x+bw*.5,top-36,2,30)
       beacons.push([x+bw*.5+1,top-36])
     }
     const cols=Math.max(3,Math.floor(bw/10))
     for(let row=0;top+row*11+12<height*.82;row++)for(let col=0;col<cols;col++){
       const id=(j*10007+row*127+col*13)
       const seed=Math.abs(Math.sin(id*43.2))
       const win={id,seed,x:x+(col+.23)*bw/cols,y:top+7+row*11,
         width:bw/cols*.53,color:id%7<3?'#ffd180':'#99deff'}
       groups[id%12].push(win)
       ink.fillStyle=win.color;ink.globalAlpha=seed<.24?.55:.04
       ink.fillRect(win.x,win.y,win.width,5)
     }
   }
 }
 return {layerCanvas,groups,beacons}
}
function landscape(scene,t,now,palette){
 const energy=part=>reduce?0:effects.reduce((v,e)=>e.part===part&&now>=e.time?Math.max(v,Math.exp((e.time-now)*(part==='bass'?3:6))):v,0)
 const bass=energy('bass'),kick=energy('kick'),snare=energy('snare'),hat=energy('hat')
 const chord=energy('keys'),lead=energy('fill')
 const width=w/2,height=h/2
 g.save()
 function line(points,color,alpha){
   g.beginPath();g.strokeStyle=color;g.globalAlpha=alpha
   for(const [x,y] of points)g.lineTo(x,y)
   g.stroke()
 }
 if(scene===2){
   // Harbour: chord sun, bass tide, kick reflections and a sail carried by fills.
   const x=-width*.63,y=height*(.21-.65*Math.abs(daylight(t)))
   g.globalAlpha=.72
   dot(x,y,height*(.18+.04*chord+.031*intensity),daylight(t)<0?"#dceaff":palette[1])
   for(let j=0;j<4;j++){
     g.beginPath()
     for(let i=0;i<=96;i++){
       const u=i/96
       g.lineTo((2*u-1)*width,height*(.4+j*.045-.39*Math.abs(2*u-1)-.10*Math.sin(16*u+j)-.06*Math.sin(27*u-j)))
     }
     g.strokeStyle=palette[j];g.globalAlpha=.36;g.stroke()
   }
   const crossing=story(19,31,116)
   if(crossing>=0){
     const x=width*1.4-w*1.4*crossing,y=height*.61+3*Math.sin(t)
     const unit=Math.min(w,h)*.0019
     g.save();g.translate(x,y);g.scale(unit,unit);g.globalAlpha=.85
     g.fillStyle='#e7b6ac';g.fillRect(-32,-13,62,11);g.fillRect(-19,-24,24,12)
     g.fillStyle=palette[2];g.fillRect(10,-29,7,17)
     for(let i=0;i<8;i++)dot(-27+i*7,-8,1.8,'#fff8c4')
     line([[-43,-4],[-33,3],[29,3],[38,-4]],'#ffc88a',.9)
     line([[35,4],[97,7]],'#ffc88a',.4);g.restore()
   }
   // Harbour lighthouse with a slowly sweeping beam and broken reflection.
   const pier=-width*.29,water=height*.47,tower=Math.min(w,h)*.15
   g.globalAlpha=.9;g.fillStyle='#ffedcd'
   g.beginPath();g.moveTo(pier-tower*.1,water);g.lineTo(pier-tower*.055,water-tower)
   g.lineTo(pier+tower*.055,water-tower);g.lineTo(pier+tower*.1,water);g.fill()
   g.fillStyle=palette[2];g.fillRect(pier-.12*tower,water-tower,.24*tower,4)
   const lamp=water-tower-4,reach=Math.sin(t*.57)*width*.79
   g.fillStyle='#ffeab4';g.globalAlpha=.1+.12*lead
   g.beginPath();g.moveTo(pier,lamp);g.lineTo(pier+reach,lamp-tower*.31)
   g.lineTo(pier+reach,lamp+tower*.15);g.fill()
   g.globalAlpha=.95;dot(pier,lamp,3+lead*2,'#fff6b8')
   for(let j=0;j<18;j++){
     g.beginPath()
     for(let i=0;i<=96;i++){
       const u=i/96
       g.lineTo((2*u-1)*width,height*(.47+j*.031)+Math.sin(20*u+t+j*.6)*(2+6*bass)*(1+.32*intensity))
     }
     g.strokeStyle=palette[j%4];g.globalAlpha=.17+.18*kick;g.stroke()
     g.globalAlpha=.55
     g.fillStyle='#ffe4b4';g.globalAlpha=.55-j*.027
     g.fillRect(pier+Math.sin(j*3+t)*6-5,height*(.47+j*.031),10+7*bass,1.8)
     g.globalAlpha=.55
     g.fillStyle=palette[1]
     g.fillRect(x+Math.sin(j+t)*9,height*(.47+j*.031),10+kick*14,1.4)
   }
   for(let i=0;i<4;i++){
     const bx=(t*18+i*19)%(w+100)-width-50,by=-height*.1+Math.sin(i*3+t*.42)*12
     const flap=4*Math.sin(t*3+i)+hat*2
     line([[bx-6,by-flap],[bx,by],[bx+6,by-flap]],'#ffedd9',.8)
   }
   g.save();g.translate(width*(.61+.13*Math.sin(.28*t)),height*.49-7*bass)
   g.rotate(Math.sin(t)*.08)
   g.fillStyle=palette[0];g.globalAlpha=.75
   g.beginPath();g.moveTo(0,-38-12*lead);g.lineTo(22,-6);g.lineTo(0,-6);g.fill()
   line([[-11,-3],[0,2],[22,2],[30,-3]],palette[0],.9);g.restore()
 }else if(scene===3){
   // Stable silhouettes. Each pitch class lights its own group of apartments.
   g.globalCompositeOperation='source-over'
   const sky=g.createLinearGradient(0,-height,0,height)
   for(const [at,color] of [[0,'#090f25'],[.47,'#272344'],[.79,'#b35b63'],[1,'#151324']])sky.addColorStop(at,color)
   g.fillStyle=sky;g.fillRect(-width,-height,w,h)
   const lights=Array.from({length:12},()=>[])
   if(!reduce)for(const e of effects){
     if(e.part==='keys'&&now>=e.time)lights[e.n%12].push(e.time)
   }
   const moon=Math.min(w*.046,h*.074)
   const mx=width*.62,my=height*(-.65+.24*daylight(t))
   const reach=moon+32+22*lead
   const aura=g.createRadialGradient(mx,my,moon,mx,my,reach)
   aura.addColorStop(0,'#ffe3ba73');aura.addColorStop(1,'#ffe3ba00')
   dot(mx,my,reach,aura)
   dot(mx,my,moon,daylight(t)>.1?'#ffd482':'#ffebc5')
   for(let j=0;j<125;j++){
     const x=width*Math.sin(j*73.9),y=height*(-.96+.96*((j*37)%127)/127)
     const flicker=j%3===0?snare:hat
     g.globalAlpha=.32+.12*intensity+.16*Math.sin(j+t)+.46*flicker
     dot(x,y,.65+(j%4)*.21+flicker*.65,'#ffefdf')
   }
   // Lanterns slowly climb out of the street canyon.
   const festival=heardCue?.arc?flourish:story(16,19,104)
   if(festival>=0)for(let i=0;i<14;i++){
     const u=festival*1.6-i*.044
     if(u<=0||u>=1)continue
     const x=width*(.39*Math.sin(i*17)+.18*Math.sin(i+4*u)),y=height*(.73-1.6*u)
     g.globalAlpha=Math.sin(u*Math.PI)*.2
     dot(x,y,10,'#ffb25f')
     g.globalAlpha=Math.sin(u*Math.PI)
     g.fillStyle='#ff9954';g.fillRect(x-3,y-5,6,8);dot(x,y+3,1.9,'#fff2a1')
   }
   g.globalAlpha=1
   const plane=width+65-(t*24)%(w+150),altitude=-height*.32+plane*.08
   line([[plane,altitude],[plane+60,altitude+4.8]],'#ffe0c5',.18)
   g.globalAlpha=.94
   dot(plane,altitude,1.6,'#fff4d7')
   dot(plane+6,altitude,1+hat,'#ff746f')
   if(!city)city=buildCity(width,height)
   g.globalAlpha=1
   g.drawImage(city.layerCanvas,-width,-height,w,h)
   for(const [x,y] of city.beacons)dot(x,y,1.8+kick,'#ff8469')
   for(let pitch=0;pitch<12;pitch++){
     if(!lights[pitch].length)continue
     for(const win of city.groups[pitch]){
       let lit=0
       for(const event of lights[pitch]){
         const age=now-event-win.seed*.72
         if(age>0&&Math.sin(win.id+Math.floor(event*4))>.15)
           lit=Math.max(lit,Math.min(1,age*8)*Math.exp(-age*(.8+win.seed)))
       }
       if(lit<.01)continue
       g.fillStyle=win.color
       g.globalAlpha=Math.min(1,lit*(.94+.37*intensity)/(win.seed<.24?.45:.96))
       g.fillRect(win.x,win.y,win.width,5)
     }
   }
   // Two lanes cross a bridge below the apartment windows.
   // Leave the foreground train above the playback controls.
   const rail=Math.min(height*.83,height-92)
   const gap=Math.min(4,h*.009)
   const bridge=rail-gap-23
   g.globalAlpha=1;g.fillStyle='#141830';g.fillRect(-width,bridge,w,5)
   for(let j=0;j<8;j++){
     const side=j%2?1:-1
     const x=side*(((t*(31+j*4)+j*127)%(w+36))-width-18)
     const y=bridge-3-(j%2)*5
     g.fillStyle='#25243b';g.fillRect(x-7,y-3,14,5)
     dot(x+6*side,y,1.5,'#fff0c4');dot(x-6*side,y,1.2,'#ff675b')
   }
   g.globalAlpha=1;g.fillStyle='#080e20';g.fillRect(-width,rail-gap,w,height-rail+gap)
   // Small perspective offset. Paint the distant service before the near one.
   for(const reverse of [false,true]){
     const y=rail-(reverse?0:gap),dir=reverse?-1:1
     line([[-width,y],[width,y]],reverse?'#b4d7fa':palette[0],.35+.55*bass)
     const centre=trainPosition(reduce?3:storyTime,w,reverse)
     if(Math.abs(centre)>width+115)continue
     g.save();g.translate(centre,y);g.scale(dir,reverse?1:.9)
     for(let i=0;i<5;i++){
       const x=i*46-114
       g.globalAlpha=1;g.fillStyle=reverse?'#584662':'#394465'
       g.fillRect(x,-17,44,16)
       g.fillStyle=reverse?'#a6ecff':'#ffdc96';g.globalAlpha=.55+.45*lead
       for(let k=0;k<5;k++)g.fillRect(x+4+k*8,-14,5,7)
     }
     g.globalAlpha=1
     dot(112,-4,2,'#fff9ce');dot(-112,-4,1.5,'#ff746f')
     g.restore()
   }
   for(let i=0;i<68;i++){
     const x=width*Math.sin(i*17.64)
     line([[x,rail+5+i%15],[x+5+12*bass,rail+5+i%15]],palette[i%4],.13+.2*bass)
   }
   g.restore()
   return
 }else{
   g.globalCompositeOperation="source-over"
   const haze=g.createLinearGradient(0,-height,0,height)
   haze.addColorStop(0,'#1d1036')
   haze.addColorStop(.59,'#633071')
   haze.addColorStop(.7,'#c35989')
   haze.addColorStop(1,'#0c1027')
   g.fillStyle=haze;g.fillRect(-width,-height,w,h)
   g.globalCompositeOperation='lighter'
   // Perspective floor: kick moves the rows; each chord lights a tile column.
   const floor=d=>height*(.36+.65*d*d)
   for(let j=-12;j<=12;j++){
     line([[j*w*.014,floor(0)],[j*w*.097,floor(1)]],palette[Math.abs(j)%4],.35+.25*chord)
   }
   for(let i=0;i<14;i++){
     const d=(i/14+t*.22)%1
     line([[-width,floor(d)],[width,floor(d)]],palette[i%4],.27+.35*kick)
   }
   for(let j=-5;j<=5;j++){
     const x=j*width/5
     line([[x,-height],[x*.45+width*.4*Math.sin(t*.73+j),floor(0)]],palette[Math.abs(j)%4],.12+.32*(j%2?bass:lead))
   }
   g.globalCompositeOperation='source-over'
   // Each dancer follows one player, including during instrument breaks.
   const dancers=[bass,snare,kick,lead,chord]
   const exchange=reduce?null:heardCue?.exchange
   if(exchange){
     const focus=exchange.keys?4:3
     const phase=Math.min(1,Math.max(0,(now-heardCue.time)/heardCue.seconds))
     const source=exchange.source==='bass'?0:exchange.source==='drums'?2:focus
     const from=exchange.answer?(exchange.keys?3:4):source
     const travel=Math.min(1,phase*4)
     const x=(from+(focus-from)*travel-2)*w*.19
     g.globalAlpha=(.23+.16*dancers[focus])*Math.sin(Math.PI*phase)**.5
     g.fillStyle=echoPoint({...exchange,index:0}).color
     g.beginPath();g.moveTo(-x*.45,-height)
     g.lineTo(x-w*.105,height*.53);g.lineTo(x+w*.105,height*.53);g.fill()
     g.beginPath();g.ellipse(x,height*.53,w*.105,h*.03,0,0,tau);g.fill()
     g.globalAlpha=1
   }
   const star=reduce?undefined:({'Bass solo':0,'Drum solo':2,'Melody solo':3,'Keys solo':4})[solo]
   if(star!==undefined){
     g.globalAlpha=.42;g.fillStyle='#0a0624';g.fillRect(-width,-height,w,h)
     const x=(star-2)*w*.19
     g.globalAlpha=.34;g.fillStyle='#ffe9a8';g.beginPath();g.moveTo(0,-height)
     g.lineTo(x-w*.13,height*.55);g.lineTo(x+w*.13,height*.55);g.fill()
     g.globalAlpha=1
   }
   for(let j=-2;j<=2;j++){
     const hit=dancers[j+2],x0=j*w*.19
     g.globalAlpha=(.04+.17*hit)*(1+.6*intensity);g.fillStyle=palette[(j+2)%4]
     g.beginPath();g.moveTo(-x0*.4,-height)
     g.lineTo(x0-w*.09,height*.53);g.lineTo(x0+w*.09,height*.53);g.fill()
     g.beginPath();g.ellipse(x0,height*.53,w*.095,h*.024,0,0,tau);g.fill()
     g.globalAlpha=1
   }
   for(let j=-2;j<=2;j++){
     const hit=dancers[j+2],step=Math.sin(t*(2.5+.24*j)+j*2)
     g.save()
     const scale=Math.min(w/530,h/430)*(j===0?1.18:.85)
     g.translate(j*w*.19,height*.53)
     g.scale(scale,scale)
     g.lineCap='round'
     const x=(9+hit*10)*step*(1+.35*intensity),y=-76+kick*5+hit*(j%2?-11:13)
     g.lineWidth=12
     for(const side of [-1,1]){
       line([[x,y],[side*14,-39],[side*(29+hit*6),-Math.max(0,side*step)*hit*22]],'#101126',1)
       line([[x,y-49],[side*32,y-34+side*22*Math.sin(t*4+j)],[side*38,y-52+side*42*Math.sin(t*4+j)-24*hit]],'#101126',1)
     }
     g.lineWidth=29
     line([[x,y],[x,y-48]],'#101126',1)
     dot(x,y-78,17,'#101126')
     g.lineWidth=4
     line([[x-12,y-11],[x+12,y-11]],palette[(j+2)%4],.72)
     g.restore()
   }
 }
 for(let i=0;i<78;i++){
   g.globalAlpha=.22+hat*.47
   dot(width*Math.sin(i*51.19),height*(-.55+.45*Math.sin(i*7.5+t*.16)),1+snare*1.6,palette[i%4])
 }
 g.restore()
}
const gardenColors=['#ff9789','#fac556','#e8a7db','#ffedd3','#9ec8ff']
function world(scene,t,now,palette){
 g.globalCompositeOperation='source-over'
 g.translate(-w/2,-h/2)
 const size=Math.min(w,h),sin=Math.sin,cos=Math.cos
 const power=(part,index=0)=>reduce?0:effects.reduce((v,e)=>{
   if(e.part!==part||e.time>now)return v
   const age=now-e.time
   return Math.max(v,Math.exp(-age*(part==='keys'?1.5:4))*(index?(.5+.5*cos(e.n+index)):1))
 },0)
 const beat=power('kick'),bass=power('bass'),hat=power('hat'),snare=power('snare'),lead=power('fill'),keys=power('keys')
 function sky(...colors){
   const grad=g.createLinearGradient(0,0,0,h)
   colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
   g.fillStyle=grad;g.fillRect(0,0,w,h)
 }
 function oval(x,y,a,b,angle,c){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,angle,0,tau);g.fill()
 }
 function path(points,c,width=1,fill=false){
   g.beginPath();for(const p of points)g.lineTo(...p)
   g.lineWidth=width;g.strokeStyle=g.fillStyle=c
   if(fill)g.fill();else g.stroke()
 }
 function wave(y,amp,phase,color){
   g.beginPath()
   for(let j=0;j<=90;j++)g.lineTo(w*j/90,y+amp*(sin(j*.097+phase)+.35*sin(.24*j+t)))
   g.lineTo(w,h);g.lineTo(0,h);g.fillStyle=color;g.fill()
 }
 function specks(color){
   for(let i=0;i<100;i++){
     g.globalAlpha=.34+.24*sin(t+i)+.35*hat
     dot(w*(.5+.49*sin(i*71)),h*(.5+.49*cos(i*27+t*.06)),.6+i%3*.45,color)
   }
   g.globalAlpha=1
 }
 // Recent melody notes have their own paths, even when they overlap.
 function trails(draw){
   if(reduce)return
   for(const e of effects){
     const age=now-e.time
     if(e.part!=='fill'||age<0||age>=1.8)continue
     const f=age/1.8
     g.globalAlpha=Math.min(1,f*12)*(1-f*f)
     draw(f,e.n,palette[e.n%4])
   }
   g.globalAlpha=1
 }
 function halo(x,y,r,color){
   const light=g.createRadialGradient(x,y,0,x,y,r)
   light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00')
   dot(x,y,r,light)
 }
 if(scene===5){
   sky('#0c1631','#21485a','#718e78')
   specks('#fff4ab')
   halo(w*.77,h*.39,size*.38,'#ffd79455')
   dot(w*.77,h*.39,size*.065,'#fff2c7')
   wave(.58*h,size*.07,t*.05,'#375f65')
   wave(.65*h,size*.06,t*.09+2,'#265159')
   wave(.71*h,22,t*.16,'#19454b')
   wave(.81*h,29,t*.23+3,'#10323b')
   const count=Math.min(17,Math.max(7,Math.floor(w/76)))
   const scale=Math.min(size*.102,w/count*.78)
   for(let i=0;i<count;i++){
     const x=(i+.5)*w/count,active=power('keys',i+1)
     const y=h*(.525+.135*sin(17*i+1))-(bass+active)*scale*.2
     const sway=scale*(.36+.14*intensity)*sin(t*.65+i),tip=x+sway
     const radius=scale*(.52+.16*cos(i*12)+.19*active+.10*intensity)
     g.strokeStyle='#7dbb89';g.lineWidth=3;g.beginPath();g.moveTo(x,h)
     g.bezierCurveTo(x-25,h*.8,tip+20,y+scale,tip,y);g.stroke()
     for(const side of [-1,1])oval(x+side*scale*.28,y+scale*(1.55+side*.27),scale*.55,scale*.17,-side*.75,side===1?'#70ae85':'#3b876d')
     // Batch the eight petals and eight pollen dots into two fills.
     g.fillStyle=gardenColors[i%5];g.beginPath()
     for(let j=0;j<8;j++){
       const a=tau*j/8+sway*.01,dx=cos(a)*radius,dy=sin(a)*radius
       g.moveTo(tip+dx*1.4,y+dy*1.4)
       g.ellipse(tip+dx*.75,y+dy*.75,radius*.65,radius*.34,a,0,tau)
     }
     g.fill()
     dot(tip,y,radius*(.41+.09*beat),'#763839')
     dot(tip,y,radius*.26,'#ffde84')
     g.beginPath();g.fillStyle='#ffda88'
     for(let k=0;k<8;k++){
       const x=tip+cos(k*tau/8)*radius*.33,cy=y+sin(k*tau/8)*radius*.33
       g.moveTo(x+radius*.037,cy);g.arc(x,cy,radius*.037,0,tau)
     }
     g.fill()
     if(active>.1)halo(tip,y,radius*1.6,'#ffeaa34a')
   }
   if(!reduce)for(const e of effects){
     if(!e.echo)continue
     const f=(now-e.time)/1.12
     if(f<0||f>=1)continue
     const p=echoPoint(e.echo),i=Math.round(p.x*(count-1))
     const x=(i+.5)*w/count+scale*(.36+.14*intensity)*sin(t*.65+i)
     const y=h*(.525+.135*sin(17*i+1))-(bass+power('keys',i+1))*scale*.2
     const r=scale*(.65+f*.75)
     g.globalAlpha=(1-f)**1.35
     dot(x,y,r,p.color+'70')
     g.strokeStyle=p.color;g.lineWidth=2
     g.beginPath();g.arc(x,y,r,0,tau);g.stroke()
     if(e.echo.source==='recall'){g.beginPath();g.arc(x,y,r*.76,0,tau);g.stroke()}
     // Pollen curls towards the flowers that will answer.
     for(let k=0;k<8;k++){
       const a=tau*k/8+f*2,d=scale*(.25+f*.95)
       dot(x+cos(a)*d+(e.echo.answer?-1:1)*scale*f,y+sin(a)*d-scale*f*f*2,
         scale*.075*(1-f),k%2?p.color:'#fffacc')
     }
     g.globalAlpha=1
   }
   // The final beat carries a seed from the last caller to the first reply.
   const hand=reduce?null:heardCue?.exchange
   if(hand&&!hand.answer){
     const u=((now-heardCue.time)/heardCue.seconds-.75)*4
     if(u>=0&&u<=1){
       const from=echoPoint({...hand,index:hand.slots.length-1})
       const to=echoPoint({...hand,answer:true,index:0})
       const a=Math.round(from.x*(count-1)),b=Math.round(to.x*(count-1))
       const tip=i=>(i+.5)*w/count+scale*(.36+.14*intensity)*sin(t*.65+i)
       const top=i=>h*(.525+.135*sin(17*i+1))-(bass+power('keys',i+1))*scale*.2
       const x=tip(a),y=top(a),dx=tip(b)-x,dy=top(b)-y
       for(let j=0;j<7;j++){
         const v=u-j*.035
         if(v<0)break
         g.globalAlpha=1-j/7
         dot(x+dx*v,y+dy*v-size*.19*sin(Math.PI*v),scale*(.14-j*.014),j?from.color:'#fff7bf')
       }
       g.globalAlpha=1
     }
   }
   // Backlit grass anchors the stems and bends with bass notes.
   for(let i=0;i<72;i++){
     const x=i*w/71,l=h*(.08+.16*sin(47*i)**2)
     const lean=l*(.22*sin(t*.71+i*.32)+.14*bass)
     g.fillStyle=i%2?'#0c2836':'#174449'
     g.beginPath();g.moveTo(x-size*.014,h)
     g.quadraticCurveTo(x,h-l*.62,x+lean,h-l)
     g.quadraticCurveTo(x+size*.012,h-l*.55,x+size*.014,h);g.fill()
   }
   trails((f,n,c)=>{
     const i=n%count,x=(i+.5)*w/count+scale*(.36+.14*intensity)*sin(t*.65+i)
     const y=h*(.525+.135*sin(17*i+1))-scale
     for(let j=0;j<5;j++){
       const px=x+scale*f*(sin(4*f+j)*1.5+.75),py=y-f*scale*(2+j*.45)
       oval(px,py,scale*.115,scale*.055,j+f*6,c)
     }
   })
   for(let i=0;i<4;i++){
     const x=w*(.5+.4*cos(t*.27+i*4)),y=h*(.41+.13*sin(t*.55+i*5))-18*lead
     for(const side of [-1,1])oval(x+side*6,y-4,4+snare*3,9,side*.73,'#fff4cabc')
     dot(x,y,3,'#ffbf43')
   }
   // The bloom travels across the garden in the band's loud sections.
   if(flourish>=0){
     for(let i=0;i<32;i++){
       const u=(i*13%32)/32,f=flourish*1.6-u*.6
       if(f<=0||f>=1)continue
       const x=w*(.08+.84*u)+size*.055*sin(i+f*7)
       const y=h*(.73-.51*f+.07*sin(17*i+f*3))
       g.globalAlpha=sin(Math.PI*f)**2
       dot(x,y,size*.015,'#ffe69038')
       dot(x,y,size*(.004+.003*lead),'#fff9b2')
     }
     g.globalAlpha=1
   }
   // Butterflies arrive in sequence, hover over the flowers and lift away.
   const migration=story(11,17,93)
   if(migration>=0)for(let i=0;i<5;i++){
     const f=migration*1.36-i*.09
     if(f<=0||f>=1)continue
     const x=w*(.5-.64*cos(f*Math.PI))+.035*w*sin(f*16+i)
     const y=h*(.34+.16*sin(f*Math.PI)+.054*sin(i*8+f*10))-lead*size*.024
     const wing=size*.027*(.25+.75*Math.abs(sin(t*8+i*2)))
     g.save();g.translate(x,y);g.rotate(.32*cos(f*10+i))
     for(const side of [-1,1]){
       oval(side*wing*.7,-size*.009,wing*.79,size*.021,side*.4,palette[i%4])
       oval(side*wing*.52,size*.012,wing*.62,size*.012,-side*.45,'#ffd688')
       dot(side*wing,-size*.013,size*.004,'#fffada')
     }
     oval(0,0,size*.003,size*.019,0,'#2c2138');g.restore()
   }
 }else if(scene===6){
   sky('#026983','#09405f','#06152e')
   for(let i=0;i<9;i++){
     const x=i*w/8+20*sin(i+t*.3)
     path([[x,0],[x+22,0],[x-80,h],[x-180,h]],'#b2ffef0b',1,true)
   }
   for(let i=0;i<4;i++)wave(h*(.72+.07*i),size*(.04+.02*bass+.015*intensity),t*.5+i,['#095166','#06364b','#082d40','#041829'][i])
   // A ray glides behind the school. Its wing tips lag behind the body.
   const ray=story(14,21,107)
   if(ray>=0){
     const x=w*(1.34-1.68*ray),y=h*(.36+.13*sin(ray*Math.PI))
     g.save();g.translate(x,y);g.scale(size*.105,size*.105)
     g.rotate(-.16*cos(ray*Math.PI))
     const flap=sin(t*1.8)
     g.lineWidth=.036;g.strokeStyle='#083047'
     g.beginPath();g.moveTo(.4,0);g.quadraticCurveTo(1.3,.24*sin(t),2.6,.24*cos(t));g.stroke()
     for(const side of [-1,1]){
       g.save();g.scale(1,side)
       const lift=1.02+.48*flap
       g.fillStyle=side>0?'#10435b':'#163950'
       g.beginPath();g.moveTo(-1,0)
       g.bezierCurveTo(-.95,.57,-.46,lift*.86,.64,lift)
       g.bezierCurveTo(.12,lift*.45,.45,.2,.96,0);g.fill()
       for(let j=0;j<6;j++)dot(-.56+j*.13,.18+.06*sin(j*9),.025,'#82c6c6')
       dot(-.8,.14,.044,'#95e4d7');g.restore()
     }
     g.restore()
   }
   // Bells contract on the backbeat. Each tentacle follows with a lag.
   for(let i=0;i<3;i++){
     const x=w*(.21+.29*i+.05*sin(.32*t+i)),y=h*(.44+.11*cos(.48*t+i*3))-.018*h*snare
     const r=size*(i===1?.069:.045),color=['#acdfff','#ffbde6','#89ffea'][i]
     const spread=r*(1+.17*intensity-.14*snare+.045*cos(t*2+i))
     halo(x,y,r*2.7,color+'40')
     for(let k=-3;k<=3;k++){
       g.beginPath();g.moveTo(x+k*spread*.23,y)
       for(let j=1;j<=16;j++){
         const f=j/16
         g.lineTo(x+k*spread*.23+r*f*.36*sin(7*f-2*t+k*.65),y+r*f*(2.5+.51*cos(k*2)))
       }
       g.strokeStyle=color+'91';g.lineWidth=r*.045;g.stroke()
     }
     g.beginPath();g.ellipse(x,y,spread,r*(.83+.18*snare),0,Math.PI,tau)
     g.quadraticCurveTo(x,y+r*.4,x-spread,y)
     g.fillStyle=color+'95';g.fill();g.strokeStyle=color;g.stroke()
     oval(x-r*.28,y-r*.56,r*.25,r*.08,-.54,'#ffffffaa')
   }
   for(let i=0;i<14;i++){
     const x=(i*173+t*(13+i%4*6))%(w+100)-50,y=h*(.31+.4*(i%6)/6)+sin(i+t)*10-10*lead
     const r=size*(.018+.009*(i%3))*(1+.18*keys)
     path([[x-r,y],[x-r*2,y-r*.68],[x-r*2,y+r*.68]],palette[i%4],1,true)
     oval(x,y,r*1.35,r*.68,0,palette[i%4]);dot(x+r*.75,y-r*.15,r*.13,'#15222d')
   }
   trails((f,n,c)=>{
     const x=w*(.1+.8*((n*7)%13)/12)
     for(let j=0;j<4;j++){
       const px=x+size*.04*sin(f*6+j),py=h*(.89-f*(.44+j*.05))
       dot(px,py,size*.006,c);halo(px,py,size*.032,'#8effff88')
     }
   })
   for(let i=0;i<48;i++){
     g.strokeStyle='#c2fbff80';g.lineWidth=1;g.beginPath()
     g.arc(w*(.5+.47*sin(i*34)) +sin(t+i)*6,h-((i*73+t*22)%h),1+i%5+hat*2+beat,0,tau);g.stroke()
   }
 }else if(scene===7){
   // Paint the static sky once at backing resolution. Keep stars, planets
   // and the meteor shower on the audio clock above it.
   if(!cosmosSky){
     cosmosSky=document.createElement('canvas')
     cosmosSky.width=canvas.width;cosmosSky.height=canvas.height
     sky('#070a1f','#221642','#050919')
     halo(w*.16,h*.56,size*.55,'#5752cf70')
     halo(w*.85,h*.43,size*.43,'#c1439a57')
     cosmosSky.getContext('2d').drawImage(canvas,0,0)
   }else g.drawImage(cosmosSky,0,0,w,h)
   specks('#ffffff')
   // Draw a crown of linked stars above the planets, then let it dissolve.
   if(flourish>=0){
     const reach=Math.min(1,flourish*1.6)*12
     g.globalAlpha=sin(Math.PI*flourish)**2
     let previous
     for(let j=0;j<=reach;j++){
       const x=w*(.1+j/15),y=h*(.36-.08*sin(j*Math.PI/12)+.035*cos(j*Math.PI))
       if(previous)path([previous,[x,y]],'#a1cfffaa',1.2)
       dot(x,y,2+lead*2,'#fff6cc')
       previous=[x,y]
     }
     g.globalAlpha=1
   }
   const shower=story(12,9,83)
   if(shower>=0)for(let i=0;i<18;i++){
     const f=shower*4-i*.176
     if(f<0||f>1)continue
     const x=w*(.14+.92*sin(i*31)**2-.39*f),y=h*(.04+.26*cos(i*27)**2+.42*f)
     g.globalAlpha=sin(Math.PI*f)
     path([[x+w*.06,y-h*.064],[x,y]],'#aaccff',1.3)
     dot(x,y,2,'#fffbd9')
   }
   g.globalAlpha=1
   g.translate(w/2,h*.54)
   g.beginPath()
   for(let i=0;i<88;i++){
     const a=i*2.4+t*.075,r=size*(.338+.024*sin(i*71))
     const x=r*cos(a),y=r*.62*sin(a),d=size*(.0016+.001*(i%3))
     g.moveTo(x+d,y);g.arc(x,y,d,0,tau)
   }
   g.fillStyle='#ffeac57a';g.fill()
   const R=size*(.105+.022*intensity)
   const glow=g.createRadialGradient(0,0,0,0,0,R*2.7)
   glow.addColorStop(0,'#ffda78');glow.addColorStop(1,'#ff6a1200')
   dot(0,0,R*2.7,glow);dot(0,0,R*(.85+.09*beat),'#ffe799')
   for(let i=0;i<5;i++){
     const a=t*(.35-.044*i)+i*4.6,r=size*(.17+.067*i),q=power('keys',i+1)
     g.save();g.rotate(i*.23-.4);g.strokeStyle='#c9a9f849';g.lineWidth=1
     g.beginPath();g.ellipse(0,0,r,r*.65,0,0,tau);g.stroke()
     const x=r*cos(a),y=r*.65*sin(a),d=R*(.13+i*.042+.06*q)
     dot(x,y,d,palette[i%4]);dot(x-d*.29,y-d*.27,d*.32,'#ffffff6b')
     if(i===3){g.beginPath();g.ellipse(x,y,d*1.8,d*.39,-.6,0,tau);g.strokeStyle='#ffeace';g.stroke()}
     g.restore()
   }
   trails((f,n,c)=>{
     const side=n%2?1:-1
     const point=u=>[side*w*(u-.5),size*((n%9-4)*.06+.23*sin(u*3.1+n))]
     const [x,y]=point(f)
     for(let i=1;i<=12;i++)path([point(f-(i-1)*.012),point(f-i*.012)],c,size*.008*(13-i)/12)
     halo(x,y,size*.06,'#ffeabcb0');dot(x,y,size*.009,'#fff9dc')
   })
 }else if(scene===8){
   sky('#0c1530','#230e30')
   g.globalCompositeOperation='lighter'
   for(let i=0;i<7;i++){
     const x=w*(.5+.31*cos(i*2.7+t*.18)),y=h*(.53+.24*sin(i*6.8+t*.23))
     const r=size*(.34+.055*intensity+.1*power('keys',i+1)+.045*bass)
     const paint=g.createRadialGradient(x,y,0,x,y,r)
     paint.addColorStop(0,palette[i%4]+'88');paint.addColorStop(1,palette[(i+1)%4]+'00')
     g.fillStyle=paint;g.fillRect(x-r,y-r,2*r,2*r)
   }
   // Draw directly instead of building thousands of coordinate arrays per frame.
   g.lineWidth=w/canvas.width
   // Fold existing paint strokes into a whirlpool without more draw calls.
   const eddy=story(17,14,97)
   const twist=eddy<0?0:Math.sin(Math.PI*eddy)**2
   const steps=Math.min(80,Math.max(40,Math.ceil(canvas.width/12)))+Math.round(72*twist)
   for(let j=0;j<32;j++){
     const phase=j*51/31
     g.beginPath()
     g.strokeStyle=palette[Math.floor(j/8)]+'32'
     for(let k=0;k<=steps;k++){
       const p=k/steps
       const y=h*(.45+phase*.003+(.18+.05*intensity)*sin(6*p+t*.46+phase*.04)+(.085+.045*lead)*cos(10*p-t*.41+phase*.08)+.02*beat)
       const dx=(p-.5)*w,dy=y-h*.52
       const angle=twist*4*Math.max(0,1-(dx*dx+dy*dy)/(size*size*.235))**2
       if(angle)g.lineTo(w*.5+dx*cos(angle)-dy*sin(angle),h*.52+dy*cos(angle)+dx*sin(angle))
       else g.lineTo(p*w,y)
     }
     g.stroke()
   }
 }else if(scene===9){
   sky('#39204c','#fd8368','#ffc175')
   const cycle=daylight(t)
   dot(w*.62,h*(.48-.23*Math.abs(cycle)),size*(.13+.012*beat+.05*Math.min(0,cycle)),cycle<0?'#dceaff':'#ffe297')
   wave(h*.575,4,t*.5,'#21667b')
   for(let j=0;j<35;j++){
     const x=w*(.62+.23*sin(j*23+t*.6)),y=h*(.59+j*.011)
     path([[x,y],[x+14+keys*18,y]],'#ffd07890',1.8)
   }
   // Shallow surf follows the bass.
   for(let i=0;i<3;i++){
     const phase=(t*.15+i/3)%1
     g.globalAlpha=(.46+.19*intensity)*sin(phase*Math.PI)
     wave(h*(.69+.14*phase),size*.014,t+i,'#ffefd4')
     wave(h*(.69+.14*phase)+2+bass*4,size*.014,t+i,'#257383')
   }
   g.globalAlpha=1
   // A single breach, clipped at the waterline. Pitch follows the tangent
   // of the arc, with a delayed tail and separate entry and exit splashes.
   const jump=story(8,3.8,53)
   if(jump>=0){
     const u=(jump*3.8-.45)/1.9,dir=Math.floor(storyTime/53)%2?-1:1
     const r=size*.047,water=h*.694,span=size*.39
     const x=w*.5+dir*(u-.5)*span,y=water-4*size*.115*u*(1-u)
     g.save()
     g.beginPath();g.rect(0,0,w,water);g.clip()
     g.translate(x,y);g.scale(dir*r,r);g.rotate(Math.atan2(.46*(2*u-1),.39))
     g.fillStyle='#15394b';g.beginPath();g.moveTo(-1.16,.22)
     g.quadraticCurveTo(-.62,-.22,-.28,-.25)
     g.quadraticCurveTo(-.26,-.46,-.48,-.64)
     g.quadraticCurveTo(-.12,-.61,.12,-.29)
     g.quadraticCurveTo(.8,-.34,.93,-.02)
     g.lineTo(1.25,.04);g.quadraticCurveTo(1.13,.19,.75,.16)
     g.quadraticCurveTo(.38,.39,-.15,.18)
     g.quadraticCurveTo(-.6,.02,-1.16,.22);g.fill()
     path([[.35,.1],[-.04,.55],[.07,.15]],'#102c42',1,true)
     g.translate(-1.1,.18);g.rotate(.26*sin(u*7))
     path([[0,0],[-.46,-.26],[-.29,.04],[-.47,.38]],'#15394b',1,true)
     g.restore()
     for(const edge of [0,1]){
       const f=(u-edge+.06)*1.6
       if(f<0||f>1)continue
       const at=w*.5+dir*(edge-.5)*span
       g.globalAlpha=1-f
       g.strokeStyle='#ffefd2';g.lineWidth=1.5;g.beginPath()
       g.ellipse(at,water,r*(.5+2*f),r*(.09+.18*f),0,0,tau);g.stroke()
       for(let j=0;j<12;j++)dot(at+r*f*3*sin(j*13),water-r*4*f*(1-f)*(.4+.7*sin(j)**2),r*.07,'#fffada')
     }
     g.globalAlpha=1
   }
   wave(h*.82,12,t*.53,'#392343')
   wave(h*.88,16,t*.61,'#18182b')
   for(const side of [-1,1]){
     const x=w*(side<0?.075:.935),y=h*(side<0?.395:.5)
     const wind=(sin(t*.72+side*.4)+.32*sin(t*1.53+side))*(1+.48*intensity)
     const tip=x-side*size*.12+wind*size*.036,ink='#211831'
     const bend=x-side*size*.018
     g.fillStyle=ink;g.beginPath();g.moveTo(x-size*.03,h)
     g.quadraticCurveTo(bend-size*.022,h*.66,tip-size*.008,y)
     g.lineTo(tip+size*.008,y)
     g.quadraticCurveTo(bend+size*.022,h*.66,x+size*.03,h);g.fill()
     g.save();g.translate(tip,y);g.rotate(.085*wind)
     for(let i=0;i<10;i++){
       const length=size*(.18+.055*cos(i*4))
       g.save();g.scale(i<5?1:-1,1)
       g.rotate((i%5-2)*.49+.07*sin(t*1.6+i)+.035*bass)
       g.scale(length,length);g.fillStyle=i%2?ink:'#312039'
       g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.51,-.47,1,.26)
       for(let k=9;k>0;k--){
         const u=k/10,v=u*(1.12*u-.86)
         g.lineTo(u,v+.17*sin(u*Math.PI))
         g.lineTo(u-.095,v+.035)
       }
       g.fill();g.restore()
     }
     for(const [dx,dy] of [[-.034,.031],[.033,.036],[0,.058],[.002,.013]]){
       oval(size*dx,size*dy,size*.024,size*.029,dx*10,'#29192a')
       oval(size*(dx-.004),size*(dy-.006),size*.017,size*.019,dx*10,'#874631')
       oval(size*(dx-.009),size*(dy-.014),size*.007,size*.005,-.7,'#e28d50')
     }
     g.restore()
   }
   for(let i=0;i<3;i++){
     const x=w*(.38+.09*i)+sin(t*.36)*w*.15,y=h*.32+sin(t+i)*11-lead*9
     path([[x-8,y-4],[x,y],[x+8,y-4]],'#382032',1.7)
   }
 }else{
   sky('#726b78','#f6dfb0','#ffedcf')
   const ink='#342f46'
   g.beginPath();g.strokeStyle='#57436820';g.lineWidth=1
   for(let j=1;j<25;j++){g.moveTo(0,j*h/24);g.lineTo(w,j*h/24)}
   g.stroke()
   for(let i=0;i<3;i++){
     g.beginPath()
     for(let j=0;j<=120;j++)g.lineTo(w*j/120,h*(.56+.1*i+.075*sin(j*.07+i*4))+sin(j*3)*1.3)
     g.strokeStyle=ink;g.lineWidth=1.8;g.stroke()
   }
   // The cast watches the paper plane and waves as it passes.
   // The plane draws a heart and the cast follows it with their eyes.
   const sketch=story(13,12,89)
   const flight=(t*size*.14+w*.35)%(w+size*.3)-size*.15
   const heart=u=>[w*.5+size*.14*sin(u*tau)**3,h*.39-size*.008*(13*cos(u*tau)-5*cos(2*u*tau)-2*cos(3*u*tau)-cos(4*u*tau))]
   const pen=Math.min(1,Math.max(0,(sketch-.18)/.56))
   const blend=sketch<0?0:Math.min(1,sketch/.18,(1-sketch)/.26)
   if(pen>0){
     g.globalAlpha=blend;g.beginPath();g.strokeStyle='#b04148';g.lineWidth=2
     for(let i=0;i<=100*pen;i++)g.lineTo(...heart(i/100))
     g.stroke();g.globalAlpha=1
   }
   const planeX=flight*(1-blend)+heart(pen)[0]*blend
   const planeY=(h*.4+size*.05*sin(t*.9)-size*.035*lead)*(1-blend)+heart(pen)[1]*blend
   g.save();g.translate(planeX,planeY);g.rotate(-.17+.24*cos(t*.9))
   const a=size*.068
   const paper=[[-a,-a*.5],[a,0],[-a,a*.48],[-a*.55,0],[-a,-a*.5]]
   path(paper,'#fff8df',1,true);path(paper,ink,1.5)
   path([[-a*.55,0],[a,0]],ink,1);g.restore()
   for(let i=0;i<5;i++){
     const x=w*(.1+.2*i),y=h*(.59+.08*sin(i*17))-power('keys',i+1)*(25+10*intensity)-beat*6,r=size*.042
     const wave=Math.max(0,1-Math.abs(planeX-x)/(w*.25))
     oval(x,y,r,r*1.15,.12,ink)
     path([[x-r*.76,y],[x-r*1.32,y+r*.4-wave*r],[x-r*1.64,y+r*.68-wave*r*2]],ink,2)
     path([[x+r*.85,y],[x+r*1.45,y+r*.43-snare*r]],ink,2)
     g.strokeStyle='#fff4d8';g.lineWidth=1.5;g.beginPath();g.arc(x,y+r*.17,r*.28,0,Math.PI);g.stroke()
     for(const side of [-1,1]){
       dot(x+side*r*.35,y-3,r*.25,'#fff4d8');dot(x+side*r*.35+r*.11*Math.sign(planeX-x),y-3,r*.12,ink)
       path([[x+side*r*.4,y+r],[x+side*r*.53,y+r*1.65],[x+side*r,y+r*1.65]],ink,2)
     }
     path([[x+r*.5,y-r*.8],[x+r*.5,y-r*2],[x+r*1.2,y-r*1.6-lead*6]],ink,2)
   }
   g.beginPath()
   for(let i=0;i<=100;i++)g.lineTo(w*i/100,h*.8+sin(i*.18+t)*size*(.017+.04*bass+.013*intensity))
   g.strokeStyle='#b04148';g.lineWidth=2;g.stroke()
 }
}

