// Two independent scores. Each chord contains a bass pitch followed by
// the pianist's voicing. Melody pairs are MIDI pitch and duration in
// sixteenths. Zero is a rest. Each string of chords is one section.
const songChords={
 Em9:[40,55,59,62,66],Bm7:[35,54,57,62],Cmaj7:[36,52,55,59,64],
 Am9:[33,55,59,60,64],B7:[35,51,57,59,66],G6:[31,55,59,62,64],
 'D/F♯':[42,57,62,66],Fsm7b5:[42,57,60,64],E7:[40,56,59,62],
 D9:[38,54,60,64],Gmaj7:[31,54,59,62],C6:[36,55,60,64,69],
 Am6:[33,54,60,64],B7b9:[35,51,57,60],Em6:[40,55,59,61,64],
 F9:[29,57,63,67],Bb9:[34,56,60,62],F6:[29,57,60,62,65],
 D7:[38,54,60,62],Gm7:[31,53,58,62],C9:[36,52,58,62],
 Cm7:[36,55,58,63],Bdim:[35,53,56,62],Am7:[33,55,60,64],
 Ab6:[32,56,60,63,65],Db9:[37,53,59,63],Eb6:[39,55,58,60,63],
 G7:[31,53,59,62],C7:[36,52,55,58]
}
const quayA=[
 [71,6,67,2,66,2,64,2],[62,8,0,2,66,2],
 [67,3,71,1,76,6,74,2],[71,8,0,4],
 [72,4,71,2,69,4,64,2],[66,4,69,4,72,4],
 [71,6,66,2,63,4],[64,9,0,3]
]
const tramA=[
 [0,2,69,2,72,1,0,2,75,1,0,2,72,4,0,2],
 [70,3,68,1,65,6,0,6],[0,6,65,1,67,1,69,3,72,1,74,4],
 [75,2,0,1,72,1,0,4,69,2,67,2,65,4],
 [62,3,65,1,68,6,0,2,70,2,72,2],[74,4,0,4,71,2,68,2,65,2,0,2],
 [0,2,69,2,72,1,0,2,74,1,0,2,72,4,0,2],[69,4,66,2,62,2,0,4,60,2,62,2],
 [65,6,62,2,58,2,0,2,62,2,65,2],[67,3,70,1,74,2,0,2,72,4,70,4],
 [69,2,0,2,65,6,0,6],[0,8,60,2,64,2,67,2,70,2]
]
const songs={
 quay:{name:'Rain on the Quay',bpm:92,steps:12,lead:'clarinet',description:'E minor · 3/4 · Clarinet waltz with a piano interlude',sections:[
  ['First light','Em9 Bm7 Cmaj7 G6 Am9 Fsm7b5 B7 Em9',quayA],
  ['Crossing','Gmaj7 D/F♯ Em9 E7 Am9 D9 Gmaj7 B7',[
    [0,2,74,2,79,6,78,2],[76,4,74,2,69,5,0,1],
    [71,3,74,1,76,4,71,4],[68,6,71,2,74,4],
    [72,8,71,2,69,2],[66,2,64,2,62,4,69,4],
    [67,10,0,2],[0,4,63,2,66,2,69,2,72,2]]],
  ['Piano','Em9 Bm7 Cmaj7 G6 Am9 Fsm7b5 B7 Em6',[
    [64,2,67,2,71,2,74,2,78,4],[76,2,74,2,71,4,66,2,62,2],
    [60,4,64,2,67,2,71,2,76,2],[74,6,71,2,67,4],
    [69,2,72,2,76,2,79,2,76,4],[72,4,69,3,66,1,64,4],
    [63,2,66,2,69,4,71,2,75,2],[76,8,0,4]],'piano'],
  ['Open water','C6 D9 Bm7 E7 Am6 D9 Fsm7b5 B7b9',[
    [79,8,76,4],[78,6,76,2,74,4],[71,4,66,2,69,2,74,4],
    [76,6,74,2,71,2,68,2],[69,8,0,4],[0,4,69,2,72,2,76,4],
    [78,4,76,4,72,4],[75,8,0,4]]],
  ['Return','Em9 Bm7 Cmaj7 G6 Am9 D9 Gmaj7 E7',[
    ...quayA.slice(0,5),[66,3,69,1,72,4,76,4],[74,8,71,4],[68,6,71,2,74,4]]],
  ['After rain','Am9 D9 Gmaj7 Cmaj7 Fsm7b5 B7b9 Em6 Em6',[
    [72,6,71,2,69,4],[66,4,64,4,62,4],[59,8,62,4],[64,8,0,4],
    [66,4,69,4,72,4],[71,6,66,2,63,4],[64,12],[0,12]]]
 ]},
 tram:{name:'Last Tram Out',bpm:126,steps:16,lead:'trumpet',description:'F · 4/4 · Trumpet calls, stop-time breaks and a piano solo',sections:[
  ['All aboard','F9 Bb9 F6 F9 Bb9 Bdim F6 D7 Gm7 C9 F6 C7',tramA],
  ['Piano','F9 Bb9 F6 Cm7 Bb9 Bdim Am7 D7 Gm7 C9 F6 C7',[
    [65,2,69,2,72,3,75,1,0,2,72,2,67,4],[68,2,65,2,62,6,0,2,60,2,62,2],
    [65,3,67,1,69,2,72,2,74,2,72,2,69,4],[67,6,0,2,63,2,67,2,70,2,72,2],
    [74,2,72,2,70,3,68,1,65,4,0,4],[0,2,62,2,65,2,68,2,71,4,74,4],
    [76,4,72,3,69,1,67,4,64,4],[66,2,69,2,72,4,0,2,69,2,66,2,62,2],
    [58,2,62,2,65,2,69,2,70,6,0,2],[0,4,70,2,67,2,64,4,62,2,60,2],
    [57,2,60,2,65,8,0,4],[0,4,67,4,70,3,72,1,76,4]],'piano'],
  ['Detour','Ab6 Db9 Ab6 Eb6 Gm7 G7 C9 C7',[
    [75,8,72,4,68,4],[65,6,68,2,71,4,75,4],
    [77,6,75,2,72,6,0,2],[70,8,67,4,63,4],
    [62,4,65,2,67,2,70,4,74,4],[71,8,67,4,65,4],
    [64,3,67,1,70,2,0,2,74,6,0,2],[0,8,72,2,70,2,67,2,64,2]]],
  ['Home stretch','F9 Bb9 F6 F9 Bb9 Bdim F6 D7 Gm7 C9 F6 D7',[
    ...tramA.slice(0,8),[70,4,74,2,77,2,0,2,74,2,70,4],
    [72,6,70,2,67,4,64,4],[65,8,0,4,69,2,72,2],[78,3,76,1,74,4,72,4,69,4]]],
  ['Last stop','Gm7 C9 F6 F6',[
    [70,4,67,4,65,4,62,4],[64,2,67,2,70,2,0,2,72,4,70,4],
    [69,2,0,2,65,8,0,4],[0,16]]]
 ]}
}
let songId='',jamTempo=112
for(const song of Object.values(songs)){
 song.bars=[]
 for(const [section,symbols,lines,voice=song.lead] of song.sections){
   symbols.split(' ').forEach((symbol,i)=>{
     let at=0
     const line=[]
     for(let j=0;j<lines[i].length;j+=2){
       const n=lines[i][j],length=lines[i][j+1]
       if(n)line.push({at,n,length})
       at+=length
     }
     if(at!==song.steps||!songChords[symbol])throw Error('Invalid score in '+section)
     song.bars.push({section,symbol,line,voice})
   })
 }
}
function songEvents(id,index,s){
 const song=songs[id],b=index%song.bars.length
 if(song.parts)return catalogueEvents(song,b,s)
 const {symbol,line,voice}=song.bars[b]
 const [root,...chord]=songChords[symbol]
 const next=songChords[song.bars[(b+1)%song.bars.length].symbol][0]
 const fifth=root+(symbol==='Bdim'||symbol==='Fsm7b5'?6:7)
 const events=[]
 const hit=(part,n,length,gain,delay=0)=>events.push({part,n,length,gain,delay})
 const bass=(n,len)=>hit('bass',n,len,.47)
 const piano=(len,gain,roll=0)=>chord.forEach((n,i)=>hit('keys',n,len,gain,i*roll))
 const drum=(part,gain)=>hit(part,0,.8,gain*(.95+Math.random()*.1),part==='kick'?0:.004)
 for(const note of line)if(note.at===s){
   const wind=voice!=='piano'
   const length=note.length*(wind&&note.length<4?.81:.93)
   const gain=(wind?.185:.18)*(note.length<3?.85:1)
   events.push({part:'fill',n:note.n,length,gain,voice})
 }
 if(b===47)return events
 if(id==='quay'){
   const quiet=b<4||b>=40
   const breakBar=b%8===7
   if(!s)bass(root,breakBar?9:6.7)
   if(s===8&&!breakBar&&!quiet)bass(b%4===2?next-1:fifth,3.55)
   if(!s&&(b%4===0||quiet||breakBar))piano(8,.132,.022)
   if(s===4&&b%4!==0&&!quiet&&!breakBar)piano(3.2,voice==='piano'?.095:.14,.009)
   if(s===8&&b%2&&!breakBar&&!quiet)piano(2.4,.09)
   if(!quiet&&!breakBar){
     if(!s)drum('kick',.18)
     if(s===4||s===8)drum('hat',s===4?.063:.043)
     if(s===10&&b%4===2)drum('snare',.063)
   }
 }else{
   // Leave the trumpet exposed after the band's opening stab and at the tag.
   const stop=b===0||b===2||b===11||b===31||b===32||b===34||b>=46
   const bridge=b>=24&&b<32
   if(!s){
     bass(root,stop?1.9:bridge?7:4.7)
     drum('kick',.38)
     if(stop||bridge||b%2===0)piano(stop?1.5:bridge?6:2,.175)
   }
   if(stop){
     if(s===4&&b===46){bass(root,9);piano(9,.19,.008);drum('hat',.14)}
     return events
   }
   if(bridge){
     if(s===8){bass(fifth,6);piano(5,.148)}
     if(s%4===0)drum('hat',.09)
     if(s===12)drum('snare',.14)
   }else{
     if(s===6)bass(fifth,1.8)
     if(s===8)bass(b%2?root:root+12,3.3)
     if(s===12)bass(next-1,3.4)
     if(s===6||s===(b%2?10:14))piano(1.7,voice==='piano'?.126:.162)
     if(s===4||s===12)drum('snare',.22)
     if(s===10&&b%2)drum('kick',.3)
     if(s%4===0||s===6||s===14)drum('hat',s%4?.062:.092)
   }
 }
 return events
}
