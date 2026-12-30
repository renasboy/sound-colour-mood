$('play').onclick=async()=>{
 const button=$('play')
 button.disabled=true
 try{
   if(!ctx){
     ctx=new AudioContext()
     ctx.addEventListener('statechange',syncScreen)
     master=ctx.createGain();master.gain.value=$('volume').value/100*.57
     master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination)
     setupRoom()
     loadKit()
     loadUpright()
     loadPiano()
     loadGuitar()
     loadBand()
     restart()
   }
   if(playing){clearInterval(timer);await ctx.suspend();playing=false}
   else{await ctx.resume();playing=true;schedule();timer=setInterval(schedule,25)}
   if(playing)stage.classList.toggle('started',true)
   button.textContent=playing?'Ⅱ　Pause':'▶　Play'
 }catch(e){if(stage.classList.contains('immersive'))immerse(false);$('error').textContent=e.message}
 finally{button.disabled=false;syncScreen()}
}
$('volume').oninput=()=>{if(ctx)master.gain.setTargetAtTime($('volume').value/100*.57,ctx.currentTime,.02)}
$('tempo').onchange=$('rhythm').onchange=updatePool
$('tempo').oninput=()=>{manual=true}
$('key').innerHTML=names.map((n,i)=>'<option value="'+(i>6?i-12:i)+'">'+n+'</option>').join('')
$('key').value='-5'
function melodyMenu(){
 const selected=Number($('melody').value||-1)
 const other=melodyNames.map((_,id)=>id).filter(id=>!pool.includes(id))
 const options=ids=>ids.map(id=>'<option value="'+id+'">'+melodyNames[id]+'</option>').join('')
 $('melody').innerHTML='<option value="-1">Auto · 16 bars</option>'+
   '<optgroup label="Matched to groove">'+options(pool)+'</optgroup>'+
   '<optgroup label="Other melodies">'+options(other)+'</optgroup>'
 $('melody').value=String(selected)
}
$('melody').onchange=()=>{
 if(playing)document.querySelector('small').textContent='New melody on the next bar'
 else{
   chooseTune(Number($('melody').value),bar)
   showLoop(currentLoop)
 }
}
$('loop').innerHTML=loops.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')
const commonOptions=$('loop').innerHTML
function sceneIndex(){
 return $('scene').selectedIndex||[9,3,3,4,5,2,3,10,4,6,7][style]
}
function caption(){
 $('world').textContent=$('scene').options[sceneIndex()].text
}
$('scene').onchange=caption
function moveScene(direction){
 const scene=$('scene'),count=scene.options.length-1
 scene.selectedIndex=1+(sceneIndex()-1+direction+count)%count
 caption()
}
$('prev').onclick=()=>moveScene(-1)
$('nextScene').onclick=()=>moveScene(1)
let swipe
const stage=document.querySelector('main')
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button,footer,header'))return
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY}
 stage.setPointerCapture(e.pointerId)
}
stage.onpointercancel=()=>{swipe=null}
stage.onpointerup=e=>{
 if(!swipe||swipe.id!==e.pointerId)return
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y
 swipe=null
 if(Math.hypot(dx,dy)<12)touchAt(e.clientX,e.clientY)
 if(Math.abs(dx)>48&&Math.abs(dx)>1.6*Math.abs(dy))moveScene(dx<0?1:-1)
}
$('settings').onclick=()=>$('panel').showModal()
$('done').onclick=()=>$('panel').close()
$('panel').onclick=e=>{
 if(e.target===$('panel')){
   const r=e.target.getBoundingClientRect()
   if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)e.target.close()
 }
}
$('arrangement').onchange=()=>{
 document.querySelector('small').textContent=playing?'Change on next bar':$('arrangement').value==='classic'?'Original':$('arrangement').value==='jam'?'Jam':'Variations'
}
$('jazz').innerHTML=Object.entries(jazzSets).map(([id,set])=>'<option value="'+id+'">'+set.name+'</option>').join('')+'<option value="auto">Auto</option>'
$('jazz').value='original'
function jazzCaption(){
 const set=jazzSets[jazzId]
 const auto=$('jazz').value==='auto'
 $('jazzHelp').textContent=(auto?set.name+' · ':'')+$('tempo').value+' BPM · '+set.description+
   (auto?' Another like this picks a different arrangement.':'')
}
$('jazz').onchange=()=>{
 if(style!==2)return
 finishBeat()
 jazzId=resolveJazz($('jazz').value)
 const base=Math.round(112*(moods[Number(moodSelect.value)]?.speed??1))
 $('tempo').value=jazzTempo(jazzId,base)
 // Retain the current lead, player and progression for a direct comparison.
 // Refresh the future Auto choices without replacing the sounding melody.
 const current=tune
 updatePool()
 tune=current
 jazzCaption()
 chords()
}
let heardLoop=7,heardTune=5
function showLoop(index,pass=$('arrangement').value==='classic'?-1:0,spot,page=0,activeTune=tune){
 heardLoop=index;heardTune=activeTune
 const detail=spot||(listening===2?'Backing only':melodyNames[activeTune])
 const progression=index===-3?charts[style].name:loops[index][0]
 const title=style===2&&jazzId!=='original'?'Jazz · '+jazzSets[jazzId].name:$('style').options[style].text
 document.querySelector('small').textContent=[title,progression,detail].join(' · ')
 if(index===-3){
   const chart=charts[style],start=page*4%chart.degrees.length
   const labels=chart.degrees.slice(start,start+4).map((d,i)=>chordLabel(d,Number($('key').value),style,true)+chart.suffix[start+i])
   $('progress').innerHTML=labels.map(n=>'<span>'+n+'</span>').join('')
   return
 }
 $('progress').innerHTML=loops[index][1].map(d=>'<span>'+chordLabel(d,Number($('key').value),style,loops[index][2])+'</span>').join('')
}
function chords(){
 bar=0
 choose(Number($('loop').value))
 showLoop(currentLoop)
 restart()
}
$('loop').onchange=()=>{
 updatePool()
 reshuffle=true
 if(!playing)chords()
 else document.querySelector('small').textContent='Next bar · '+(loops[Number($('loop').value)]?.[0]||charts[style].name)
}
$('style').onchange=()=>{
 const st=$('style').selectedIndex
 const id=Number(moodSelect.value)
 const compatible=moods[id]?.styles.includes(st)
 const mood=compatible?id:-1
 applyMix(defaultMix(mood,st,$('scene').selectedIndex))
}
function select(i,presetLoop,avoid){
 const old=$('loop').value
 style=i
 $('jazzOptions').hidden=i!==2
 $('guitarOptions').hidden=i!==5
 $('uprightOptions').hidden=![2,5,7].includes(i)
 $('pianoOptions').hidden=![2,6,7].includes(i)
 for(const name of Object.keys(bandParts)){
   const part=bandParts[name][i]
   $(name+'Options').hidden=!part
   if(part)$(name+'Role').textContent=part==='both'?'Chords and melody':part==='keys'?'Chords':part==='bass'?'Bass line':'Melody'
 }
 caption()
 $('loop').innerHTML=(charts[i]?'<option value="-3">'+charts[i].name+'</option>':'')+commonOptions
 $('loop').value=charts[i]?'-3':old==='-3'||!ctx?String(loops.length-1):old
 if(presetLoop!==undefined)$('loop').value=String(presetLoop)
 $('style').selectedIndex=i
 document.body.style.setProperty('--accent',styles[i].colors[0])
 document.body.style.setProperty('--glow',styles[i].glow)
 if(!manual){$('tempo').value=styles[i].bpm}
 if(i===2)jazzCaption()
 updatePool()
 chooseTune(Number($('melody').value),0,true)
 if(tune===avoid&&selection===-1){
   tune=pick(pool.filter(n=>n!==avoid))
   beginCycle(0)
 }
 listening=$('listen').selectedIndex
 chords()
}

