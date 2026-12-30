// Render short instrument samples once, then reuse them at score time.
function sample(part,n,style,voice=0){
 const duration={kick:.46,snare:.22,hat:.088,bass:1.75,keys:1.8,fill:voice?1.9:.75}[part]
 const data=new Float32Array(Math.ceil(duration*rate))
 const f=440*2**((n-69)/12)
 let prev=0
 for(let i=0;i<data.length;i++){
   const t=i/rate,x=tau*f*t,noise=Math.random()*2-1
   const high=(noise-prev)*.5
   prev=noise
   let y
   switch(part){
    case 'kick':y=Math.sin(tau*(49*t+2.35*(1-Math.exp(-48*t))))*Math.exp(-11*t);break
    case 'snare':y=(.63*high+.25*noise+.34*Math.sin(1194*t))*Math.exp(-21*t);break
    case 'hat':y=high*Math.exp(-52*t);break
    case 'bass':y=(Math.sin(x)+.28*Math.sin(2*x)+.13*Math.sin(3*x))*Math.exp(-([2,5,7].includes(style)?4:style>=9?.74:1.35)*t);break
    case 'keys':
     if([0,3,8].includes(style))y=(Math.sin(x)+.48*Math.sin(2*x)+.24*Math.sin(3*x))*Math.exp(-12*t)
     if([1,4,9,10].includes(style))y=Math.sin(x+.78*Math.sin(2*x)*Math.exp(-7*t))*Math.exp(-2.2*t)
     if([2,5,6,7].includes(style))y=(Math.sin(x)+.31*Math.sin(2.001*x)+.18*Math.sin(3*x)*Math.exp(-10*t))*Math.exp(-4*t)
     break
    case 'fill':y=Math.sin(x+.35*Math.sin(3*x)*Math.exp(-13*t))*Math.exp(-6*t)
   }
   if(style===3&&part==='keys')y=(.54*Math.sin(x)+.45*Math.sin(2*x)+.32*Math.sin(4*x)+.12*high)*Math.exp(-32*t)
   if(style===3&&part==='snare')y=(.78*high+.5*Math.sin(1240*t))*Math.exp(-28*t)
   if(style===3&&part==='fill')y=Math.tanh(1.6*Math.sin(x)+.48*Math.sin(2*x))*Math.exp(-14*t)
   if(style===3&&part==='bass')y=(Math.sin(x)+.38*Math.sin(2*x)+.22*Math.sin(4*x)*Math.exp(-25*t))*Math.exp(-3.2*t)
   if(style===5&&part==='keys')y=(Math.sin(x)+.27*Math.sin(2*x)+.09*Math.sin(3*x))*Math.exp(-5.3*t)
   if(style===5&&part==='snare')y=(Math.sin(3100*t)+.18*noise)*Math.exp(-60*t)
   if(style===7&&part==='hat')y=(high+.25*Math.sin(17400*t))*Math.exp(-26*t)
   if(style>=9&&part==='bass')y=(Math.sin(x)+.22*Math.sin(2*x)+.06*Math.sin(3*x))*Math.exp(-.4*t)
   if(style>=9&&part==='keys')y=Math.sin(x+.2*Math.sin(2*x))*Math.exp(-2*t)
   if(part==='fill'&&voice){
     const fall=[0,2.1,8,2.8,4.4,3.2,6.1,2.4,8.5,3.5,2.7][voice]
     y=(Math.sin(x)+.16*Math.sin(2*x)*Math.exp(-5*t))*Math.exp(-fall*t)
   }
   data[i]=y*Math.min(1,t/(part==='bass'?.013:.003),(duration-t)/.03)
 }
 return data
}
