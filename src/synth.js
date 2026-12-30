// Render short instrument samples once, then reuse them at score time.
// Sustain rate, second harmonic, third harmonic and pluck brightness.
// Upright bass retains its own string model.
const bassTone=[
 [1.12,.21,.07,.07], [1.18,.24,.08,.08], null, [3.2,.38,.08,.21],
 [1.45,.29,.12,.11], null, [1.72,.31,.14,.12], null,
 [1.9,.34,.14,.21], [.48,.24,.08,.16], [.4,.22,.06,.12]
]
// Lead colours in style order. Harmonics 2–4, brightness decay,
// modulation depth and attack time. The score still supplies the phrase.
const leadTone=[
 [.26,.15,.06,2,0,.009],   // Reggae organ
 [.10,.04,0,10,.23,.012],  // Hip-hop electric keys
 [.19,.07,.02,8,.13,.008], // Jazz tine
 [.34,.19,.09,18,.08,.004],// Funk clavinet
 [.26,.09,.04,4,.06,.021], // Soul reed
 [.30,.12,.04,14,0,.006],  // Bossa nylon
 [.16,.24,.07,5,.12,.012], // Blues harmonica
 [.31,.17,.08,6,.05,.016], // Swing brass
 [.16,.09,.12,9,.24,.006], // Disco pluck
 [.08,.12,.03,8,.32,.01],  // Jungle mallet
 [.12,.06,.02,4,.17,.018]  // Drum and bass pad
]
// A pluck travels round a fractional delay line once per period. Symmetric
// smoothing absorbs upper harmonics without the half-sample tuning shift
// of a plain two-point moving average. Keep the attack outside the loop.
function plucked(data,f,fall,attack){
 const period=rate/f,lag=Math.floor(period),fraction=period-lag
 // Reduce smoothing on short strings and interpolate with four taps.
 // Linear interpolation alone absorbs too much of the upper register.
 const bend=Math.min(.23,1.8/(f*4*Math.sin(Math.PI/period)**2))
 const loss=Math.exp(-(fall-.55*bend*f*4*Math.sin(Math.PI/period)**2)/f)
 const u=fraction
 const c0=-u*(1-u)*(2-u)/6,c1=(1+u)*(1-u)*(2-u)/2
 const c2=(1+u)*u*(2-u)/2,c3=-(1+u)*u*(1-u)/6
 const position=.165
 const weights=[]
 for(let k=1;k<=10&&k*f<rate*.44;k++){
   weights.push(Math.sin(Math.PI*k*position)/(k*k*Math.sin(Math.PI*position)))
 }
 // Initialise one cycle from the triangular displacement at release.
 for(let i=0;i<Math.min(data.length,lag+3);i++){
   const phase=tau*i/period
   let y=0
   for(let j=0;j<weights.length;j++)y+=weights[j]*Math.sin((j+1)*phase)
   data[i]=y*Math.exp(-fall*i/rate)
 }
 for(let i=lag+3;i<data.length;i++){
   const j=i-lag
   const a=data[j+1]+bend*(data[j]+data[j+2]-2*data[j+1])
   const b=data[j]+bend*(data[j-1]+data[j+1]-2*data[j])
   const c=data[j-1]+bend*(data[j-2]+data[j]-2*data[j-1])
   const d=data[j-2]+bend*(data[j-3]+data[j-1]-2*data[j-2])
   data[i]=(c0*a+c1*b+c2*c+c3*d)*loss
 }
 for(let i=0;i<data.length;i++)data[i]*=Math.min(1,i/(rate*attack))
}

// Damped modes use two samples of state per partial. Compute coefficients
// once per note so a chord does not need multiple sine calls per frame.
function mode(data,hz,level,fall){
 if(hz>=rate*.46)return
 const angle=tau*hz/rate,d=Math.exp(-fall/rate)
 const a=2*d*Math.cos(angle),b=d*d
 let older=0,last=level*d*Math.sin(angle)
 for(let i=1;i<data.length;i++){
   data[i]+=last
   const next=a*last-b*older
   older=last;last=next
 }
}
function pianoNote(data,f,decay){
 const stiffness=.00028*(f/260)**.45
 for(const [k,gain,extra] of [[1,.84,0],[1,.16,-1.45],[2,.29,2],[3,.19,7],[4,.105,13],[5,.072,20],[7,.055,32],[9,.026,41]]){
   mode(data,f*k*Math.sqrt(1+stiffness*(k*k-1)),gain,decay+extra)
 }
 // Brief soundboard response to the hammer, shared by every register.
 mode(data,184,.046,46)
 mode(data,436,.033,64)
}

// Let the air column settle before the brighter reed and lip harmonics
// open up. Slowly varying pressure colours the tone without bending pitch.
function windNote(data,f,style,fall,n){
 const reed=style===4,brass=style===7
 const rise=reed?32:brass?49:66
 const [a,b,c]=brass?[.4,.22,.115]:reed?[.23,.15,.058]:[.14,.33,.06]
 const norm=1/Math.sqrt(1+a*a+b*b+c*c)
 let state=15731+n*37+style,air=0
 for(let i=0;i<data.length;i++){
   const t=i/rate,x=tau*f*t
   // Seeded turbulence keeps short cached notes consistent when extended.
   state=(Math.imul(state,1664525)+1013904223)>>>0
   air+=.18*(state/2147483648-1-air)
   const pressure=1-Math.exp(-rise*t)
   const swell=1+.047*Math.sin(tau*(reed?4.7:5.3)*t)*Math.min(1,t*4)
   const edge=pressure*(.48+.52*Math.exp(-4*t))
   const harmonics=a*Math.sin(2*x)+b*Math.sin(3*x)+c*Math.sin(4*x)
   const breath=air*(.018+.12*(1-pressure))
   data[i]=norm*(Math.sin(x)+edge*harmonics+breath)*Math.sqrt(pressure)*swell*Math.exp(-fall*t)
 }
}

// Short, non-harmonic resonances sit behind the stick and wire noise.
// Let the open hats ring while keeping the closed strokes compact.
function metalNote(data,loose,brushed){
 const fall=loose?19:brushed?34:66
 const offset=1+.016*(Math.random()-.5)
 for(const [hz,level,damping] of [[3419,.048,1],[4187,.052,1.3],[5281,.065,.9],[6391,.054,1.1],[8137,.046,1.4],[9323,.033,1.6]]){
   mode(data,hz*offset,level*(loose?1.22:1),fall*damping)
 }
}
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
 const [second,third,fourth,brightness,mod,attack]=leadTone[style]
 const leadGain=1/Math.sqrt(1+second*second+third*third+fourth*fourth)
 const leadDecay=voice?fall:style===3?14:6
 const wind=part==='fill'&&(style===4||style===6||style===7)
 if(wind||(style===5&&(part==='keys'||part==='fill'))||(piano&&part==='keys')){
   if(wind)windNote(data,f,style,leadDecay,n)
   else if(piano&&part==='keys')pianoNote(data,f,decay)
   else plucked(data,f,part==='fill'?leadDecay:5.3,.006)
   for(let i=0;i<data.length;i++)data[i]*=Math.min(1,i/(rate*.003),(duration-i/rate)/.03)
   return data
 }
 if(part==='hat')metalNote(data,loose,brushed)
 if(part==='snare'&&style!==5){
   mode(data,bodyHz*1.63,ghost?.055:.12,39)
   mode(data,bodyHz*2.19,ghost?.03:.061,58)
 }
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
     y=data[i]+(ghost?.68:1)*wires*Math.exp(-(ghost?44:brushed?17:style>=9?28:22)*t)
       +(ghost?.22:style===3?.48:.35)*skin*Math.exp(-(ghost?52:26)*t)
     break
    }
    case 'hat':{
     y=data[i]+(loose?.78:.95)*high*Math.exp(-hatDecay*t)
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
     if(style===3)y=(.54*Math.sin(x)+.45*Math.sin(2*x)+.32*Math.sin(4*x)+.12*high)*Math.exp(-32*t)
     if(style>=9)y=Math.sin(x+.2*Math.sin(2*x))*Math.exp(-2*t)
     break
    case 'fill':{
     const bright=Math.exp(-brightness*t)
     const core=Math.sin(x+mod*bright*Math.sin(2*x))
     const colour=second*Math.sin(2*x)+third*Math.sin(3*x)+fourth*Math.sin(4*x)
     y=leadGain*(core+bright*colour)*Math.exp(-leadDecay*t)*Math.min(1,t/attack)
    }
     break
   }
   data[i]=y*Math.min(1,t/(part==='bass'?.013:.003),(duration-t)/.03)
 }
 return data
}
