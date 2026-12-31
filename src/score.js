const $=id=>document.getElementById(id)
const tau=2*Math.PI, rate=24000
const names='C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ')
// Degree, then chord tone. Keep the original close voicings and bass octave.
const roots=[0,2,4,5,7,9]
const voicing=[[60,64,67,71],[62,65,69,72],[59,64,67,62],
 [60,65,69,64],[59,62,67,65],[60,64,69,67]]
const loops=[
 ['Sunshine',[1,4,5,4]],
 ['Homecoming',[1,4,5,1]],
 ['Turnaround',[1,6,2,5]],
 ['City lights',[2,5,1,1]],
 ['Old school',[1,6,4,5]],
 ['Daydream',[4,5,3,6]],
 ['Original',[1,5,6,4]],
 // I – II – IV – V. Raise the third of ii, then let it fall into IV.
 ['Daylight',[1,2,4,5],true]
]
function chordLabel(degree,key,style,majorOnly=false){
 const tonic=(key+12)%12
 const letters='CDEFGAB'
 const letter=(letters.indexOf(names[tonic][0])+degree-1)%7
 const diff=(tonic+roots[degree-1]-[0,2,4,5,7,9,11][letter]+12)%12
 const quality=!majorOnly&&[2,3,6].includes(degree)?'m':''
 return letters[letter]+(diff===11?'♭':diff===1?'♯':'')+quality+
   (!majorOnly&&[2,4,5,7].includes(style)?([1,4].includes(degree)?'maj7':'7'):'')
}
// Style-specific charts supplement the eight shared progressions.
const charts={
 3:{name:'Pocket',degrees:[1,1,1,1],suffix:['9','9','9','9'],
    notes:[[58,62,64],[58,62,64],[58,62,64],[58,62,64]]},
 5:{name:'Lagoon',degrees:[1,6,2,5,3,6,2,5],
    suffix:['maj9','m7','m9','13','m7','7','m9','13'],
    notes:[[59,62,64,67],[57,60,64,67],[60,64,65,69],[59,62,64,65],
           [59,62,64,67],[57,61,64,67],[60,64,65,69],[59,62,64,65]]},
 7:{name:'Stroll',degrees:[1,6,2,5],suffix:['6','7','m7','7'],
    notes:[[57,60,64,67],[57,61,64,67],[57,60,62,65],[59,62,65,67]]}
}
function lowerBass(n){
 while(n>37)n-=12
 return n
}
function rhythmSection(style,bar,alt,root,third,nextRoot){
 // Anchor beat one and leave room for the backbeat. A short turnaround
 // answers the repeated riff at the end of the four-bar vamp.
 if(style===3){
   const riff=alt?[[0,0,2.7],[3,12,.8],[6,7,1.3],[10,0,1.6]]:
     [[0,0,3.3],[6,7,1.2],[8,12,1.3],[10,0,1.5]]
   if(bar%4===3)riff.push([13,7,.85],[15,third,.75])
   return riff
 }
 if(style===5)return [[0,0,5.7],[6,0,1.45],[8,7,5.7],[14,7,1.45]]
 if(style===7){
   let target=nextRoot-root
   while(target<1)target+=12
   return [[0,0,3.98],[4,bar%2?7:third,3.98],[8,bar%2?third:7,3.98],[12,target-1,3.98]]
 }
 if(style>=9)return alt?[[0,0,6],[7,7,3],[10,0,5.9]]:[[0,0,9.7],[10,bar%2?7:0,5.8]]
}
const styles=[
 {bpm:76,swing:0,colors:['#a7f8ad','#ffcd63','#ff795f','#64e8dc'],glow:'#163c39',
  kick:[8],snare:[8],hat:[0,2,4,6,8,10,12,14],keys:[2,6,10,14],bass:[[0,0,3],[5,7,2],[8,0,4],[14,12,1.5]]},
 {bpm:86,swing:.16,colors:['#f6abdb','#a499ff','#ff825e','#78cbff'],glow:'#392248',
  kick:[0,6,10],snare:[4,12],hat:[0,2,3,6,8,10,14],keys:[0,7,10],bass:[[0,0,5],[6,12,1.7],[10,0,5]]},
 {bpm:112,swing:0,colors:['#ffce74','#ff8169','#96c8ff','#ed93d4'],glow:'#49302d',
  kick:[0,8],snare:[4,12],hat:[0,4,6,8,12,14],keys:[0,6,12],bass:[[0,0,3.8],[4,4,3.7],[8,7,3.8],[12,12,3.6]]}
]
const eight=[0,2,4,6,8,10,12,14],four=[0,4,8,12],back=[4,12]
const addStyle=(bpm,swing,kick,snare,hat,keys,bass,palette,glow)=>{
 styles.push({bpm,swing,kick,snare,hat,keys,bass,colors:palette.split(' ').map(c=>'#'+c),glow:'#'+glow})
}
addStyle(98,.035,[0,6,8,10],back,eight,[2,7,11,14],
 [[0,0,2],[3,12,1],[6,7,1.6],[9,0,2],[13,12,1.6]],'abff6b ffac50 fc6090 69eabc','303e18')
addStyle(78,.13,[0,6,8],back,eight,[0,5,10],
 [[0,0,5],[6,4,1.8],[8,7,4],[13,12,2]],'ffab84 ff617d eebc59 ab8cff','50253a')
addStyle(118,0,[0,6,8,14],[3,9],eight,[0,3,6,10,12],
 [[0,0,5.6],[8,7,5.6]],'7be5cc f9d273 ff8860 78caff','163f48')
addStyle(82,0,[0,8],back,eight,[0,6,8,14],
 [[0,0,3.8],[4,4,3.8],[8,7,3.8],[12,4,3.8]],'94caff 88ecef af9dfe eaba7e','192d52')
addStyle(148,0,four,back,[0,4,6,8,12,14],[2,8,14],
 [[0,0,3.8],[4,4,3.8],[8,7,3.8],[12,12,3.8]],'ffad76 ffd45a f98e93 74d6fd','452c27')
addStyle(118,0,four,back,eight,[2,6,10,14],
 eight.map(s=>[s,s%4?12:0,1.65]),'ff82cd 7bf8ff 9877ff ffd351','47224f')
addStyle(164,.075,[0,3,10],[4,7,12,15],[...eight,1,7,13],[0,10],
 [[0,0,6],[7,7,2],[10,0,5]],'bef973 66f7cb fbb14b 76bfff','183c31')
addStyle(174,0,[0,10],back,eight,[0,6],
 [[0,0,9],[10,7,5]],'6bf1ff 9682ff ff709b d3fa70','1d2757')
// Second groove for each style, with separate chord accents and drum placements.
const alternate=[
 [[0,8],[8],[2,6,14]],[[0,3,9,14],back,[0,6,13]],[[0,6,12],back,[2,8,14]],
 [[0,2,6,11,14],back,[0,5,7,10,15]],[[0,7,10],back,[0,7,12]],
 [[0,6,8,14],[2,8,11],[0,4,7,10,14]],[[0,6,8],back,[0,4,10]],
 [[0,8],back,[0,6,10,12]],[four,back,[2,5,10,13]],
 [[0,6,9,14],[4,10,12],[2,8,14]],[[0,7,10],back,[0,10,14]]
]
// Keep breaks on phrase endings, independent of pattern changes.
const spots={15:'No drums',35:'Keys solo',51:'Bass solo',75:'Drum solo',91:'Melody solo'}
const spotlight=bar=>spots[bar%96]
function jamEvents(events,spot,s,tones,key,root,third){
 if(!spot)return events
 if(spot==='No drums')return events.filter(e=>!['hat','snare','kick'].includes(e.part))
 if(spot==='Drum solo'){
   const hits=events.filter(e=>['kick','snare','hat'].includes(e.part))
   for(const [at,part,gain] of [[0,'kick',.55],[3,'snare',.19],[6,'kick',.4],[9,'snare',.24],[11,'snare',.14],[13,'snare',.17],[14,'kick',.46],[15,'snare',.3]]){
     if(s===at&&!hits.some(e=>e.part===part))hits.push({part,n:0,length:.8,gain})
   }
   return hits
 }
 if(spot==='Keys solo'){
   if(s===0||s===12)return tones.slice(0,3).map(n=>({part:'keys',n:n+key,length:3.6,gain:.23}))
   const i=[4,6,8,10].indexOf(s)
   return i<0?[]:[{part:'keys',n:tones[[0,1,2,1][i]]+key+12,length:1.9,gain:.23}]
 }
 const bass=spot==='Bass solo'
 const i=[0,3,6,8,10,14].indexOf(s)
 if(i<0)return []
 const n=bass?root+[0,7,12,7,third,0][i]:tones[[0,1,2,1,0,2][i]]+key+12
 return [{part:bass?'bass':'fill',n,length:1.95,gain:bass?.56:.16}]
}

// Decide the drummer's phrasing once per bar. Keep the main backbeat steady.
function drumBar(style,bar,alt=false){
 const p=styles[style],end=bar%4===3
 const [kicks,snares]=alt?alternate[style]:[p.kick,p.snare]
 const light=bar%4===0||Math.random()<.25
 const hats=style===7||style===3?p.hat:p.hat.filter(s=>s%4===0||(!light&&Math.random()>.18))
 const kick=kicks.filter(s=>style!==1||s!==6||!light)
 if(style===1&&!light&&Math.random()<.3)kick.push(15)
 const ghost=end&&Math.random()<.6?14:!light&&Math.random()<.23?10:-1
 const hits=Array.from({length:16},()=>[])
 function hit(part,s,length,level,ghostStroke=false){
   const touch=(style===3&&part==="kick"?(s===0?1.15:.72):1)*(.89+.18*Math.random())*(style===5?.55:style===7&&part!=='hat'?.38:style>=9&&part==='hat'?.58:1)
   const delay=part==='kick'?0:part==='snare'?.006+Math.random()*.006:Math.random()*.008
   // Mark ghost strokes before style-specific gain scaling. Quiet Swing
   // backbeats should still have a full snare sound.
   hits[s].push({part,n:0,length,gain:level*touch,delay,ghostStroke})
 }
 for(const s of kick)hit('kick',s,.9,(style===2?.37:.76)*(s===15?.54:1))
 for(const s of snares)hit('snare',s,.85,(style===1?.46:.31)*(light?.82:1))
 if(ghost>=0&&!snares.includes(ghost))hit('snare',ghost,.52,.095,true)
 for(const s of hats)if(s!==ghost)hit('hat',s,.48,s%4?.126:s%8?.115:.084)
 return hits
}

// Four passes through the same harmony: state, answer, contrast, reprise.
// Pairs are sixteenth-note positions and indices into the current chord voicing.
const passes=['Theme','Answer','Bass break','Return']
const question=[[2,0],[6,1],[10,2]]
const reply=[[0,2],[6,1],[12,0]]
const lines=[
 [question,[[4,1],[10,0]],question,reply],
 [question,reply,[[2,1],[6,2],[10,1]],[[4,0],[8,1],[14,2]]],
 [[],[[10,1],[14,0]],[],[[8,0],[10,1],[14,2]]],
 [question,[[4,1],[10,0]],question,[[0,2],[6,1],[10,0],[14,1]]]
]
// [sixteenth, semitones above the key centre, duration in sixteenths].
// The line keeps its own register and rhythm across chord changes.
const melodyNames=['Original','Long Way Home','Side Street','Lanterns','Kite','Blue Hour','Mango','Velvet','Brass Buttons','Tidepool','Night Train']
const melodies=[
 null,
 [
  [[0,4,6],[6,2,2],[8,0,7]],
  [[2,2,4],[6,4,2],[8,9,6]],
  [[0,7,3],[3,5,3],[6,4,2],[8,2,3],[12,0,4]],
  [[0,-3,6],[8,-1,7]],
  [[0,0,8],[10,2,2],[12,4,4]],
  [[0,9,6],[6,7,2],[8,4,6]],
  [[2,5,4],[6,4,2],[8,2,4],[12,0,3]],
  [[0,-1,5],[6,2,3],[10,0,6]]
 ],
 [
  [[3,7,1],[5,7,1],[7,9,2],[11,4,2],[14,2,1]],
  [[0,2,2],[6,9,2],[9,9,1],[11,7,2]],
  [[3,7,1],[5,7,1],[7,9,2],[11,0,3]],
  [[2,2,2],[5,4,1],[7,2,2],[12,-1,3]],
  [[0,0,2],[3,7,1],[5,7,1],[7,9,2],[11,4,3]],
  [[6,2,2],[9,4,1],[11,9,2],[14,7,1]],
  [[0,5,2],[3,5,1],[6,4,2],[10,0,2]],
  [[3,2,1],[5,2,1],[7,4,2],[10,-1,2],[14,0,2]]
 ],
 [
  [[6,-3,4],[12,2,4]],
  [[0,2,8]],
  [[6,-3,4],[12,0,4]],
  [[0,-5,9],[12,-1,2]],
  [[0,0,4],[6,-3,4],[12,2,4]],
  [[0,4,8]],
  [[4,7,6],[12,5,3]],
  [[2,2,8]]
 ],
 [
  [[0,0,2],[2,2,2],[4,4,3],[10,9,4]],
  [[0,9,3],[4,7,2],[6,4,2],[10,2,5]],
  [[0,0,2],[2,2,2],[4,4,2],[6,5,2],[8,7,6]],
  [[4,9,2],[6,7,2],[8,2,6]],
  [[0,4,2],[2,7,2],[4,9,3],[10,12,4]],
  [[0,9,3],[4,7,2],[6,6,2],[8,4,4]],
  [[0,5,2],[2,4,2],[4,2,3],[10,0,4]],
  [[0,2,3],[4,-1,3],[8,0,7]]
 ],
 // Blue Hour: a late entrance and a long answer across the bar.
 [
  [[6,4,2],[8,7,5],[14,9,2]],
  [[0,7,4],[6,4,2],[8,2,6]],
  [[2,0,2],[4,2,3],[8,4,2],[10,5,4]],
  [[0,2,9],[12,-1,3]],
  [[6,4,2],[8,7,4],[12,11,2],[14,12,2]],
  [[0,9,6],[8,7,2],[10,4,3]],
  [[2,5,4],[6,4,2],[8,2,4],[14,-1,2]],
  [[0,0,10]]
 ],
 // Mango: short calls in the gaps between offbeat chords.
 [
  [[0,7,2],[4,4,2],[11,2,1],[12,4,2]],
  [[4,2,3],[12,-3,3]],
  [[0,0,2],[4,4,2],[11,5,1],[12,7,2]],
  [[3,4,1],[4,2,4]],
  [[0,7,2],[4,4,2],[8,9,2],[12,7,3]],
  [[4,2,3],[8,0,2],[12,-3,2]],
  [[0,0,3],[7,2,1],[8,4,2],[12,2,2]],
  [[4,0,5],[12,-1,2]]
 ],
 // Velvet: low, spacious phrases.
 [
  [[0,-5,7],[9,-3,2],[11,0,4]],
  [[3,2,6],[12,4,4]],
  [[0,5,8],[10,4,2],[12,0,4]],
  [[4,-1,8]],
  [[0,-5,6],[8,-3,3],[11,0,4]],
  [[3,4,5],[9,2,3],[12,-3,3]],
  [[0,0,7],[10,2,4]],
  [[2,-1,3],[5,0,9]]
 ],
 // Brass Buttons: repeated stabs and rests.
 [
  [[0,4,1],[3,4,1],[6,7,2],[13,0,2]],
  [[5,2,1],[7,2,1],[10,4,2]],
  [[0,4,1],[3,4,1],[6,7,2],[9,9,1],[13,7,2]],
  [[4,2,2],[10,0,3]],
  [[0,7,1],[3,7,1],[6,4,2],[13,0,2]],
  [[5,2,1],[7,2,1],[10,4,2],[14,7,1]],
  [[1,9,2],[6,7,2],[10,4,2]],
  [[0,2,2],[3,2,1],[6,0,4]]
 ],
 // Tidepool: a two-bar phrase with shifting accents.
 [
  [[2,9,4],[7,7,3],[11,4,4]],
  [[3,2,4],[8,4,5]],
  [[0,7,3],[5,5,4],[11,0,4]],
  [[3,2,8]],
  [[2,9,4],[7,7,3],[11,12,4]],
  [[3,9,4],[8,7,3],[13,4,2]],
  [[0,5,3],[5,4,4],[11,2,4]],
  [[3,0,8]]
 ],
 // Night Train: a half-time hook above faster drums.
 [
  [[0,0,6],[8,7,6]],
  [[6,4,2],[8,2,7]],
  [[0,0,6],[8,9,6]],
  [[0,7,4],[8,2,6]],
  [[0,0,6],[8,7,4],[14,9,2]],
  [[0,4,6],[8,2,7]],
  [[0,5,8],[10,4,4]],
  [[0,2,4],[6,-1,2],[8,0,7]]
 ]
]
function playLine(id,bar,pass,s,tones,key,style,add){
 const measure=bar%8
 const phrase=melodies[id][measure]
 for(const [at,offset,len] of phrase){
   if(s!==at)continue
   let note=72+key+offset
   // Keep passing tones. Resolve a sustained semitone clash with a
   // chord's third or seventh by moving to the adjacent chord tone.
   const close=tones.map(n=>(n+key-note+120)%12)
   if(len>=3&&!close.includes(0)){
     if(close.includes(11))note--
     else if(close.includes(1))note++
   }
   if([3,5,9,10].includes(style))note-=12
   const level=pass===2?.129:.172
   // Shape the existing eight-bar phrase. Release the last note of each
   // half early, keeping its onset, pitch and the next downbeat intact.
   const ending=measure%4===3&&phrase.at(-1)[0]===at
   const short=len<=2
   const gate=ending?.79:short&&[0,3,7,8].includes(style)?.81:.93
   const contour=[.94,1,1.05,.96,.98,1.04,1.07,.91][measure]
   add('fill',note,len*gate,level*(short?.84:1)*contour)
 }
}
// Score a lead against the actual groove. Prefer space between the keys and
// lead, and fewer attacks per bar when the tempo or drum density is high.
function rankTunes(st,bpm,rhythm,loop){
 const p=styles[st]
 const empty=Array.from({length:16},()=>[])
 const target=Math.min(4,310/bpm)*Math.min(1,14/(p.hat.length+p.kick.length+p.snare.length))
 const scores=melodyNames.map((name,id)=>{
   let hits=0,overlap=0,short=0,clashes=0
   for(let b=0;b<8;b++){
     const alt=rhythm===1||(rhythm===2&&b>=4)
     const harmony=loop===-3?charts[st].degrees:loops[loop][1]
     const root=roots[harmony[b%harmony.length]-1]
     for(let s=0;s<16;s++){
       const notes=pattern(st,b,s,0,loop,empty,true,alt,false,b,id)
       const note=notes.find(n=>n.part==='fill')
       if(!note)continue
       hits++
       if(notes.some(n=>n.part==='keys'))overlap++
       if(note.length*15/bpm<.23)short++
       if(note.length>=2.5&&[1,6].includes((note.n-root+12)%12))clashes++
     }
   }
   let cost=Math.abs(hits/8-target)+(.85*overlap+.6*short+2*clashes)/Math.max(1,hits)
   // Keep the listening feedback about Side Street as one explicit preference.
   if(name==='Side Street')cost+=st===0?-5:st===2?5:0
   return {id,cost}
 })
 return scores.sort((a,b)=>a.cost-b.cost).slice(0,5).map(x=>x.id)
}
let pool=[],rankKey=''
function updatePool(){
 const bpm=Number($('tempo').value),rhythm=$('rhythm').selectedIndex
 const loop=Number($('loop').value)
 const chart=loop===-3||loop>=0?loop:currentLoop>=0?currentLoop:7
 const k=[style,bpm,rhythm,chart].join('/')
 if(k===rankKey)return
 rankKey=k
 pool=rankTunes(style,bpm,rhythm,chart)
 remaining=pool.filter(id=>id!==tune)
 melodyMenu()
 if(!playing&&Number($('melody').value)===-1){
   chooseTune(-1,0,true)
   if(currentLoop>=0)showLoop(currentLoop)
 }
}
let tune=5,selection=-1,tuneStart=0,remaining=[]
// Each six-section cycle has an opening, four contrasting lines and
// a reprise. Keep the 16-bar downbeats even when harmony changes.
let theme=5,section=0
function beginCycle(clock){
 section=0
 theme=tune
 tuneStart=clock
 remaining=pool.filter(i=>i!==tune)
}
function chooseTune(requested,clock,reset=false){
 if(reset||requested!==selection){
   selection=requested
   tune=requested>=0?requested:pool[0]
   beginCycle(clock)
   return
 }
 if(selection>=0||clock-tuneStart<16)return
 section++
 // A manual pattern change may have moved to less compatible harmony.
 if(section===5&&theme!==tune&&pool.includes(theme)){
   tune=theme
 }else{
   if(section===6)remaining=pool.slice()
   let choices=remaining.filter(i=>i!==tune&&i!==theme)
   if(!choices.length)choices=pool.filter(i=>i!==tune&&i!==theme)
   tune=choices[Math.floor(Math.random()*choices.length)]
 }
 if(section===6)beginCycle(clock)
 else{
   remaining=remaining.filter(i=>i!==tune)
   tuneStart=clock
 }
}

// Relative playing strength at eight-bar boundaries. Keep the kick and
// bass anchored, soften the rhythm section before the melody returns.
const dynamics={
 hat:  [.46,.88,1,.91,.7,.52,.86,1,.86,.54,.42,.94,.46],
 snare:[.72,.92,1,.96,.8,.68,.88,1,.95,.77,.71,1,.72],
 keys: [.87,1,.91,.83,.97,1,.86,.94,1,.8,.73,.96,.87],
 fill: [1,.98,.92,1,.91,.82,.96,1,.96,.9,1,1,1]
}
function shapeBand(events,position,slot){
 const step=Math.floor(position/8)%12
 const fraction=(position%8+slot/16)/8
 return events.filter(e=>{
   // Leave the opening uncluttered and make a short space before the reprise.
   if(e.part==='hat'&&slot%4!==0&&(position%96<4||position%96>=76&&position%96<82))return false
   const levels=dynamics[e.part]
   if(levels)e.gain*=levels[step]+fraction*(levels[step+1]-levels[step])
   return true
 })
}
// Keep the low end and main pulse in place. In a quiet passage,
// drop the chords for two bars and let them re-enter behind the lead.
function shapePassage(events,passage,bar,slot){
 const measure=bar-passage.start
 const strength=[.62,1,.75,.32][measure]
 return events.filter(e=>{
   if(passage.quiet){
     if(e.part==='keys'&&measure<2)return false
     if(e.part==='hat'&&slot%4&&measure<2)return false
     if(e.part==='snare'&&e.ghostStroke)return false
     const depth=e.part==='bass'?.12:e.part==='fill'?.08:e.part==='kick'?.24:.42
     e.gain*=1-strength*depth
   }else{
     // Open a gap for the new phrase, then bring in the backbeat.
     if(e.part==='keys'&&!measure&&slot<8)return false
     if(e.part==='snare'||e.part==='hat')e.gain*=1+.12*strength
     if(e.part==='fill')e.gain*=1+.07*strength
   }
   return true
 })
}
function bassLine(style,pass,measure){
 if(style>=3){
   const line=styles[style].bass
   if(pass!==1&&pass!==2)return line
   return line.map(([at,n,len],i)=>[at,i===0?0:pass===1?(i%2?7:0):[0,12,7,4][i%4],len])
 }
 if(pass===1)return [
   [[0,0,4],[6,7,2],[10,0,5]],
   [[0,0,6],[8,7,3],[12,0,3]],
   [[0,0,7.6],[8,7,7.6]]
 ][style]
 if(pass===2)return [
   [[0,0,3],[5,12,2],[8,7,3],[12,4,3]],
   [[0,0,4],[6,7,2],[10,12,2],[13,7,2.7]],
   [[0,0,3.8],[4,7,3.8],[8,12,3.8],[12,measure%2?7:4,3.8]]
 ][style]
 return styles[style].bass
}
// Stable keys are part of the on-device favourites format. Relative values
// leave the style's own instrument, harmony, tempo and swing intact.
const players={
 classic:{name:'Classic',tone:0,bass:1,hat:1,gate:1,width:1,comp:'full'},
 velvet:{name:'Velvet',tone:-.38,bass:1,hat:.76,gate:1.04,width:.82,comp:'light'},
 crisp:{name:'Crisp',tone:.36,bass:.78,hat:1.06,gate:.77,width:1.12,comp:'offbeat'},
 spacious:{name:'Spacious',tone:-.14,bass:.91,hat:.88,gate:1.08,width:1.42,comp:'light'},
 pocket:{name:'Pocket',tone:.12,bass:.72,hat:.92,gate:.82,width:.76,comp:'offbeat'},
 shimmer:{name:'Shimmer',tone:.29,bass:.96,hat:1.04,gate:.94,width:1.34,comp:'upper'},
 mellow:{name:'Mellow',tone:-.3,bass:.86,hat:.82,gate:.91,width:1.04,comp:'upper'}
}
function nextPlayer(previous){
 const options=Object.keys(players).filter(id=>id!=='classic'&&id!==previous)
 return options[Math.floor(Math.random()*options.length)]
}
let playerId=nextPlayer()
function voiceChord(notes,comp,s,bar){
 // Retain every chord onset. Thin alternate stabs or gently roll upper notes.
 if(comp==='light'&&s>0&&bar%2)return notes.slice(0,-1)
 if(comp==='upper'&&s>0&&notes.length>2)return notes.slice(1)
 return notes
}
// A one-bar answer to a recent lead. Keep the beat, exchange the lead
// for two keyboard notes, then let bass and percussion end the phrase.
function replyFor(clock,history){
 if(![7,39,67].includes(clock%96)||history.length<2)return null
 const [first,last]=history
 if(clock-first.bar>2||clock-last.bar>1)return null
 const rising=last.n>=first.n
 return {rising,at:clock%96===39?3:2,span:last.n===first.n?1:2}
}
function answerPhrase(events,s,tones,key,root,third,reply){
 const out=events.filter(e=>e.part!=='fill'&&e.part!=='keys'&&(e.part!=='bass'||s<10))
 const step=reply.rising?1:-1
 if(s===reply.at||s===6){
   const start=step>0?0:reply.span
   const index=s===6?start+step*reply.span:start
   out.push({part:'keys',n:tones[index]+key,length:s===6?2.45:1.55,gain:s===6?.21:.175})
 }
 for(const e of out)if(e.part==='bass')e.length=Math.min(e.length,10-s)
 if(s===10||s===12){
   const offset=s===12?0:reply.rising?7:third
   out.push({part:'bass',n:root+offset,length:s===10?1.65:2.6,gain:.46})
 }
 if(s===14){
   const hit=out.find(e=>e.part==='snare'||e.part==='hat')
   if(hit)return out.map(e=>e===hit?{...e,gain:e.gain*1.16}:e)
   out.push({part:'snare',n:0,length:.48,gain:.105,ghostStroke:true})
 }
 return out
}
// Take a contour from the lead that actually sounded. A different line
// supplies the timing, but never its pitches. Decide once per phrase.
function inventMotif(history,clock,candidates,current,random=Math.random){
 const recent=history.filter(e=>clock-e.bar<=3&&clock>e.bar).slice(-4)
 if(recent.length<2)return null
 const rhythms=[]
 for(const id of candidates){
   if(!id||id===current)continue
   for(const measure of melodies[id]){
     if(measure.length>=2&&measure.length<=recent.length)rhythms.push(measure)
   }
 }
 if(!rhythms.length)return null
 // Sometimes stitch the pickup of one line to the ending of another.
 // Leave at least two slots between attacks at the join.
 let rhythm=rhythms[Math.floor(random()*rhythms.length)]
 if(random()<.6){
   const start=rhythm.filter(([s])=>s<8)
   const end=rhythms[Math.floor(random()*rhythms.length)].filter(([s])=>s>=8)
   if(start.length&&end.length&&end[0][0]-start.at(-1)[0]>=2&&start.length+end.length<=recent.length){
     rhythm=start.concat(end)
   }
 }
 const heard=recent.slice(-rhythm.length)
 const moves=heard.map((e,i)=>i?Math.sign(e.n-heard[i-1].n):0)
 // A repeated pitch becomes a neighbour and return instead of a stuck note.
 if(moves.every(x=>!x)){
   moves[1]=random()<.5?-1:1
   if(moves.length>2)moves[2]=-moves[1]
 }
 return {moves,rhythm,anchor:heard[0].n,mirror:random()<.5}
}

// Borrow attacks from one actual bar. Leave ghost strokes and very
// close hits to the drummer. Dense grooves contribute up to four notes.
function rhythmMotif(hits,source,anchor){
 const picked=[]
 for(const hit of hits){
   if(hit.ghostStroke||hit.at-(picked.at(-1)?.at??-2)<2)continue
   if(source==='bass'?hit.part==='bass':hit.part==='kick'||hit.part==='snare')picked.push(hit)
 }
 // A one-drop can put kick and snare on the same beat. Let the hats
 // supply the missing subdivision instead of inventing a second kick.
 if(source==='drums'&&picked.length===1){
   const hat=hits.find(e=>e.part==='hat'&&Math.abs(e.at-picked[0].at)>=3)
   if(hat){picked.push(hat);picked.sort((a,b)=>a.at-b.at)}
 }
 if(picked.length<2)return null
 const notes=picked.length<=4?picked:[picked[0],picked[2],picked.at(-2),picked.at(-1)]
 const rhythm=notes.map(({at})=>[at,0,3])
 const moves=notes.map((hit,i)=>{
   if(!i)return 0
   if(source==='drums')return hit.part==='kick'?-1:1
   return Math.sign(hit.n-notes[i-1].n)
 })
 if(!moves.some(Boolean))moves[1]=1
 return {rhythm,moves,anchor,source,mirror:true}
}

// Revoice on each downbeat. Use the same chord extensions as the backing
// and move by one chord tone at a time, turning around at the register edge.
function voiceMotif(motif,tones,key,style,answer){
 const low=answer?53:[3,5,9,10].includes(style)?55:62
 const pitches=[]
 for(let n=low;n<=low+17;n++){
   if(tones.some(t=>(n-t-key)%12===0))pitches.push(n)
 }
 const target=Math.max(low+4,Math.min(low+13,motif.anchor+(style>=9?12:0)-(answer?7:0)))
 let index=0
 for(let i=1;i<pitches.length;i++)if(Math.abs(pitches[i]-target)<Math.abs(pitches[index]-target))index=i
 const line=[]
 for(let i=0;i<motif.rhythm.length;i++){
   const [at,,len]=motif.rhythm[i]
   const move=motif.moves[i]*(answer&&motif.mirror?-1:1)
   index+=pitches[index+move]===undefined?-move:move
   const gap=(motif.rhythm[i+1]?.[0]??16)-at
   const length=Math.min(gap,len)*(answer?.73:.89)
   line[at]={part:answer?'keys':'fill',n:pitches[index],length,gain:(answer?.164:.153)*(i===0?1:.9)}
 }
 return line
}

// Keep the groove. The lead yields its space to the accompanying player
// for the second bar, then the original line resumes.
function tradeMotif(events,line,s,answer){
 const out=events.filter(e=>e.part!=='fill'&&(!answer||e.part!=='keys'))
 if(line[s]){
   for(const e of out)if(e.part==='keys')e.gain*=.68
   // The drummer catches the answer without adding another hit.
   if(answer){
     const hit=out.find(e=>e.part==='hat'||e.part==='snare')
     if(hit)hit.gain*=1.14
   }
   out.push({...line[s]})
 }
 return out
}
// A sixteenth-note grid. Swing delays alternate sixteenths in hip-hop,
// and the second eighth of each beat in jazz.
function pattern(style,bar,s,key,loop=0,drums=drumBar(style,bar),vary=true,alt=false,jam=false,clockBar=bar,melody=0,melodyBar=bar,profile=players.classic,reply=null,trade=null){
 const pass=Math.floor(bar/4)%4
 const chart=loop===-3?charts[style]:null
 const degrees=chart?chart.degrees:loops[loop][1]
 const pos=bar%degrees.length
 const p=styles[style],c=degrees[pos]-1,events=[]
 const majorOnly=!chart&&loops[loop][2]
 const tones=chart?chart.notes[pos]:majorOnly&&c===1?[62,66,69]:voicing[c]
 const root=36+roots[c]+key
 const third=chart?(chart.suffix[pos].startsWith('m')&&!chart.suffix[pos].startsWith('maj')?3:4):!majorOnly&&[1,2,5].includes(c)?3:4
 const nextRoot=36+key+roots[degrees[(pos+1)%degrees.length]-1]
 const add=(part,n,length,gain)=>events.push({part,n,length,gain})
 events.push(...drums[s])
 for(const [at,n,len] of (rhythmSection(style,bar,alt,root,third,nextRoot)||(vary?bassLine(style,pass,bar%4):p.bass)))if(s===at){
   const interval=n===4&&style!==7?third:n
   add('bass',root+interval,len,.51)
 }
 let accents=alt?alternate[style][2]:p.keys
 if(style===3&&!alt&&bar%2)accents=[2,7,14]
 if(style===5)accents=(bar%2===1)!==alt?[2,5,8,11,14]:p.keys
 if(style===7&&bar%2)accents=alt?[2,6,12]:[0,6,10]
 if(accents.includes(s)){
   const notes=tones.slice(0,[2,4,5,7].includes(style)&&!majorOnly?4:3).map(n=>n+key)
   const voicingMode=profile.comp
   const chord=voiceChord(notes,voicingMode,s,bar)
   for(const n of chord)add('keys',n,style===3?.52:style===5?2.45:[3,8].includes(style)?.8:style===0?.75:[1,4,9,10].includes(style)?(s===0?5.8:2.4):1.65,.21)
 }
 if(melody){
   playLine(melody,melodyBar,vary?Math.floor(melodyBar/4)%4:0,s,tones,key,style,add)
 }else if([3,5,7,9,10].includes(style)){
   // Leave gaps for the rhythm section; answer the bass at phrase endings.
   const phrase=style===3?[[0,2],[6,1]]:style===5?[[4,2],[7,1],[13,0]]:
     style===7?[[2,0],[4,1],[6,2],[8,1],[14,0]]:[[6,2],[12,0]]
   if(style===3?bar%4===3:bar%2===1)for(const [at,i] of phrase){
     if(s===at)add('fill',tones[vary&&pass===1?2-i:i]+key+(style===7?12:0),style===3?.8:2,.127)
   }
 }else if(vary){
   for(const [at,index] of lines[pass][bar%4]){
     // Lay back in hip-hop and leave the offbeat reggae chords room.
     const beat=style===0?Math.max(0,at-1):style===1?Math.min(15,at+1):at
     if(s===beat)add('fill',tones[index]+key+12,2.25,beat>=12?.105:.135)
   }
 }else if(bar%2===1){
   const times=style===0?[9,12,15]:style===1?[3,9,14]:[2,8,10]
   const i=times.indexOf(s)
   if(i>=0)add('fill',tones[(bar%8<4?[1,2,0]:[2,0,1])[i]]+key+12,1.6,.145)
 }
 if(profile.comp==='light'||profile.comp==='upper'){
   let offset=0
   for(const e of events)if(e.part==='keys')e.delay=offset++*.006
 }
 if(profile.comp==='offbeat')for(const e of events){
   if(e.part==='keys')e.gain*=s%4===0?.85:1.06
 }
 const solo=jam&&spotlight(clockBar)
 const keysTurn=trade?.keys??trade?.answer
 if(trade&&!s)trade.line=voiceMotif(trade.motif,tones,key,style,keysTurn)
 const played=solo?jamEvents(events,solo,s,tones,key,root,third):
   trade?tradeMotif(events,trade.line,s,keysTurn):
   reply?answerPhrase(events,s,tones,key,root,third,reply):events
 if(style>=9)for(const e of played){
   if(e.part==='bass'){e.n=lowerBass(e.n);e.gain*=1.1}
   if(e.part==='keys'||e.part==='fill'){
     if(e.n>=56||((reply||keysTurn)&&e.part==='keys')||(trade&&e.part==='fill'))e.n-=12
     e.gain*=.68
   }
 }
 return played
}
function onset(style,s){return s+([2,6,7].includes(style)&&s%4===2?2/3:styles[style].swing*(s%2))}
