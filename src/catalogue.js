// Songbook. Bar lines separate phrases, and hexadecimal digits mark
// sixteenth-note positions (a = 10, c = 12). A dash releases the line.
// The band parts below are independent of the jam generator.
songs.tram.style=songs.quay.style=2
songs.quay.archived=true
Object.assign(songChords,{
 Am:[33,57,60,64],Dm:[38,53,57,62],Em:[40,55,59,64],F:[29,57,60,65],G:[31,55,59,62],
 Dm9:[38,53,60,64,69],Dm7:[38,53,57,60],A7:[33,55,61,64],A9:[33,55,59,61,64],
 G9:[31,53,57,59,62],Fmaj7:[29,53,57,60,64],Bbmaj7:[34,53,57,62],Ebmaj7:[39,55,58,62],
 Abmaj7:[32,55,60,63],Fm7:[29,56,60,63],Fm9:[29,56,60,63,67],Dbmaj7:[37,53,56,60,65],
 Bbm7:[34,53,56,61],Eb9:[39,55,61,65],C7b9:[36,52,58,61],E9:[40,56,62,66],
 B9:[35,51,57,61],E13:[40,56,61,62,66],A13:[33,55,61,66],G13:[31,53,59,64],
 D13:[38,54,60,64,71],F13:[29,57,62,63,67],Bb13:[34,56,62,67],A7b9:[33,55,58,61,64],
 Em7:[40,55,59,62],Fmaj9:[29,57,60,64,67],Cmaj9:[36,52,59,62,67],
 'C/E':[40,55,60,64],'F/A':[33,53,60,65],Gm9:[31,53,58,62,69],Ebm7:[39,54,58,61],
 Bm9:[35,54,57,61,62],Fsm7:[30,52,57,61],Amaj7:[33,56,61,64],Dmaj7:[38,54,57,61],
 Fs7:[30,52,58,61],Bm:[35,54,59,62],D:[38,54,57,62],C:[36,55,60,64],
 Eb:[39,55,58,63],Cm:[36,55,60,63],Ab:[32,56,60,63],Bb:[34,53,58,62],
 E7b9:[40,56,62,65],Am11:[33,55,60,62,64],B7sus:[35,52,57,66]
})
function songLine(raw){
 const line=[]
 let last=-1
 for(const token of raw.trim().split(/\s+/)){
   const at=parseInt(token[0],16),pitch=token.slice(1)
   if(!(at>last))throw Error('Out of order: '+raw)
   if(line.length&&last===line.at(-1).at)line.at(-1).length=at-last
   if(pitch!=='-'){
     const match=/^([A-G])(b|#)?([2-6])$/.exec(pitch)
     if(!match)throw Error('Unknown pitch: '+pitch)
     const n=12*(Number(match[3])+1)+'C D EF G A B'.indexOf(match[1])+(match[2]==='b'?-1:match[2]?1:0)
     line.push({at,n,length:16-at})
   }
   last=at
 }
 return line
}
// One row per rhythm part: kick, snare, cymbal, chords and bass.
// Bass letters are root, fifth, octave, minor/major third and pickup.
function groove(k,s,h,c,b){
 return {k,s,h,c,b:b.split(' ').filter(Boolean).map(x=>[parseInt(x[0],16),x[1],Number(x.slice(2))])}
}
function chapter(section,harmony,melody,mode='band',voice='native'){
 const lines=melody.split('|')
 const symbols=harmony.split(' ')
 if(lines.length!==symbols.length||lines.length%4)throw Error(section+' bar count')
 return symbols.map((symbol,i)=>{
   if(!songChords[symbol])throw Error(symbol)
   return {section,symbol,line:songLine(lines[i]),mode,voice,i,end:i===lines.length-1}
 })
}
function writeSong(id,style,name,bpm,description,feel,gate,parts,form){
 if(Object.hasOwn(songs,id))throw Error('Duplicate song: '+id)
 // Store the section boundaries once. The renderer follows the audible bar.
 const levels={air:-.85,dub:-.52,stop:.1,band:.22,lift:1}
 const bars=form.flat()
 form.forEach((rows,k)=>{
   const from=k?levels[form[k-1][0].mode]:-.65
   for(const row of rows)row.arc={from,to:levels[row.mode],index:row.i,count:rows.length}
 })
 // Ease back into the opening even if the finale was loud.
 bars.at(-1).arc.outro=true
 songs[id]={style,name,bpm,description,steps:16,feel,gate,parts,bars}
}
function styleSongs(st){
 return Object.keys(songs).filter(id=>songs[id].style===st&&!songs[id].archived)
}
function catalogueEvents(song,b,s){
 const row=song.bars[b],{mode,i,voice}=row
 const st=song.style,odd=i%2,events=[]
 const [root,...voicing]=songChords[row.symbol]
 const next=songChords[song.bars[(b+1)%song.bars.length].symbol][0]
 const part=row.backing||song.parts[mode==='lift'?2:odd]
 const down=mode==='air',dub=mode==='dub',stop=mode==='stop'&&!odd
 const final=b===song.bars.length-1
 const add=(part,n,length,gain,delay=0)=>events.push({part,n,length,gain,delay,attack:part==='bass'?.007:0})
 const tap=(name,gain)=>add(name,0,.8,gain*(.94+.12*Math.random()),name==='kick'?0:.003)
 const sub=st>=9
 const pitch=n=>sub?lowerBass(n):n
 // Let a connected line lean into its high notes and release before rests.
 function phrase(line,player,reply){
   for(let j=0;j<line.length;j++){
     const note=line[j]
     if(s!==note.at)continue
     const prev=line[j-1],after=line[j+1]
     const opening=!prev||prev.at+prev.length<s
     const joined=after&&s+note.length===after.at
     const peak=prev&&note.n>prev.n&&joined&&note.n>after.n
     const wind=player==='trumpet'||player==='clarinet'||(player==='native'&&(st===4||st===7))
     const short=note.length<=2
     const level=reply?.163:sub?.118:st===3?.154:.177
     const accent=peak?1.09:opening?1.04:joined?.94:.87
     const gate=joined?(short?.83:.97):wind?.76:short?.72:.89
     events.push({part:'fill',n:note.n,length:note.length*gate,
       gain:level*accent*(short?.84:1),voice:player})
   }
 }
 phrase(row.line,voice,false)
 if(row.reply)phrase(row.reply.line,row.reply.voice,true)
 if(final||stop){
   if(s===0||(!final&&s===10)){
     const len=final?8:1.55
     add('bass',pitch(root),len,.49)
     voicing.forEach(n=>add('keys',sub?n-12:n,len,.14))
     tap('kick',.52)
   }
   return events
 }
 const x=s.toString(16)
 if(!down){
   if(part.k.includes(x))tap('kick',st===5?.34:st===2||st===7?.31:sub?.72:.62)
   if(part.s.includes(x))tap('snare',st===5?.18:st===1?.41:st===7?.17:.285)
   if(!dub&&part.h.includes(x))tap('hat',(s%4?.093:.078)*(sub?.63:1))
   if(row.end&&s===15&&!part.s.includes(x)&&st!==5)tap('snare',.095)
 }
 if(!dub&&(down?s===0:part.c.includes(x))){
   const length=down?10:song.gate
   const level=row.reply?.112:st===3?.126:sub?.093:st===4?.15:.17
   // Reverse the pick on offbeats. Keep the low string on the beat.
   const guitar=st===0||st===3||st===5||st===8
   const spread=st===5?.008:guitar?.003:st===4?.008:0
   const up=guitar&&s%4>=2
   const singing=line=>line.some(note=>note.at<=s&&s<note.at+note.length)
   const backing=(singing(row.line)||row.reply&&singing(row.reply.line))?.86:1
   voicing.forEach((n,j)=>{
     const order=up?voicing.length-1-j:j
     add('keys',sub?n-12:n,length,level*backing*(guitar?1-order*.035:1),order*spread)
   })
 }
 if(down){
   if(!s&&odd)add('bass',pitch(root),8,.39)
 }else for(const [at,key,len] of part.b)if(s===at){
   const n=key==='p'?next-1:root+({r:0,f:7,o:12,m:3,t:4,d:2,l:10})[key]
   add('bass',pitch(n),len,sub?.54:st===5?.425:.48)
 }
 return events
}

// Reggae. The kick shares beat three with the snare. The organ leaves
// room for the bass to sing the refrain alone in the dub passage.
{
 const h='Am Am G Em F G Am Am'
 const call='2E5 6C5 8- aA4 cC5|0B4 4A4 a-|4G4 6B4 aD5 e-|2B4 6G4 c-|0A4 6C5 aA4 c-|2B4 6D5 9- cG4|0A4 8- aE4 cG4|0A4 6-'
 const answer='0C5 3A4 6- aC5 cE5|2E5 6C5 8- cA4|0D5 6B4 aG4|2B4 8- cG4|0A4 4C5 8E5 cC5|2D5 8- aB4 cG4|0A4 4- 6A4 aC5|0A4 8-'
 writeSong('yard',0,'Lantern Yard',72,'One-drop bass, guitar upstrokes and a dub break.',.05,.82,[
   groove('8','8','02468ace','26ae','0r5 6f1.6 9o3 dr2'),
   groove('8','8','2468ae','26ae','2r3 6r1.4 8f4 eo1.7'),
   groove('08','8','02468ace','26ae','0r3 4o2 7f4 cr2 ep1.8')
 ],[
   chapter('Yard',h,call),chapter('Horn reply',h,answer,'lift','trumpet'),
   chapter('Dub',h,'0-|0- cE5|2D5 6-|aB4 e-|0-|4D5 8-|0A4 3-|0-','dub'),
   chapter('Hillside','Dm Am Dm Am F Dm E7 E7','2F5 8E5 cD5|0C5 6A4 c-|4D5 8A4 cF4|2E4 8- cA4|0C5 6A4 aC5|0D5 8F5 cE5|0D5 6B4 aG#4|0B4 4- cE5','lift'),
   chapter('Home',h,call),chapter('Tag','F G Am Am','0C5 6A4 c-|2B4 6D5 cB4|0C5 4A4 a-|0A4 8-','band','trumpet')
 ])
}
// Hip-hop. Low minor-key electric piano chops, displaced kicks and a
// four-bar stretch of bare drums and bass before the final hook.
{
 const h='Cm Cm Dbmaj7 Cm Cm Ab G7 G7'
 const hook='0C4 3- 6Eb4 8- bG4 d-|2C4 5- 7C4 9- cBb3|0Db4 3- 6Ab3 aC4 e-|0C4 6- cG3 eBb3|0C4 3- 6Eb4 8- bG4 d-|0Ab4 4- 7Eb4 aC4 d-|2B3 6D4 8- cF4|0D4 3- aB3 e-'
 writeSong('concrete',1,'Underpass',91,'A low electric piano hook over a heavy boom-bap backbeat.',.13,1.8,[
   groove('03a','4c','02468ace','07b','0r6 7r2 af4'),
   groove('069b','4c','02468bce','39e','0r4 6o2 9r4 ep1.8'),
   groove('027a','4c','024678acef','06a','0r3 4f2 7r5 eo1.7')
 ],[
   chapter('Chops',h,hook),
   chapter('Steps','Cm Eb Fm7 Cm Ab Ab G7 G7','3G4 6- 9Eb4 cC4|0Bb3 6- aG3|1Ab3 4C4 6- cEb4|0G4 3- 8C4 c-|2C5 6- aAb4 eG4|0Eb4 4- 9C4 b-|0D4 3F4 5- 8D4 cB3|0G3 6- eB3','lift'),
   chapter('Break','Cm Cm Dbmaj7 G7','0-|0- eG3|0Ab3 2-|0-','dub'),
   chapter('Cut',h,hook,'stop'),
   chapter('Tunnel','Fm7 Fm7 Cm G7','0C4 6Ab3 aC4|0Eb4 8-|0G4 3Eb4 6C4 c-|2B3 8-','air'),
   chapter('Reprise',h,hook,'lift'),chapter('Exit','Ab G7 Cm Cm','0Eb4 4- 8Ab3 aC4|3D4 6- aB3|0C4 3- 8G3 cBb3|0C4 5-')
 ])
}
// Jazz. Piano-led AABA with a chromatic turnaround and a quiet coda.
{
 const a='Bbmaj7 G7 Cm7 F9 Dm7 G7 Cm7 F13'
 const line='0D5 6F5 8A5 aG5 cF5|0B4 4- 6D5 8G5 cF5|0Eb5 6D5 8C5 cG4|2A4 4C5 6Eb5 8G5 e-|0F5 4D5 8A4 aC5 cD5|0B4 6D5 8F5 cG5|0G5 4Eb5 8C5 cBb4|0A4 6C5 8D5 c-'
 writeSong('balcony',2,'The Brass Balcony',117,'Piano theme in B flat with a trumpet answer and a key change.',.55,2.7,[
   groove('08','4c','0468ce','2a','0r3.85 4f3.85 8o3.85 cp3.85'),
   groove('0a','4c','0468ce','06c','0r3.8 4d3.8 8f3.8 cp3.8'),
   groove('0','4c','048ce','08','0r7.6 8f7')
 ],[
   chapter('Piano',a,line,'band','piano'),
   chapter('Answer',a,'4F5 6D5 8Bb4 cA4|0G4 8- cB4|0C5 6Eb5 8G5 cBb5|0A5 4F5 8Eb5 aC5 cA4|2A4 4D5 8F5 c-|0G5 6F5 8D5 cB4|0C5 8G4 cEb4|0F4 4- 8A4 cC5','lift','trumpet'),
   chapter('Upstairs','Dbmaj7 Bbm7 Ebm7 Ab6 Gm7 C9 Cm7 F9','0F5 8Ab5 cC6|0Bb5 6Ab5 8F5 cDb5|0Eb5 4Gb5 8Bb5 e-|0Ab5 4Eb5 8C5 cAb4|2Bb4 4D5 6F5 8A5 cG5|0E5 6G5 8D5 cBb4|0G4 4Bb4 8C5 cEb5|0G5 4F5 8Eb5 cC5','band','piano'),
   chapter('Balcony',a,line,'band','trumpet'),
   chapter('Dusk','Ebmaj7 Ebm7 Dm7 G7 Cm7 F9 Bbmaj7 Bbmaj7','0G5 6F5 8D5 cBb4|0Gb4 8Bb4 cDb5|0D5 6C5 8A4 cF4|0G4 4B4 8D5 cF5|0Eb5 8C5 cG4|0A4 6C5 8Eb5 cG5|0F5 4D5 8Bb4|0Bb4 8-','lift','piano')
 ])
}
// Funk. The guitar and bass leave different sixteenth-note holes in a
// two-bar E riff. Short horn punches take over across the middle eight.
{
 const h='E9 E9 E9 E9 A9 A9 E9 B9'
 const riff='0E4 2- 3G4 4G#4 6- 9B4 b- eD5|0E5 2- 6B4 8- bG#4 d-|3E4 5- 7E4 8G4 aG#4 cB4 e-|0D5 3B4 5- aE4 c-|0A4 2- 3C5 4C#5 6- 9E5 b- eG5|0E5 3C#5 5- bA4 d-|0B4 2- 6D5 9B4 b- eG#4|0F#4 4- 9A4 bB4 e-'
 writeSong('hinge',3,'Loose Hinge',103,'A clipped E9 guitar riff, octave bass and a horn break.',.025,.63,[
   groove('06a','4c','02468ace','259e','0r2.6 3o1 6f1.5 ar2 dl1'),
   groove('038b','4c','024679ace','16bd','0r2 3f1 7o1 8r2.5 bf1 ep1.4'),
   groove('079','4c','02468ace','37ac','0r3 5f1 7o2 ar2 ef1')
 ],[
   chapter('Riff',h,riff),chapter('Punches','A13 A13 E13 E13 D13 D13 B9 B9','0C#5 2- 7E5 9- cG5 e-|0A5 3- 8E5 a-|0D5 2- 7B4 9- cG#4 e-|0E4 5-|3F#4 5- 7A4 9- bC5 e-|0D5 2- 6F#5 a-|0F#5 3D#5 5- 8B4 a-|0A4 3B4 5- cD#5 e-','lift','trumpet'),
   chapter('Pocket','E9 E9 E9 E9','0-|7E4 9- bG4 cG#4 e-|0-|4B4 6- aD5 c-','dub'),
   chapter('Cuts',h,riff,'stop'),chapter('Full band',h,riff,'lift'),
   chapter('Hit','A9 B9 E9 E9','0C#5 2- 6A4 8-|0D#5 2- 6B4 8-|0E5 2- 6D5 8- bB4 d-|0E4 3-','band','trumpet')
 ])
}
// Soul. Sustained reed phrases over descending inner voices; a
// half-time piano-led middle ends on a suspended dominant.
{
 const h='Fmaj9 C/E Dm9 Am7 Bbmaj7 F/A Gm9 C9'
 const verse='2A4 6C5 8G5 eE5|0D5 6C5 a-|0A4 4F4 6A4 8C5 cE5|0E5 a- cC5|0D5 6F5 8A5 cF5|0C5 8A4 c-|2Bb4 6D5 8A4 cF4|0G4 8E4 cG4'
 const rise='0A4 4C5 6F5 8G5 cA5|0G5 4E5 8C5 c-|0F5 6A5 8C6 cA5|0G5 8E5 cC5|0D5 3F5 6A5 aF5|0E5 4C5 8A4 c-|0Bb4 6D5 8F5 aD5 cBb4|0G4 4E4 8C4 c-'
 writeSong('letters',4,'Unsent Letters',74,'A descending bass, long clarinet lines and a gospel turn.',.09,5.1,[
   groove('069','4c','02468ace','09','0r6 6f2 9o3 cr2'),
   groove('07a','4c','02468ce','06c','0r5 7f3 ar3 ep1.8'),
   groove('038a','4c','024689ace','048b','0r3 4o3 8f4 cp3')
 ],[
   chapter('Verse',h,verse,'band','clarinet'),
   chapter('Refrain',h,rise,'lift','clarinet'),
   chapter('Letter','Bbm7 Eb9 Abmaj7 Dbmaj7 Gm7 C9 Fmaj7 E7','0Db5 8C5 cBb4|0G4 6Bb4 8Db5 cF5|0Eb5 6C5 8Ab4 cG4|0F4 8Ab4 cC5|0D5 6F5 8Bb4|0G4 4E4 8D4 cC4|0A4 8C5 cE5|0D5 6B4 8G#4 c-','air','electricPiano'),
   chapter('Reply','Am9 D9 Gm9 C9','0A4 8C5 cE5|0F#5 6E5 8D5 cC5|0Bb4 4A4 8G4 cD5|0E5 8- cG5','band','clarinet'),
   chapter('Refrain',h,rise,'lift','clarinet'),
   chapter('Goodnight','Bbmaj7 Bbm7 Fmaj9 Fmaj9','0D5 6C5 8Bb4 cF4|0Db5 8Bb4 cAb4|0A4 4G4 8F4|0F4 9-','band','clarinet')
 ])
}
// Bossa nova. A slower two-bar guitar syncopation. The melody crosses
// the beat while the bass holds a two-beat pulse under moving chords.
{
 const h='Dmaj7 Dm9 Amaj7 Fsm7 Bm9 E9 Amaj7 A7'
 const shore='2F#4 5A4 8C#5 bE5 e-|0F5 6E5 9D5 cC5|0B4 5G#4 8E4 c-|3F#4 6A4 9C#5 cE5|0D5 6C#5 8B4 bF#4|0G#4 4B4 7D5 aF#5 e-|0E5 6C#5 9B4 cA4|0G4 8- cC#5'
 writeSong('salt',5,'Salt on the Steps',92,'Unhurried nylon guitar in A with a turn from major to minor.',0,2.55,[
   groove('08','3a','02468ace','036be','0r5.5 6r1.5 8f5.5 ef1.5'),
   groove('08','6c','02468ace','258d','0r5.5 6r1.5 8f5.5 ep1.5'),
   groove('08','3ac','02468ace','0358be','0r6 8f5.5 ef1.5')
 ],[
   chapter('Steps',h,shore),
   chapter('Low tide','Dmaj7 G9 Cmaj9 Fmaj9 Bm7 E9 Amaj7 Amaj7','0A4 6F#4 9E4 cF#4|0F4 5A4 8B4 bD5|0E5 7D5 aB4 dG4|0A4 8- bC5 eE5|0D5 4B4 7A4 aF#4|2G#4 5B4 8D5 bB4|0C#5 6B4 9A4|0E4 8-','lift'),
   chapter('Shade','Am9 D9 Gmaj7 Cmaj7 Fsm7b5 B7b9 Em9 A7','0C5 6B4 8A4 cE4|2F#4 5A4 8C5 cE5|0D5 6B4 9G4 cF#4|0E4 6G4 8B4 d-|3A4 6C5 9E5 cF#5|0D#5 6C5 9B4 cA4|0G4 4B4 7D5 bF#5|0E5 6C#5 9A4 c-'),
   chapter('Sunlight',h,shore,'lift'),
   chapter('Beach','Dmaj7 Dm9 Amaj7 Amaj7','0F#4 6A4 9C#5|0C5 6A4 9F4 cE4|0G#4 6B4 9C#5 cB4|0A4 a-')
 ])
}
// Blues. A guitar question, a piano answer, then a stop-time chorus.
// A four-bar minor detour separates the last two twelve-bar choruses.
{
 const h='A9 D9 A9 A9 D9 D9 A9 A9 E9 D9 A9 E9'
 const call='4A4 6C5 7C#5 8E5 cG5|0F#5 6D5 8- cA4|0E5 6C5 8A4 c-|6E4 8G4 cA4|0D5 4F5 6F#5 8A5 cC6|0A5 6F#5 8D5 c-|0C5 3C#5 4E5 8G5 eE5|0C#5 4A4 9-|0B4 4D5 6E5 8G#5 cB5|0A5 6F#5 8D5 cC5|0A4 4- 8E4 aG4 cA4|2B4 4D5 8B4 cG#4'
 writeSong('solder',6,'Hot Solder',87,'Electric guitar trades a twelve-bar shuffle with the piano.',.64,1.8,[
   groove('08','4c','02468ace','46ac','0r3.8 4t3.8 8f3.8 cl3.8'),
   groove('068','4c','02468ace','26ce','0o3.8 4l3.8 8f3.8 cp3.8'),
   groove('08a','4c','02468ace','06ac','0r3.8 4f3.8 8o3.8 cp3.8')
 ],[
   chapter('Question',h,call),
   chapter('Piano',h,'0A3 4C4 6C#4 8E4 aG4 cA4|0F#4 4A4 6C5 8D5 c-|0E5 6C#5 8A4 cE4|0G4 4A4 8C5 cC#5|0D5 4A4 6F#4 8D4 c-|2D4 4F4 6F#4 8A4 cC5|0C#5 4E5 8A5 eG5|0E5 4C#5 8A4 c-|0G#4 6B4 8D5 cE5|0F#5 6D5 8C5 cA4|0G4 4E4 8C#4 cA3|0B3 4E4 8G#4 cD5','lift','piano'),
   chapter('Power cut','Am7 Dm7 Am7 E7b9','0C5 8A4 cG4|0F4 6A4 8D5|0C5 6A4 8E4|0F4 4E4 8D4 c-','air'),
   chapter('Sparks',h,call,'stop'),
   chapter('Sign off','D9 E9 A9 A9','0D5 6F#5 8A5 c-|0G#5 6E5 8D5 cB4|0C5 2C#5 4E5 8G5 cE5|0A4 8-','lift')
 ])
}
// Swing. A fast minor head, traded fours and a quiet clarinet bridge.
{
 const h='Gm7 C9 F6 D7 Gm7 C9 F6 F9'
 const head='0G4 2Bb4 4D5 6F5 8A5 a- cF5|0E5 4C5 8G4 aE4 cG4|0A4 2C5 4D5 6F5 8A5 cG5|0F#5 6D5 8A4 c-|2Bb4 4D5 6F5 8G5 cA5|0Bb5 6G5 8E5 aC5 cBb4|0A4 4F4 8- cC5|0Eb5 4C5 8A4 cF4'
 writeSong('hat',7,'Hat Check',158,'A racing trumpet head with short clarinet and piano exchanges.',.62,1.3,[
   groove('08','4c','0468ce','26c','0r3.95 4d3.95 8f3.95 cp3.95'),
   groove('0','4c','0468ce','48e','0r3.9 4f3.9 8o3.9 cp3.9'),
   groove('08','4c','048ce','08','0r7.8 8f7.8')
 ],[
   chapter('Head',h,head,'band','trumpet'),
   chapter('Reeds','Bbmaj7 Bdim F6 D7','0D5 6F5 8A5 cBb5|0B5 4Ab5 8F5 cD5|0C5 4A4 8C5 aD5 cF5|0F#5 8D5 c-','lift','clarinet'),
   chapter('Piano','Gm7 C9 F6 A7','2G4 4Bb4 6D5 8F5 aA5 cG5|0E5 4C5 6Bb4 8G4 cE4|0F4 2A4 4C5 6D5 8F5 c-|0E5 6C#5 8A4 cG4','band','piano'),
   chapter('Velvet rope','Dm7 G9 Cmaj7 Cmaj7 Am7 D9 Gm7 C7','0F5 8A5 cC6|0B5 6G5 8D5 cB4|0E5 8G5 cE5|0D5 4B4 8G4 c-|0A4 6C5 8E5 cG5|0F#5 8E5 cD5|0Bb4 4D5 8F5 cA5|0G5 4E5 8C5 c-','lift','clarinet'),
   chapter('Trading fours',h,head,'stop','trumpet'),
   chapter('Encore',h,head,'band','piano'),
   chapter('Coats','Bb9 C9 F6 F6','0Bb4 2D5 4F5 6Ab5 8Bb5 c-|0G5 4E5 8C5 cBb4|0A4 2C5 4D5 6F5 8A5 cC6|0F5 6-','band','trumpet')
 ])
}
// Disco. Octave bass and a four-on-the-floor kick. The guitar keeps
// the upstrokes while the brass interrupts in short, staggered bursts.
{
 const h='Cm7 Fm7 Bb9 Ebmaj7 Abmaj7 Dm7 G7 G7'
 const hook='0G4 3Bb4 5- 6C5 8Eb5 cG5|0Ab5 3G5 6F5 8C5 c-|2D5 4F5 7Ab5 9- aF5 cD5|0Eb5 6Bb4 8G4 cBb4|0C5 4Eb5 6G5 8Ab5 c-|0A5 4F5 6D5 8C5 cA4|0B4 3D5 6F5 8G5 cB5|0G5 4- 8D5 aB4 cG4'
 const verse='2C4 4Eb4 6G4 aBb4 cG4|3Ab4 6C5 8- aAb4 cF4|2F4 5Ab4 8Bb4 aD5 e-|0G4 6Bb4 8G4 aEb4 e-|0C4 2Eb4 6Ab4 8C5 c-|0D5 3C5 6A4 aF4 c-|0G4 4B4 6D5 aF5 cD5|0B4 6G4 8- cD4'
 writeSong('chrome',8,'Chrome Carousel',121,'Octave bass, clipped guitar and a rising brass refrain.',0,.78,[
   groove('048c','4c','02468ace','26ae','0r1.7 2o1.7 4r1.7 6o1.7 8r1.7 ao1.7 cf1.7 eo1.7'),
   groove('048c','4c','02468ace','2569ae','0r1.7 2o1.7 4r1.7 6o1.7 8f1.7 ao1.7 cr1.7 ep1.7'),
   groove('048c','4c','02468acef','26abe','0r3 3o1 4r2 6f2 8r2 ao2 cr2 eo2')
 ],[
   chapter('Turn',h,verse),chapter('Lights',h,hook,'lift','trumpet'),
   chapter('Mirror','Fm7 Gm7 Abmaj7 Bb9 Cm7 Cm7 G7 G7','0Ab4 6C5 8F5 cEb5|0D5 4Bb4 8D5 cF5|0G5 8Eb5 cC5|0D5 6F5 8Ab5 c-|0G5 6Eb5 8C5 cBb4|0G4 8C5 cEb5|0D5 4B4 8G4 c-|4G4 6B4 8D5 aF5 cG5'),
   chapter('Bass floor','Cm7 Cm7 Fm7 G7','0-|0- cG4 e-|0-|8B4 aD5 cF5 e-','dub'),
   chapter('Spin',h,verse,'lift'),chapter('Lights',h,hook,'band','trumpet'),
   chapter('Flash','Abmaj7 G7 Cm7 Cm7','0C5 2Eb5 4G5 6Ab5 8- cEb5|0D5 4B4 8G4 cD5|0Eb5 4G5 8Bb5 cG5|0C5 8-','stop','trumpet')
 ])
}
// Jungle. Two interlocking broken beats under a low call, a drum-only
// cut and a contrasting answer in the upper register.
{
 const h='Fm7 Fm7 Eb Eb Dbmaj7 Dbmaj7 Cm7 Cm7'
 const hook='0F3 6C4 8- bEb4 eF4|0Ab4 4- aG4 cF4|0Eb4 9- cBb3|3G3 6Bb3 aEb4 e-|0F4 4Ab4 7- bC5 eAb4|0F4 8- cDb4|0C4 6G3 8- aBb3 cC4|0Eb4 4- 7C4 9- eG3'
 const reply='0Ab4 8G4 cF4|0C4 6- aF4 cG4|0Bb4 4G4 8Eb4 e-|0G4 8- cBb4|0C5 7Ab4 aF4|0Db4 8- cF4|0Eb4 5G4 8Bb4 cG4|0C4 a-'
 writeSong('switchyard',9,'Switchyard',162,'Broken drums, low F minor calls and a suspended middle.',.085,6.6,[
   groove('03a','47c','02689be','0a','0r6 7r2 af4'),
   groove('069','4acf','02368de','06','0r5 6f3 9r6'),
   groove('038b','46acf','02578ade','2b','0r3 4f2 8r6 ef1.8')
 ],[
   chapter('Signal',h,reply,'air'),chapter('Freight',h,hook),
   chapter('Split','Fm7 Fm7 Ab Eb Fm7 Fm7 Dbmaj7 Cm7','0F4 2- 7F4 9- cC4|0- 6Ab3 8- cEb4|0C4 4Eb4 8Ab4 c-|0Bb4 4G4 8-|2F4 4- 7C4 9- cAb3|0F3 6- eC4|0Db4 8F4 cAb4|0G4 6Eb4 8C4 c-','lift'),
   chapter('Drums','Fm7 Fm7 Eb Cm7','0-|0-|0-|0- cC4 eEb4','dub'),
   chapter('Suspension','Bbm7 Ab Eb Fm7 Dbmaj7 Ab Eb Cm7','0F4 8Bb4|0Ab4 aEb4|0G4 8F4 cEb4|0C4 8-|0Db4 6F4 aAb4|0C5 8Ab4|0G4 6F4 8Eb4|0C4 c-','air'),
   chapter('Collision',h,hook,'lift'),chapter('Answer',h,reply),
   chapter('Track end','Dbmaj7 Cm7 Fm7 Fm7','0F4 7Ab4 bC5|0Bb4 6G4 aEb4|0C4 4Ab3 8F3 c-|0F3 8-','stop')
 ])
}
// Drum and bass. Long sub notes alternate with a two-step kick. The
// high counterline appears only after the first drop.
{
 const h='Bm9 Dmaj7 Amaj7 Em9 Gmaj7 Fsm7 Em9 Fs7'
 const hook='0B3 6F#4 aD4 cC#4|0A3 8- aD4 cF#4|0E4 7C#4 aA3|0G3 4B3 8F#4 e-|0G4 6F#4 8D4 cB3|0C#4 6A3 8F#3 c-|0G3 4B3 8E4 cF#4|0C#4 8A#3 c-'
 const high='2D5 6C#5 8B4 cF#4|0A4 8F#4 cD4|0C#4 6E4 aG#4|0B4 8G4 cE4|0F#4 4B4 8D5 e-|0C#5 6A4 8F#4 c-|0E4 4G4 6B4 aF#4|0C#4 6F#4 8A#4 cC#5'
 writeSong('deep',10,'Below the Buoys',172,'Two-step drums and a long sub line beneath a high answering phrase.',0,9.5,[
   groove('0a','4c','02468ace','0','0r9.5 ar5.7'),
   groove('0a','4c','0268ace','06','0r6.7 7f2.7 ar5.7'),
   groove('06a','4c','02468ace','08','0r5.7 6f3.7 ar5.7')
 ],[
   chapter('Surface',h,high,'air'),chapter('Dive',h,hook),
   chapter('Echo',h,high,'lift'),
   chapter('Undertow','Em9 Em9 Bm9 Bm9 Gmaj7 Amaj7 Bm9 Fs7','0E4 8F#4 cG4|0B4 8-|0F#4 8D4|0B3 c-|0G3 8B3 cD4|0C#4 8E4 cA4|0F#4 8D4 cB3|0A#3 8-','dub'),
   chapter('Still','Gmaj7 Dmaj7 Amaj7 Em9 Gmaj7 Dmaj7 Em9 Fs7','0D4 8F#4|0A4 8D5|0C#5 8A4|0B4 8G4|0F#4 8D4|0A3 8F#4|0E4 8B3|0A#3 c-','air'),
   chapter('Second dive',h,hook,'lift'),chapter('Echo',h,high),
   chapter('Ascent','Em9 Gmaj7 Dmaj7 Amaj7 Em9 Fs7 Bm9 Bm9','0B4 8G4|0D4 cB3|0F#4 8A4|0E4 8C#4|0B3 8G3|0A#3 8C#4|0D4 4C#4 8B3|0B3 a-')
 ])
}

// Duets have two scored lines. Each can answer in the gaps, take the
// lead, or overlap the other line at a cadence.
function duet(section,harmony,mode,first,call,second,answer){
 const bars=chapter(section,harmony,call,mode,first)
 const replies=answer.split('|')
 if(replies.length!==bars.length)throw Error(section+' reply count')
 bars.forEach((row,i)=>{
   row.reply={voice:second,line:songLine(replies[i])}
 })
 return bars
}
{
 const theme='Dm9 G13 Cmaj9 A7b9 Dm9 G13 Cmaj9 C6'
 const ask='2F4 4A4 6C5 8E5 b-|0-|0G4 3C5 6E5 8-|0- cC#5|0D5 6F5 8A5 a-|0- cB4|0C5 6G4 8E4 c-|0-'
 const answer='bA3 cC4 eF4|0B3 4D4 6E4 8B3 c-|8G3 aB3 cD4 eE4|0G4 4Bb4 8A4 b-|aF4 cE4 eD4|0B3 4F4 6A4 8G4 a-|cG3 eC4|0E4 6D4 8C4 c-'
 const bridge=duet('Piano takes the floor','Fmaj9 Fm7 Em7 A9 Dm7 G9 Em7 A7','lift','piano',
   '0A4 2C5 4E5 8C5 c-|0Ab4 4F4 8-|2G4 4B4 6D5 8F#5 c-|0E5 6C#5 8-|0D5 4A4 6F4 8D4 c-|0B3 4D4 6F4 8-|0E4 6G4 8B4 aD5 c-|0C#5 6A4 8-',
   'trumpet','cG5|0F5 6Eb5 8C5 c-|cB4|0C#5 6E5 8G5 c-|cA4|0B4 8D5 cF5|0G5 4- cB4|0E5 8C#5 cA4')
 writeSong('platform',2,'Across the Platform',132,'',.54,1.55,[
   groove('08','4c','0468ce','2a','0r3.8 4d3.8 8f3.8 cp3.8'),
   groove('0a','4c','048ce','06','0r3.8 4f3.8 8o3.8 cp3.8'),
   groove('08','4c','048c','6c','0r7.6 8f7')
 ],[
   duet('The call',theme,'band','trumpet',ask,'piano',answer),
   bridge,
   duet('Swapping seats',theme,'stop','piano',ask,'trumpet',
    'cF4 eA4|0B4 4D5 8G5 c-|8C5 aD5 cE5|0G5 6E5 8C#5 b-|aA4 cC5 eD5|0F5 4D5 8B4 a-|cE5|0D5 6C5 8G4 c-'),
   duet('In step','Am9 D9 Dm9 G13 Em7 A7 Dm9 G13','band','trumpet',
    '0E5 8C5 cB4|0A4 8- cF#4|0F4 4A4 8C5 cE5|0D5 8-|0B4 6D5 8E5|0G5 4E5 8C#5 cA4|0D5 8F5|0B4 4D5 8G5 c-',
    'piano','0C4 4E4 6G4 8A4 c-|2D4 6F#4 8A4 cC5|0D4 8F4 cG4|0B3 4D4 6F4 8G4 cA4|0G4 8E4 cB3|0C#4 4E4 8G4 cE4|0F4 4A4 8C5 cA4|0G4 8F4 cD4'),
   duet('Return',theme,'band','trumpet',ask,'piano',answer),
   duet('Doors close','Fmaj7 Fm7 Cmaj9 C6','lift','trumpet','0A4 6C5 8E5 c-|0Ab4 6C5 8-|0G4 6B4 8D5 cE5|0C5 8-','piano','cC4 eE4|0F4 8Ab4 cC5|0E4 8G4 cB4|0E4 8-')
 ])
}
{
 const h='E9 A9 E9 E9 A9 A9 E9 E9 B9 A9 E9 B9'
 const guitar='0E4 4G4 6G#4 8B4 c-|0-|4D5 6B4 8G4 cE4|0-|0A4 3C5 4C#5 8E5 c-|0- cA4|0B4 6G#4 8E4 c-|0-|0F#4 4A4 6B4 8D#5 e-|0C#5 4A4 8-|0G4 2G#4 4B4 8E5 c-|0-'
 const keys='cG#3 eB3|0C#4 6E4 8G4 cA4|0B3 4-|2E3 4G3 6G#3 8B3 cD4|0- cE4|0G4 4E4 6C#4 8A3 b-|cE3 eG3|0G#3 4B3 8D4 cE4|0-|8C#4 aE4 cG4 eA4|0- cG#4|0F#4 4D#4 8B3 cA3'
 writeSong('porch',6,'Two Chairs on the Porch',78,'',.69,2.4,[
   groove('08','4c','0268ae','6c','0r5.5 6f1.8 8o4 cl3.5'),
   groove('08e','4c','02468ace','2a','0r3.8 4t3.8 8f3.8 cp3.8'),
   groove('08','4c','048c','08','0r7 8f7')
 ],[
   duet('Front step',h,'band','native',guitar,'piano',keys),
   duet('The piano asks',h,'lift','piano',guitar,'native',
    'cB3 eD4|0E4 4G4 8A4 e-|0-|0B4 6G#4 8E4 c-|cA4|0C5 2C#5 4E5 8C#5 b-|cB4|0G4 4E4 8B3 c-|0-|8E4 aG4 cA4|0- cE4|0F#4 4D#4 8B3 c-'),
   duet('Lights out','Am7 Am7 Em7 B7','air','native','0C5 8A4|0-|0G4 8E4|0-','piano','8E4 cG4|0C4 6B3 8A3|0-|0F#4 4D#4 8B3 c-'),
   duet('Back and forth',h,'stop','native',guitar,'piano',keys),
   duet('Last word','A9 B9 E9 E9','band','native','0C#5 4A4 8-|0- cF#4|0E4 4G4 6G#4 8B4 cD5|0E5 9-','piano','8A3 cC#4|0D#4 6F#4 8B4 b-|0G#3 4B3 8D4 cG#4|0E4 9-')
 ])
}
{
 const h='Abmaj7 Eb6 Fm9 Cm7 Dbmaj7 Bbm7 Eb9 Ab6'
 const reed='0C5 6Eb5 8G5 d-|0-|2Ab4 6C5 8Eb5 cG5|0Eb5 6-|0F5 8Db5 cC5|0Bb4 6-|2G4 5Bb4 8Db5 cF5|0Eb5 8-'
 const rhodes='dEb4|0G4 5Bb4 8C5 cG4|0F4 3-|6G4 9Eb4 cC4|0Ab3 8F4 c-|6Db4 9F4 cAb4|0Bb3 4-|8C4 bEb4 eAb4'
 writeSong('window',4,'Window Seat',81,'',.08,4.7,[
   groove('069','4c','02468ace','09','0r6 7f3 bo3'),
   groove('03a','4c','02468ace','06','0r5 6o2 af3 ep1.8'),
   groove('08b','4c','02468ace','07c','0r3 4f3 8o3 cp3')
 ],[
   duet('A glance',h,'band','clarinet',reed,'electricPiano',rhodes),
   duet('The reply',h,'lift','electricPiano',reed,'clarinet','cC5|0Bb4 6G4 8Eb4 c-|0C5 2-|6Eb5 9G5 cBb5|0Ab5 8F5 c-|6Bb4 9Db5 cF5|0G5 4-|8C5 bBb4 eAb4'),
   duet('Passing lights','Fm7 Cm7 Dbmaj7 Eb6 Fm7 Bbm7 Db9 C7','air','clarinet',
    '0Ab4 8C5|0G4 8-|0F4 4Ab4 8C5|0Bb4 c-|0C5 6Ab4 8F4|0-|0F4 6Ab4 8Cb5|0E5 8-',
    'electricPiano','0F4 6-|6Eb4 8G4 cBb4|0Db4 8F4|8G4 cC5|0C4 6-|0Db4 4F4 8Ab4 cBb4|0Db4 8F4|8G4 cE4'),
   duet('Together',h,'lift','clarinet',reed,'electricPiano',rhodes),
   duet('Streetlight','Dbmaj7 Eb9 Abmaj7 Ab6','band','clarinet','0F5 6Eb5 8C5|0Db5 8-|2C5 6Bb4 8Ab4|0Ab4 8-','electricPiano','0Ab3 8F4|0G4 4Bb4 8Db5 cG4|0Eb4 8C4|0Eb4 8-')
 ])
}

// A one-drop with a long space before the first bass answer.
{
 const verse='G G C G Em D C G'
 const tune='6B4 aA4 cG4|6- cD4|0E4 6G4 a-|4D4 8-|2G4 6B4 aD5|0A4 8- cF#4|0G4 6E4 cD4|0G4 8-'
 writeSong('lantern',0,'Ember Bay',73,'',.04,1.05,[
  groove('8','8','02468ace','26ae','3r4 9f2 co3'),
  groove('8e','8','0268ae','26ae','0r6 ar2 df2'),
  groove('08','8','02468ace','267ae','0r3 6f2 8o4 er2')
 ],[
  chapter('Shore',verse,tune),
  chapter('Low tide','Em Em C D','0-|0- eB4|0G4 6-|0-','dub'),
  duet('Beacon','C G C D','lift','trumpet','0E5 6D5 8-|0-|2C5 6B4 a-|0-','piano','0-|4D4 6G4 aB4 c-|0-|2A4 6F#4 aD4'),
  chapter('Shore',verse,tune,'band','trumpet'),
  chapter('Current','Em D C C','0B4 aG4|0A4 6-|4G4 8E4|0-','lift'),
  chapter('Harbour','C D G G','2E4 6G4|2F#4 6A4|0B4 6A4 cG4|0-')
 ])
}
// Half-time hook in a low register, cut short by the rhythm section.
{
 const loop='Cm Cm Dbmaj7 Cm Cm Ab G7 Cm'
 const hook='0C4 3- 7G4 9- eEb4|0C4 4-|6Db4 8- bF4 d-|0Eb4 4C4 6-|0C4 3- 7G4 9- eBb4|0Ab4 5- bEb4|0D4 4- aB3|0C4 6-'
 writeSong('steps',1,'Concrete Steps',87,'',.115,2.1,[
  groove('037a','48c','02468ace','07','0r6 7o2 ar5'),
  groove('06bd','4c','024689acef','0b','0r5 6f4 br2 do2'),
  groove('029e','4bc','023468ace','29e','0r8 9o3 er2')
 ],[
  chapter('Block',loop,hook,'band','piano'),
  chapter('Cut','Cm Cm Dbmaj7 Cm','0C5 2-|0-|0Db5 2-|0-','stop','piano'),
  chapter('Tunnel','Fm7 Cm Fm7 G7','3Ab4 7G4 bF4|0Eb4 6-|3C5 7Ab4 bG4|0D4 4-','lift','electricPiano'),
  chapter('Block',loop,hook,'band','piano'),
  chapter('Drums','Cm Cm Cm G7','0-|0-|0-|0- cB3','dub'),
  chapter('Exit','Ab Fm7 G7 Cm','0C4 6Eb4|0F4 6-|7D4 bB3|0C4 4-','stop','piano')
 ])
}
{
 const riff='0E4 2- 5G4 7A4 9- cB4 e-|3D5 5B4 7- aA4 c-|0E4 2- 5G4 7A4 9- cB4 e-|0D5 3- 6E5 8-'
 const vamp='E9 E9 E9 E9'
 const answer='0-|8G4 aE4 c-|0-|9A4 bG4 dE4'
 writeSong('brass',3,'Brass Knuckles',108,'',.022,.78,[
  groove('03a','4c','02468ace','27be','0r3 3o2 7l2 af2 er1'),
  groove('069e','4bc','024678ae','16ad','0r4 6f2 9l2 co2'),
  groove('038b','4c','02468acef','257ad','0r2 3o2 6l1 8f2 br3')
 ],[
  chapter('Downbeat',vamp,riff,'band','trumpet'),
  duet('Trade',vamp,'band','trumpet',riff,'electricPiano',answer),
  chapter('Climb','A9 A9 B9 B9','0C#5 3- aE5 c-|6G5 8- cE5|0D#5 3- aF#5 c-|6A5 8- cF#5','lift','trumpet'),
  chapter('Cuts',vamp,'0E5 2-|0-|0D5 2-|0- bB4 dD5','stop','trumpet'),
  chapter('Pocket',vamp,'0-|0- aB4 dG4|0E4 3-|0-','dub'),
  duet('Trade',vamp,'lift','trumpet',riff,'electricPiano',answer),
  chapter('Detour','G9 A9 G9 B9','2B4 5D5 7-|2C#5 5E5 7-|2B4 5D5 7-|2D#5 5F#5 7-','band','trumpet'),
  chapter('Downbeat',vamp,riff,'stop','trumpet')
 ])
}
{
 const h='Fmaj9 Fm9 Em7 A7b9 Dm9 G13 Cmaj9 C7'
 const line='0A4 aC5 eG4|0Ab4 8G4 cF4|0E4 aG4|0Bb4 6A4 cE4|0F4 6E4 aD4|0B3 6D4 aE4|0G4 c-|6E4 aG4 eBb4'
 writeSong('linen',5,'White Linen',84,'',0,3.8,[
  groove('068e','6c','02468ace','036a','0r6 8f6'),
  groove('068e','48e','02468ace','148b','0r6 8f5 ep2'),
  groove('068e','6ce','02468ace','0369c','0r5 6o2 8f6')
 ],[
  chapter('Veranda',h,line),
  chapter('Shade','Bbmaj7 Ebmaj7 Am7 D9 Gm7 C9 Fmaj7 C7','0D5 6C5 aA4|0G4 8-|6E4 aG4|0F#4 8A4|0Bb4 6D5|0E5 6D5 aC5|0A4 a-|0- cG4','lift','clarinet'),
  chapter('Still air','Fmaj7 Fm7 Em7 A7','0A4 cG4|0Ab4 cF4|0G4 cE4|0C#4 8-','air'),
  chapter('Veranda',h,line,'band','clarinet'),
  chapter('Fold','Dm9 G13 Cmaj9 C6','2F4 6A4 aC5|0B4 6A4 aF4|0E4 8D4|0C4 8-')
 ])
}

// A short, scored exchange can temporarily replace the repeating groove.
// Empty parts are intentional rests. Bar and visual cue timing stay intact.
function exchange(rows,backing){
 if(rows.length!==backing.length)throw Error('Missing exchange bar')
 return rows.map((row,i)=>({...row,backing:backing[i]}))
}
// A descending minor turnaround, with a bright middle eight.
{
 const h='Dm9 G13 Cmaj9 Fmaj7 Bdim E7b9 Am9 A7'
 const head='2F4 6A4 aC5 eE5|0D5 6B4 a-|4G4 6B4 8D5 cE5|0C5 8- eA4|0F4 6D4 aB3|0G#4 6B4 8D5 cF5|0E5 aC5 cA4|0- aG4 cC#5'
 const bridge='Bbmaj7 C9 Fmaj9 F6 Dm9 G9 Cmaj7 E7'
 writeSong('awning',2,'Under the Awning',104,'',.46,2.4,[
  groove('0a','4c','0468ce','2a','0r7 8f4 cp3'),
  groove('08','4c','02468ce','06c','0r3 4d3 8f3 cp3'),
  groove('08','4c','0468ce','6a','0r3 4f3 8o3 cp3')
 ],[
  chapter('Rain check',h,head,'band','piano'),
  chapter('Open sky',bridge,'0D5 6F5 8A5|0G5 8E5 c-|2C5 6A4 8G4|0F4 a-|4A4 6D5 aF5|0E5 6D5 cB4|0G4 8- cE4|0G#4 6B4 aD5','lift','clarinet'),
  chapter('Puddles','Dm9 G13 Cmaj9 Fmaj7','0A4 6F4 aD4|0B3 8-|6E4 8G4 cD5|0C5 6-','air','piano'),
  chapter('Corner','Bdim E7b9 Am9 A7','0D5 6F5 8-|0B4 aG#4|0A4 6C5 aE5|0G5 8-','band','clarinet'),
  exchange(duet('Trading twos','Dm9 G13 Cmaj9 A7 Dm9 G13 Em7 A7','band',
   'piano','0D4 4F4 6A4 aC5|0B4 6G4 8-|0-|0- eE4|0F4 6E4 8D4 a-|0-|0G4 6B4 aD5|0C#5 6-',
   'clarinet','0-|aB4 cD5|0E5 6G5 aE5|0C#5 8A4 c-|aF4 cA4|0B4 6D5 aF5 c-|0-|8A4 aG4 cE4 e-'),[
   groove('0','','048c','','0r7 8f6'),groove('08','4','0468c','','0r4 4f4 8o4'),
   groove('0','c','048ce','6','0r7 8f6'),groove('08','4','0468c','0','0r4 4f4 8o4 cp3'),
   groove('0','','048c','','0r7 8f6'),groove('08','4','0468ce','2','0r4 4d4 8f4 cp3'),
   groove('0','4','048c','','0r7 8f6'),groove('08','6c','04a','','0r6 8f4')
  ]),
  chapter('Rain check',h,head,'lift','piano'),
  chapter('Home','Dm9 E7 Am9 Am6','2F4 6A4 aD5|0B4 6G#4 cE4|0C4 6E4 aB4|0A4 8-')
 ])
}
{
 const h='Dmaj7 Fsm7 Gmaj7 Em9 Bm9 A9 Gmaj7 A13'
 const verse='0- aF#4 cA4|0C#5 8B4 aA4|0G4 cB4|0F#4 8-|3D4 6F#4 aA4|0B4 8G4 cE4|0D4 8- aG4|0A4 6-'
 const rise='Gmaj7 A13 Fsm7 B7 Em9 A9 Dmaj7 D7'
 writeSong('velvet',4,'Velvet Sunday',69,'',.27,5.5,[
  groove('07a','4c','0268ae','0a','0r6 7f2 ao4'),
  groove('038','4c','02468ace','06','0r3 3f4 8r5 ep2'),
  groove('06b','4c','0268ace','069','0r5 6f4 bo3 ep2')
 ],[
  chapter('Curtains',h,verse,'band','electricPiano'),
  chapter('Sunroom',rise,'0B4 6D5 aF#5|0E5 6C#5 a-|0A4 8C#5|0D#5 8F#5|0G5 aE5|0C#5 6A4 cG4|0F#4 8-|6A4 aC5','lift','clarinet'),
  chapter('Hush','Gmaj7 Fsm7 Em9 A9','0B4 8-|6A4 cF#4|0G4 8B4|0A4 8-','air'),
  duet('After a breath','Gmaj7 Fsm7 Em9 A13','band','clarinet',
   '2B4 6D5 9-|0- cA4|0B4 6G4 8-|0- aC#5 cE5 e-','electricPiano',
   'bD4 dF#4|0A4 6C#5 8-|aE4 cG4 eB4|0A4 6-'),
  chapter('Curtains',h,verse,'band','clarinet'),
  chapter('Fade','Gmaj7 A13 Dmaj7 Dmaj7','0D5 8B4|0A4 6G4|0F#4 cE4|0D4 8-','band','electricPiano')
 ])
}
{
 const h='Am7 D9 Am7 D9 Fmaj7 G13 Cmaj9 E7'
 const hook='0A4 3C5 6- aE5 c-|2F#5 6E5 8D5 c-|0A4 3C5 6- aG5 c-|2F#5 6D5 8-|0E5 6C5 aA4|0B4 6D5 aE5|0G5 8E5 c-|6B4 8D5 cG#4'
 writeSong('skate',8,'Roller Palace',116,'',.01,.92,[
  groove('048c','4c','26ae','267ae','0r3 3o1 4f2 6o2 8r3 bo1 cf2 eo2'),
  groove('048c','4c','0268ae','16abe','0r2 2f2 4o3 7f1 8r3 co2 ep2'),
  groove('048c','4c','02468ace','26ade','0r2 2o2 4r2 6o2 8f2 ao2 cr2 eo2')
 ],[
  chapter('Wheels',h,hook),
  chapter('Spotlight','Fmaj7 G13 Em7 Am7 Fmaj7 G13 E7 E7','2A4 6C5 aE5|0D5 6-|2G4 6B4 aD5|0C5 6-|2A4 6C5 aF5|0E5 6D5 aB4|0G#4 4B4 8D5 c-|0E5 4-','lift','trumpet'),
  chapter('Spin','Am7 D9 Am7 E7','0-|0- cA4 e-|0-|0- cB4 eG#4','dub'),
  exchange(duet('Pairs','Am7 D9 Fmaj7 E7','band','native',
   '0A4 3C5 6-|0- aF#4 cA4 e-|0A4 3C5 6E5 8-|0-','trumpet',
   '8E5 bG5 e-|0F#5 3E5 6-|aC5 cA4 e-|0B4 3D5 6E5 8-'),[
   groove('048c','4c','26ae','ae','0r2 2o2 4f2 6o2 8r3 co3'),
   groove('048c','4c','26ae','26','0r3 4o2 6f2 8r3 co3'),
   groove('048c','4c','26ae','ae','0r2 2f2 4o3 8r3 co3'),
   groove('048','4c','26','','0r3 4f3 8o2 bl1 do1 ep2')
  ]),
  chapter('Wheels',h,hook,'lift','trumpet'),
  chapter('Last lap','Fmaj7 G13 E7 Am7','0A4 2- aC5 c-|0B4 6D5 8-|0E5 2- aB4 c-|0A4 4-','stop')
 ])
}
{
 const h='Dm7 Dm7 Ebmaj7 Dm7 Bbmaj7 Gm7 A7 Dm7'
 const cut='0D4 2- 7A3 9- dC4|0D4 4-|3Bb3 5- aG3|0F3 6- eA3|0Bb3 8F4 c-|6D4 9- cBb3|0A3 4- bC#4|0D4 6-'
 writeSong('wire',9,'Live Wire',166,'',.095,2.6,[
  groove('039','47c','0268abe','3b','0r8 9f4'),
  groove('06b','49ce','02368ad','07','0r5 6r4 bf4'),
  groove('03a','46bcf','025789de','29','0r3 3f5 ar6')
 ],[
  chapter('Fuse',h,cut),
  chapter('Arc',h,'0A4 cF4|0D4 8-|0Eb4 6G4 cBb4|0A4 8-|0F4 6D4|0G4 8Bb4|0E4 cC#4|0D4 6-','lift','electricPiano'),
  chapter('Short circuit','Dm7 Dm7 Ebmaj7 A7','0-|0-|0-|0- eA3','dub'),
  exchange(chapter('Relay','Dm7 Dm7 Ebmaj7 A7','0-|0-|0-|0- cA3 eC#4'),[
   groove('0','','08','','0r3 3f2 6r4 al2 dr2'),
   groove('039','47acf','0268be','',''),
   groove('06','4','028','','0r4 6f2 8r4'),
   groove('03a','4679ce','028b','','0r3')
  ]),
  chapter('Fuse',h,cut,'lift'),
  chapter('Trip','Gm7 Bbmaj7 A7 Dm7','0G3 3- aD4|0Bb3 8-|0A3 4- cC#4|0D4 4-')
 ])
}
{
 const h='Em9 Cmaj7 Am9 B7 Em9 Gmaj7 Cmaj7 B7sus'
 const tide='0B3 6E4 a- eG4|0E4 8-|4C4 6B3 aA3|0F#3 8-|0B3 6E4 a- eG4|0A4 8F#4|0E4 cD4|0B3 8-'
 writeSong('drift',10,'Breakwater',174,'',0,7.2,[
  groove('0a','4c','0268ae','0','0r9 ar6'),
  groove('07a','4c','02468ace','07','0r7 7f3 ar6'),
  groove('03a','4c','024689ace','28','0r3 3r6 af6')
 ],[
  chapter('Channel',h,tide),
  chapter('Pressure','Am9 Em9 Cmaj7 B7','0E4 6C4 8-|0B3 aG3|0C4 8E4|0D#4 8-','dub'),
  chapter('Float','Gmaj7 Dmaj7 Am9 B7','0F#4 aD4|0A4 cF#4|0E4 8C4|0B3 8-','air','electricPiano'),
  exchange(duet('Sonar','Em9 Cmaj7 Am9 B7','band','electricPiano',
   '0E4 6G4 8-|0- aB3 cE4|0- 8C4 cE4|0D#4 6-','native',
   'aB3 eG3|0E3 6-|0A3 6-|8B3 aF#3 c-'),[
   groove('0a','4c','26ae','','0r8'),
   groove('0a','4c','26ae','','8r8'),
   groove('0a','4c','26ae','','8r8'),
   groove('0a','4','26','','0r6')
  ]),
  chapter('Riptide',h,tide,'lift'),
  chapter('Return','Am9 B7 Em9 Em9 Am9 B7 Em9 Em9','0C4 6E4|0D#4 8B3|0E4 aF#4|0G4 8-|0A4 6G4|0F#4 aD#4|0E4 8B3|0E3 8-')
 ])
}

// A piano pickup becomes a horn theme, then a duet. The last phrase
// hands the same two notes back to the pianist for the loop.
{
 const home='Gmaj7 B7 Em9 A9 Am9 D13 Gmaj7 D9'
 const head='0B4 6D5 aA4 c-|2F#4 6A4 8D#5 c-|0E5 aB4 cG4|0F#4 6E4 a-|2E4 6G4 aB4 eC5|0B4 6A4 8F#4 cD4|0G4 aB4|0A4 6- aD4 cF#4'
 const turn='Cmaj9 Cm7 Bm7 E7b9 Am9 D9 Gmaj7 G7'
 const call='0E5 6D5 8-|0-|2B4 6D5 aF#5 c-|0-|0C5 6B4 a-|0- cA4|0B4 6D5 a-|0-'
 const reply='aG4 cB4|0Eb5 6D5 aC5 c-|0- cA4|0G#4 6B4 aD5|0- cE4|0F#4 6A4 8-|cF#4|0G4 6B4 aD5 cF5'
 writeSong('lanterns',2,'When the Lights Return',98,'',.48,2.7,[
  groove('0','c','048ce','06','0r7 8f6'),
  groove('08','4c','0468c','2a','0r6 8f4 cp3'),
  groove('08','4c','0468ce','26c','0r3.6 4d3.6 8f3.6 cp3.6')
 ],[
  chapter('First light',home,'0B4 6D5 a-|0- cF#4|0G4 8B4|0A4 6-|6E4 aG4|0F#4 8A4|0G4 6-|0- aD4 cF#4','air','piano'),
  chapter('Downstairs',home,head,'band','piano'),
  duet('Two voices',turn,'band','trumpet',call,'piano',reply),
  chapter('The crowd',home,'0B4 6D5 8G5 cF#5|0D#5 6B4 8F#4 cA4|0G4 6B4 aE5|0C#5 6B4 aA4 c-|0E5 6D5 8C5 cB4|0A4 6F#4 aD4|0G4 6B4 aD5 cF#5|0E5 6D5 8-','lift','trumpet'),
  chapter('Blackout','Em9 Em9 Am9 B7','0-|0-|0-|0- cF#4','dub','piano'),
  chapter('One light','Em9 A9 Am9 D9','0G4 aB4|0C#5 6B4 a-|0C5 8E4|0F#4 8-','air','piano'),
  duet('Across the room',turn,'band','piano',call,'trumpet',reply),
  duet('Lights return',home,'lift','trumpet',head,'piano','cG4 eD4|0-|0- cE4|aC#4 cE4|0-|0- eA3|0- 6D4 8F#4|0D4 6-'),
  chapter('Empty chairs','Cmaj9 Cm7 Gmaj7 E7 Am9 D9 Gmaj7 G6','0E5 6D5 a-|0Eb5 8C5|0B4 6D5 aA4|0G#4 8-|2E4 6G4 aB4|0A4 6F#4|0G4 8-|0- aD4 cF#4','air','piano')
 ])
}
