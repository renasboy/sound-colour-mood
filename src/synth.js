// Render short instrument samples once, then reuse them at score time.
// Sustain rate, second harmonic, third harmonic and pluck brightness.
// Upright bass retains its own string model.
const bassTone=[
 [1.12,.21,.07,.07], [1.18,.24,.08,.08], null, [3.2,.38,.08,.21],
 [1.45,.29,.12,.11], null, [1.72,.31,.14,.12], null,
 [1.9,.34,.14,.21], [.48,.24,.08,.16], [.4,.22,.06,.12]
]
function sample(part,n,style,voice=0,stroke='normal',limit=Infinity){
 const duration={kick:.46,snare:.22,hat:stroke==='loose'?.18:.088,bass:1.75,keys:1.8,fill:voice?1.9:.75}[part]
 const data=new Float32Array(Math.ceil(Math.min(duration,limit)*rate))
 const f=440*2**((n-69)/12)
 const upright=style===2||style===5||style===7
 const piano=style===2||style===6||style===7
 // Higher piano keys lose their body faster. Keep the fundamental in tune.
 const decay=4*2**((n-60)/60)
 const loose=stroke==='loose',ghost=stroke==='ghost'
 const brushed=style===2||style===7
 const hatDecay=loose?(brushed?17:23):style===7?32:55
 const bodyHz=[205,164,185,197,173,493,178,192,209,211,198][style]
 const noisy=part==='snare'||part==='hat'||(part==='keys'&&style===3)
 const shortKeys=style===0||style===8
 const softKeys=style===1||style===4
 const fall=voice?[0,2.1,8,2.8,4.4,3.2,6.1,2.4,8.5,3.5,2.7][voice]:0
 let prev=0
 for(let i=0;i<data.length;i++){
   const t=i/rate,x=tau*f*t,noise=noisy?Math.random()*2-1:0
   const high=(noise-prev)*.5
   prev=noise
   let y
   switch(part){
    case 'kick':y=Math.sin(tau*(49*t+2.35*(1-Math.exp(-48*t))))*Math.exp(-11*t);break
    case 'snare':{
     if(style===5){y=(Math.sin(3100*t)+.18*noise)*Math.exp(-60*t);break}
     const skin=Math.sin(tau*bodyHz*t+.38*(1-Math.exp(-90*t)))
     const wires=brushed?.44*high+.34*noise:.63*high+.25*noise
     y=(ghost?.68:1)*wires*Math.exp(-(ghost?44:brushed?17:style>=9?28:22)*t)
       +(ghost?.22:style===3?.48:.35)*skin*Math.exp(-(ghost?52:26)*t)
     break
    }
    case 'hat':{
     const metal=loose||brushed?.1*(Math.sin(tau*3971*t)+Math.sin(tau*6217*t)):0
     y=((loose?.81:1)*high+metal)*Math.exp(-hatDecay*t)
     break
    }
    case 'bass':
     if(upright){
       // A short finger release, followed by a rounder vibrating string.
       const bend=x+.045*(1-Math.exp(-65*t))
       const pluck=Math.exp(-22*t)
       y=(Math.sin(bend)+(.23+.23*pluck)*Math.sin(2*bend)
          +(.08+.21*pluck)*Math.sin(3*bend)+.12*pluck*Math.sin(5*bend))*Math.exp(-4*t)
     }else{
       const tone=bassTone[style],pluck=tone[3]*Math.exp(-24*t)
       y=(Math.sin(x)+tone[1]*Math.sin(2*x)+(tone[2]+pluck)*Math.sin(3*x))*Math.exp(-tone[0]*t)
     }
     break
    case 'keys':
     if(shortKeys)y=(Math.sin(x)+.48*Math.sin(2*x)+.24*Math.sin(3*x))*Math.exp(-12*t)
     if(softKeys)y=Math.sin(x+.78*Math.sin(2*x)*Math.exp(-7*t))*Math.exp(-2.2*t)
     if(piano){
       // Hammer brightness dies away before the string. Slightly stretch
       // upper partials to approximate string stiffness, without a chorus.
       const strike=Math.exp(-18*t)
       y=(Math.sin(x)+(.24+.14*strike)*Math.sin(2.001*x)
          +.21*Math.sin(3.004*x)*Math.exp(-9*t)
          +.12*strike*Math.sin(4.01*x)+.055*strike*Math.sin(5.02*x))*Math.exp(-decay*t)
     }
     if(style===5){
       // A soft nylon pluck with progressively shorter upper harmonics.
       y=(Math.sin(x)+.32*Math.sin(2*x)*Math.exp(-4*t)
          +.17*Math.sin(3*x)*Math.exp(-14*t)+.09*Math.sin(5*x)*Math.exp(-38*t))*Math.exp(-5.3*t)
     }
     if(style===3)y=(.54*Math.sin(x)+.45*Math.sin(2*x)+.32*Math.sin(4*x)+.12*high)*Math.exp(-32*t)
     if(style>=9)y=Math.sin(x+.2*Math.sin(2*x))*Math.exp(-2*t)
     break
    case 'fill':
     if(voice)y=(Math.sin(x)+.16*Math.sin(2*x)*Math.exp(-5*t))*Math.exp(-fall*t)
     else if(style===3)y=Math.tanh(1.6*Math.sin(x)+.48*Math.sin(2*x))*Math.exp(-14*t)
     else y=Math.sin(x+.35*Math.sin(3*x)*Math.exp(-13*t))*Math.exp(-6*t)
     break
   }
   data[i]=y*Math.min(1,t/(part==='bass'?.013:.003),(duration-t)/.03)
 }
 return data
}
