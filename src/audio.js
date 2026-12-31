let listening=0
let jam=false,alt=false
let vary=true,drums,reshuffle=false
const leadHistory=[],rhythmHistory=[]
let bassFirst=true,keptPhrase=null
// Remember the contour after voicing, including any turns at the edge
// of the instrument range. Prefer a singable shape over repeated pitches.
function rememberCall(line,clock,rhythm){
 const notes=line.filter(Boolean)
 const moves=notes.map((e,i)=>i?Math.sign(e.n-notes[i-1].n):0)
 const score=notes.length+new Set(moves.filter(Boolean)).size*2
 if(keptPhrase&&keptPhrase.score>=score)return
 keptPhrase={score,clock,moves,anchor:notes[0].n,mirror:false,
   rhythm}
}
let bandReply=null,trade=null,idea=null,tradeAt=-1
function planTrade(){
 trade=null
 const offset=bar-tuneStart
 if(section===0&&!offset)keptPhrase=null
 // Protect the opening, the full reprise and the short solo breaks.
 if(!vary||selection!==-1||listening!==0||section===5||offset<4){
   idea=null
   tradeAt=-1
   return
 }
 if(offset===4){
   // Change the placement between performances, never during a phrase.
   tradeAt=bar+(jam&&spotlight(bar-1)?4:section===0||Math.random()<.5?0:4)
 }
 if(bar===tradeAt){
   if(section===4&&keptPhrase){
     idea={...keptPhrase,source:'recall'}
   }else{
     if(section===1)bassFirst=Math.random()<.5
     const source=(section===1)===bassFirst?'bass':'drums'
     const fromRhythm=section===1||section===2
     idea=(fromRhythm&&rhythmMotif(rhythmHistory,source,leadHistory.at(-1)?.n??65))
       ||inventMotif(leadHistory,bar,pool,tune)
   }
 }
 if(!idea)return
 // Occasionally recall the idea late in the section on fresh harmony.
 if(offset===13&&section%2===1&&Math.random()<.5){
   tradeAt=bar
   idea={...idea,mirror:!idea.mirror}
 }
 if(bar===tradeAt||bar===tradeAt+1)trade={motif:idea,answer:bar!==tradeAt,
   // Bring the phrase back on the accompanying instrument, then the lead.
   keys:idea.source==='recall'?bar===tradeAt:bar!==tradeAt}
}
// Use the four-bar space beside a trade. A busy line makes a quieter
// passage more likely. The second passage contrasts with the first.
let passage=null,firstDirection=null
function planPassage(){
 const offset=bar-tuneStart
 if(!offset&&section===0)firstDirection=null
 if(!vary||selection!==-1||listening!==0||![1,3].includes(section)){
   passage=null
   return
 }
 if(passage&&bar>=passage.start+4)passage=null
 if((offset!==4&&offset!==8)||bar===tradeAt)return
 const busy=leadHistory.filter(e=>e.bar>=bar-2).length>=6
 const contrast=section===3&&firstDirection!==null
 const quiet=contrast ? !firstDirection : Math.random()<(busy ? .72 : .32)
 if(section===1)firstDirection=quiet
 // Borrow a complete half-phrase. Preserve the current harmony and tempo.
 const options=pool.filter(id=>id&&id!==tune&&id!==theme)
 const line=options[Math.floor(Math.random()*options.length)]??tune
 passage={start:bar,quiet,line,half:Math.random()<.5?0:4}
}
function choose(requested){
 passage=firstDirection=null
 rhythmHistory.length=leadHistory.length=0
 keptPhrase=trade=idea=null
 tradeAt=-1
 bandReply=null
 chosen=requested
 origin=bar
 currentLoop=chosen
 reshuffle=false
}
let currentLoop=-1,chosen=0,origin=0
let style=2,ctx,master,bus,playing=false,manual=false,bar=0,slot=0,next=0,timer
const cache=new Map(), visuals=[]
// Capture the arrangement at schedule time. The canvas consumes it only
// when the downbeat is audible, even if the scheduler is a bar ahead.
let heardCue=null
function arrangementCue(unit){
 if(!vary||selection!==-1||listening!==0)return null
 // Snapshot the exchange now. The scheduler may already be playing the
 // next bar internally when the canvas receives this one.
 const exchange=trade?{
   id:trade.motif.clock??tradeAt,answer:trade.answer,keys:trade.keys,
   source:trade.motif.source,slots:trade.motif.rhythm.map(note=>note[0])
 }:null
 return {exchange,change:passage?(passage.quiet?-1:1):0,position:section*16+bar-tuneStart,seconds:unit*16,
   opening:tune===theme&&(section===0||section===5),melody:tune}
}
// Room amount and extra release in seconds. Faster grooves leave less tail.
const spaces=[
 [.17,.055], [.13,.09], [.24,.16], [.09,.04], [.25,.17],
 [.23,.13], [.19,.14], [.16,.09], [.12,.055], [.07,.045], [.08,.05]
]
let room,toneFilter,wet,melodic
const warmth=()=>Number($('warmth').value)/100
function adjustRoom(){
 if(!room)return
 const amount=warmth()
 wet.gain.setTargetAtTime(spaces[style][0]*amount*1.6,ctx.currentTime,.025)
 toneFilter.gain.setTargetAtTime(-6*amount,ctx.currentTime,.025)
}
$('warmth').oninput=adjustRoom
function setupRoom(){
 // A stereo impulse with a short pre-delay and darker, diffuse reflections.
 // It is used only as a filter, never played as a sound.
 const rate=ctx.sampleRate
 const impulse=ctx.createBuffer(2,Math.ceil(rate*1.25),rate)
 for(let channel=0;channel<2;channel++){
   const data=impulse.getChannelData(channel)
   let smoothed=0
   for(let i=Math.floor(.017*rate);i<data.length;i++){
     smoothed+=.32*(Math.random()*2-1-smoothed)
     data[i]=smoothed*Math.exp(-5.4*i/rate)
   }
 }
 room=ctx.createConvolver()
 room.buffer=impulse
 wet=ctx.createGain()
 wet.gain.value=0
 const cut=ctx.createBiquadFilter()
 cut.type='highpass'
 cut.frequency.value=240
 room.connect(cut).connect(wet).connect(master)
 toneFilter=ctx.createBiquadFilter()
 toneFilter.type='highshelf'
 toneFilter.frequency.value=1800
 toneFilter.connect(room)
 toneFilter.connect(master)
 adjustRoom()
}
// Shared across notes for one transport run. Keep kick, snare and bass centred.
// Equal-power panning of a mono source needs compensation near the centre
// to match the old mono-to-stereo duplication when summed on a phone.
let seats={}
function seat(target,pan){
 if(!ctx.createStereoPanner)return target
 const position=ctx.createStereoPanner(),trim=ctx.createGain()
 position.pan.value=pan
 trim.gain.value=Math.SQRT2/Math.cos(pan*Math.PI/4)
 position.connect(trim).connect(target)
 return position
}
function placeBand(){
 const width=players[playerId].width
 seats={keys:seat(melodic,-.18*width),fill:seat(melodic,.22*width),hat:seat(bus,.12*width)}
}
// Accents follow the groove and four-bar phrase. Give every note in a
// chord the same touch, without extra random draws or timing changes.
function touchFor(part,style,bar,slot,level){
 const phrase=[.12,0,.18,-.16][bar%4]
 const offbeat=style===0||style===3||style===5
 const accent=slot%4===(offbeat?2:0)
 if(part==='fill')return Math.max(-1,Math.min(1,(level-.13)*12+phrase+(accent?.25:-.12)))
 if(part==='keys'||part==='bass')return phrase+(accent?.52:slot%2?-.7:-.32)
 return 0
}
// A slightly open hat on selected offbeats. Keep the next subdivision clear.
function articulation(event,style,bar,slot){
 if(event.part==='snare'&&event.ghostStroke)return 'ghost'
 if(event.part!=='hat')return 'normal'
 const opening=[14,14,14,6,14,10,14,6,6,14,6][style]
 const due=style===8||style===7||bar%2===1
 return due&&slot===opening?'loose':'normal'
}
// Prepare once before the transport starts. Never decode in the scheduler.
let acousticKit=null
function pcmBuffer(encoded,hz,scale){
 const bytes=atob(encoded),data=new Float32Array(bytes.length/2)
 for(let i=0;i<data.length;i++){
   const word=bytes.charCodeAt(2*i)|(bytes.charCodeAt(2*i+1)<<8)
   data[i]=(word<<16>>16)/scale
 }
 const buffer=ctx.createBuffer(1,data.length,hz)
 buffer.copyToChannel(data,0)
 return buffer
}
let uprightBank=null
function loadUpright(){
 try{
   uprightBank=uprightPCM.map(([hz,encoded])=>({hz,buffer:pcmBuffer(encoded,12000,16384)}))
 }catch{
   uprightBank=null
 }
}
function uprightNote(n,style){
 if(!uprightBank||!(style===2||style===5||style===7))return null
 return pitchedTake(uprightBank,n)
}
let pianoBank=null
function loadPiano(){
 try{
   pianoBank=pianoPCM.map(([hz,encoded])=>({hz,buffer:pcmBuffer(encoded,16000,16384)}))
 }catch{
   pianoBank=null
 }
}
function recordedPiano(part,n,style){
 if(!pianoBank||!(style===2||style===6||style===7))return null
 if(part!=='keys'&&!(part==='fill'&&style===2))return null
 return pitchedTake(pianoBank,n)
}
let guitarBank=null
function loadGuitar(){
 try{
   guitarBank=guitarPCM.map(([hz,encoded])=>({hz,buffer:pcmBuffer(encoded,16000,16384)}))
 }catch{
   guitarBank=null
 }
}
function recordedGuitar(part,n,style){
 if(!guitarBank||style!==5)return null
 if(part!=='keys'&&part!=='fill')return null
 return pitchedTake(guitarBank,n)
}
// Use recorded parts where available. Leave the electronic subs intact.
const bandParts={
 electricPiano:{1:'both',4:'keys'},
 electricGuitar:{0:'keys',3:'both',6:'fill',8:'both'},
 trumpet:{7:'fill'},
 clarinet:{4:'fill'},
 electricBass:{0:'bass',1:'bass',3:'bass',4:'bass',6:'bass',8:'bass'}
}
const bandBanks=new Map()
function loadBand(){
 const banks={electricPiano:electricPianoPCM,electricGuitar:electricGuitarPCM,
   electricBass:electricBassPCM,trumpet:trumpetPCM,clarinet:clarinetPCM}
 for(const [name,bank] of Object.entries(banks)){
   try{
     bandBanks.set(name,bank.map(([hz,data])=>({hz,buffer:pcmBuffer(data,16000,16384)})))
   }catch{
     bandBanks.delete(name)
   }
 }
}
function bandNote(part,n,style){
 for(const [name,bank] of bandBanks){
   const role=bandParts[name][style]
   if(role!==part&&!(role==='both'&&(part==='keys'||part==='fill')))continue
   // Cover occasional high fills and bass octaves without switching to
   // synthesis in the middle of a phrase. Match the brief Funk chops.
   const take=pitchedTake(bank,n,1.61)
   if(take&&name==='electricGuitar')take.trim=part==='fill'?1.16:style===3?.53:.9
   if(take&&name==='electricBass')take.electric=true
   return take
 }
 return null
}
function pitchedTake(bank,n,maxSpeed=1.34){
 const hz=440*2**((n-69)/12)
 // Nearest take in semitones, using measured pitch instead of file names.
 const take=bank.reduce((a,b)=>hz*hz>a.hz*b.hz?b:a)
 const speed=hz/take.hz
 return speed>=.75&&speed<=maxSpeed?{buffer:take.buffer,speed}:null
}
function loadKit(){
 try{
   const ready={}
   for(const [name,takes] of Object.entries(kitPCM)){
     const buffers=takes.map(encoded=>pcmBuffer(encoded,rate,32768))
     ready[name]={buffers,next:0}
   }
   acousticKit=ready
 }catch{
   acousticKit=null
 }
}
function recordedHit(part,stroke,style,slot){
 if(!acousticKit)return null
 let name=part
 if(part==='snare')name=stroke==='ghost'?'ghost':style===5?'stick':'snare'
 if(part==='hat'){
   const jazz=style===2||style===7
   name=stroke==='loose'?'loose':jazz&&slot%4===0?'ride':'hat'
 }
 const pool=acousticKit[name]
 return pool.buffers[pool.next++%pool.buffers.length]
}
function prepareNote(event,unit){
 const {part,n}=event
 const stroke=articulation(event,style,bar,slot)
 const profile=players[playerId]
 // Keep sustained sub notes in Jungle and D&B. Vary their attack instead.
 const gate=part==='bass'&&style<9?profile.bass:part==='keys'?profile.gate:1
 const length=stroke==='loose'?Math.min(1,.96*profile.hat):event.length*gate
 const pitchedPart=part==='keys'||part==='fill'||part==='bass'
 const accent=touchFor(part,style,bar,slot,event.gain)
 const touch=pitchedPart?Math.max(-1,Math.min(1,accent+profile.tone)):accent
 const level=part==='hat'||stroke==='ghost'?profile.hat:1
 const gain=event.gain*level*(1+touch*(style>=9&&part==='bass'?.025:.085))
 const variant=part==='snare'||part==='hat'?Math.floor(Math.random()*4):0
 if(part==='bass'){
   const take=uprightNote(n,style)||bandNote(part,n,style)
   if(take)return {part,n,length,touch,gain,attack:take.electric?event.attack:0,amount:0,tail:0,...take,delay:event.delay||0}
 }
 if(!pitchedPart){
   const buffer=recordedHit(part,stroke,style,slot)
   // Keep the natural decay independent of the grid, including ride tails.
   if(buffer)return {part,n,length:buffer.duration/unit,touch,gain,amount:0,tail:0,buffer,delay:event.delay||0}
 }
 const wind=event.voice==='trumpet'||event.voice==='clarinet'
 const voice=part==='fill'?(event.voice?1:tune):0
 const pianoSolo=event.voice==='piano'&&style!==2
 const epSolo=event.voice==='electricPiano'
 const timbre=pianoSolo?2:epSolo?1:wind?(event.voice==='trumpet'?7:4):style
 const sourcePart=pianoSolo?'keys':part
 const id=[timbre,sourcePart,n,variant,voice,stroke].join('/')
 const pitched=part==='keys'||part==='fill'
 const amount=pitched?warmth():0
 const tail=amount*spaces[style][1]*Math.min(1,unit/.125)
 let take
 if(wind||epSolo)take=bandNote('fill',n,timbre)
 else if(pianoSolo)take=recordedPiano('fill',n,2)
 else if(pitched)take=bandNote(part,n,style)||(style===5?recordedGuitar(part,n,style):recordedPiano(part,n,style))
 if(take)return {part,n,length,touch,gain:gain*(take.trim||1),amount,tail,...take,delay:event.delay||0}
 const seconds=length*unit+tail
 // Cache only audible portions of long samples. Round up for reuse across
 // small tempo changes. Preserve the natural envelope of the full note.
 const limit=pitched||part==='bass'?Math.ceil(seconds*8)/8:Infinity
 let entry=cache.get(id)
 if(!entry||entry.limit<limit){
   const data=sample(sourcePart,n,timbre,voice,stroke,limit)
   const buffer=ctx.createBuffer(1,data.length,rate)
   buffer.copyToChannel(data,0)
   if(!entry&&cache.size>=160)cache.delete(cache.keys().next().value)
   entry={buffer,limit:buffer.duration<limit?Infinity:limit}
   cache.set(id,entry)
 }
 return {part,n,length,touch,gain,amount,tail,buffer:entry.buffer,delay:event.delay||0}
}
function playNote(note,time,unit){
 const {part,n,length,touch,gain,amount,tail,buffer}=note
 const source=ctx.createBufferSource(),env=ctx.createGain()
 source.buffer=buffer
 if(note.speed)source.playbackRate.value=note.speed
 const end=time+Math.min(source.buffer.duration/(note.speed||1),length*unit+tail)
 const fade=Math.min(.055+tail*1.5,(end-time)*.65,length*unit*.35+tail)
 const attack=note.attack||(amount?.003+.014*amount:0)
 env.gain.setValueAtTime(attack?0:gain,time)
 if(attack)env.gain.linearRampToValueAtTime(gain,Math.min(time+attack,end-fade))
 env.gain.setValueAtTime(gain,end-fade)
 env.gain.linearRampToValueAtTime(0,end)
 if(touch){
   // Shape the attack only. Set the shelf above the fundamental so the
   // sub bass stays stable while the upper harmonics speak more clearly.
   const colour=ctx.createBiquadFilter()
   colour.type='highshelf'
   colour.frequency.value=440*2**((n-69)/12)*1.65
   colour.gain.setValueAtTime(touch*(style>=9?4:3),time)
   colour.gain.linearRampToValueAtTime(0,Math.min(end,time+.14))
   source.connect(colour).connect(env)
 }else source.connect(env)
 env.connect(seats[part]||bus)
 source.start(time);source.stop(end)
}
function scheduleSong(song,unit){
 const b=bar%song.bars.length
 const events=songEvents(songId,b,slot)
 const notes=events.map(e=>prepareNote(e,unit))
 if(next<ctx.currentTime+.012)next=ctx.currentTime+.012
 const feel=song.feel??(song.steps===16?.37:0)
 const time=next+unit*(style===1||style===9?slot%2:slot%4===2?1:0)*feel
 for(const note of notes)playNote(note,time+note.delay,unit)
 const cue={arc:song.bars[b].arc,steps:song.steps,position:b,seconds:unit*song.steps,opening:b===0||b===32,melody:song.steps===12?3:8}
 if(!slot||events.length)visuals.push({time,events,slot,c:b%4,page:Math.floor(b/4),cue})
 next+=unit
 if(++slot===song.steps){slot=0;bar++}
}
function schedule(until){
 const unit=15/Number($('tempo').value)
 if(next<ctx.currentTime-.05)next=ctx.currentTime+.03
 while(next<(until??ctx.currentTime+.14)){

   if(songId){scheduleSong(songs[songId],unit);continue}
   // Apply a new pattern on the next downbeat, preserving the drum clock.
   if(slot===0){
     const requested=Number($('loop').value)
     if(requested!==chosen||reshuffle)choose(requested)
     chooseTune(Number($('melody').value),bar)
     vary=$('arrangement').value!=='classic'
     listening=$('listen').selectedIndex
     jam=$('arrangement').value==='jam'&&listening===0
     const rhythm=$('rhythm').selectedIndex
     alt=rhythm===1||(rhythm===2&&Math.floor(bar/4)%2===1)
     planTrade()
     planPassage()
     if(passage&&!passage.quiet&&rhythm===2)alt=!alt
     drums=drumBar(style,bar-origin,alt)
     rhythmHistory.length=0
     bandReply=vary&&listening===0&&!(jam&&spotlight(bar))?replyFor(bar,leadHistory.slice(-2)):null
   }
   const localBar=bar-origin
   const leadBar=passage?passage.half+bar-passage.start:bar-tuneStart
   const band=pattern(style,localBar,slot,Number($('key').value),currentLoop,drums,vary,alt,jam,bar,passage?.line??tune,leadBar,players[playerId],bandReply,trade)
   if(!slot&&trade&&!trade.answer&&section<3)rememberCall(trade.line,bar,trade.motif.rhythm)
   const evolving=vary&&selection===-1&&listening===0&&!(jam&&spotlight(bar))
   const arranged=passage?shapePassage(band,passage,bar,slot):band
   const mix=evolving?shapeBand(arranged,section*16+bar-tuneStart,slot):band
   const events=listening===0?mix:band.filter(e=>(e.part==='fill')===(listening===1))
   if(evolving&&section>=1&&section<=2){
     for(const e of events)if(e.part==='bass'||e.part==='kick'||e.part==='snare'||e.part==='hat'){
       rhythmHistory.push({at:slot,part:e.part,n:e.n,ghostStroke:e.ghostStroke})
     }
   }
   for(const e of events)if(e.part==='fill'){
     leadHistory.push({bar,n:e.n})
     if(leadHistory.length>12)leadHistory.shift()
   }
   // Prepare the entire hit before assigning times. A cold cache must
   // never split a chord or leave the artwork on the old clock.
   const notes=events.map(e=>prepareNote(e,unit))
   if(next<ctx.currentTime+.012)next=ctx.currentTime+.012
   const time=next+(onset(style,slot)-slot)*unit
   for(const note of notes)playNote(note,time+note.delay,unit)
   if(events.length||slot===0)visuals.push({time,events,tune,cue:slot===0?arrangementCue(unit):null,c:localBar%4,slot,page:Math.floor(localBar/4),loop:currentLoop,spot:jam&&spotlight(bar),pass:vary?Math.floor(localBar/4)%4:-1})
   next+=unit
   if(++slot===16){slot=0;bar++}
 }
}
// Complete the current beat on the old clock. Keep one extra beat of
// harmony for the crossfade, while the drum and bass buses trade places.
let handoff=0,bandStart=0
function finishBeat(){
 handoff=0
 if(!ctx||!playing||ctx.state!=='running')return
 const now=ctx.currentTime,unit=15/Number($('tempo').value)
 if(bandStart>now){
   // During a pending switch only the last choice should be heard.
   handoff=bandStart
   return
 }
 if(next<now-.05)next=now+.03
 handoff=next+((4-slot%4)%4)*unit
 if(handoff<now+.065)handoff+=4*unit
 schedule(handoff+4*unit-.001)
}
function fadeOut(node,now,start,end){
 const gain=node.gain
 if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(start)
 else{
   const level=gain.value
   gain.cancelScheduledValues(now)
   gain.setValueAtTime(level,start)
 }
 gain.linearRampToValueAtTime(0,end)
}
function restart(){
 if(!ctx)return
 const now=ctx.currentTime
 const mixing=playing&&handoff>0
 const start=mixing?Math.max(handoff,now+.025):now+.065
 const overlap=Math.min(.68,60/Number($('tempo').value))
 if(bus){
   const discard=!mixing||bandStart>now
   if(discard){
     fadeOut(bus,now,now,now+.012)
     fadeOut(melodic,now,now,now+.012)
   }else{
     fadeOut(bus,now,Math.max(now,start-.09),start)
     fadeOut(melodic,now,Math.max(now,start-.2),start+overlap)
   }
 }
 bus=ctx.createGain();bus.connect(master)
 melodic=ctx.createGain()
 melodic.connect(toneFilter)
 if(mixing){
   bus.gain.setValueAtTime(.8,start)
   bus.gain.linearRampToValueAtTime(1,start+.12)
   melodic.gain.setValueAtTime(.28,start)
   melodic.gain.linearRampToValueAtTime(1,start+overlap)
 }
 placeBand()
 adjustRoom()
 slot=bar=0;beginCycle(0);next=bandStart=start;handoff=0
 visuals.length=0;effects.length=0;heardCue=null
 if(playing)schedule()
}
