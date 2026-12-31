const assert=require('node:assert/strict')
const read=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')
const page=require('node:fs').readFileSync('src/page.html','utf8')
assert(page.indexOf('id="song"')<page.indexOf('id="sectionRow"'))
assert(page.indexOf('id="sectionRow"')<page.indexOf('id="again"'))
assert(page.indexOf('id="again"')<page.indexOf('id="scene"'))
const nodes={},small={}
const document={getElementById:id=>nodes[id]??={},querySelector:()=>small}
const controls=read('controls'),moods=read('moods')
new Function('assert','document','small',['score','songs','catalogue'].map(read).join('\n')+
 moods.slice(moods.indexOf('const songOrder'),moods.indexOf('const pick='))+
 'let style=2;'+controls.slice(controls.indexOf('function songControls'),controls.indexOf('function chords()'))+`
$('style').options=styles.map((_,i)=>({text:String(i)}))
songControls()
assert($('sectionRow').hidden)
assert.match($('again').textContent,/Another like this/)
for(const id of songOrder){
 songId=id
 const song=songs[id]
 style=song.style
 songControls()
 assert(!$('sectionRow').hidden)
 assert.equal($('again').textContent,'Next song · '+songs[nextSongId()].name)
 for(let b=0;b<song.bars.length;b++){
   showLoop(0,0,null,Math.floor(b/4))
   assert.equal($('songSection').textContent,song.bars[b].section)
   assert(small.textContent.endsWith(' · '+song.bars[b].section))
 }
}
`)(assert,document,small)
