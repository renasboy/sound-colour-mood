import {readFileSync,writeFileSync} from 'node:fs'
const root=new URL('.',import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')
// One shared script scope keeps the release usable directly from disk.
const order=['score','songs','catalogue','kit','upright','piano','guitar','electricPiano','electricGuitar','trumpet','clarinet','electricBass','synth','audio','wake','controls','scenes','moods','player']
const js=order.map(name=>read('src/'+name+'.js')).join('')
new Function(js)
const html=read('src/page.html').replace('@@CSS@@',()=>read('src/style.css')).replace('@@JS@@',()=>js)
if(process.argv.includes('--check')){
 if(html!==read('index.html'))throw Error('Run node build.mjs and commit index.html')
}else writeFileSync(new URL('index.html',root),html)
