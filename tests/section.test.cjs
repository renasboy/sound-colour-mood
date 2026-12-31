const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')
const page=require('node:fs').readFileSync('src/page.html','utf8')
const visible=page.split('<div hidden>')[0]
assert.doesNotMatch(visible,/Next song|Original jam|sectionRow|songHelp|<summary>More|Melody|Pattern/)
assert.doesNotMatch(visible,/Another like this|Surprise me/)
assert.match(visible,/Surprise<\/button>.*Similar<\/button>/)
assert.match(visible,/id="settings"[^>]+aria-label="Settings"/)
assert.match(visible,/id="playLabel">Play</)
assert.doesNotMatch(read('controls'),/button\.textContent=playing/)
let pos=-1
for(const id of ['id="surprise"','id="again"','id="settings"','id="song"','id="scene"','id="volume"','id="awake"','Favourites','How to play']){
 const at=visible.indexOf(id)
 assert(at>pos,id)
 pos=at
}
const nodes={},small={}
const document={getElementById:id=>nodes[id]??={},querySelector:()=>small}
const controls=read('controls'),moods=read('moods')
new Function('assert','document','small',['score','songs','catalogue'].map(read).join('\n')+
 moods.slice(moods.indexOf('const sessionTitles'),moods.indexOf('const pick='))+
 'let style=2;'+controls.slice(controls.indexOf('function songControls'),controls.indexOf('function chords()'))+`
$('style').options=styles.map((_,i)=>({text:String(i)}))
for(const {st,id} of songOrder){
 songId=id
 const song=songs[id]
 style=st
 songControls()
 assert.equal($('song').value,id)
 assert($('song').innerHTML.includes(song?.name||sessionTitles[st]))
 if(!song)continue
 for(let b=0;b<song.bars.length;b++){
   showLoop(0,0,null,Math.floor(b/4))
   assert(small.textContent.endsWith(' · '+song.bars[b].section))
 }
}
`)(assert,document,small)
assert.match(visible,/<summary>Favourites \(/)
assert.match(visible,/Use Fullscreen <svg width="16" height="16"/)
for(const id of ['save','done','resetPrefs'])assert(visible.includes('<button id="'+id+'"><svg aria-hidden="true"'))
