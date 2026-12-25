import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {stripTypeScriptTypes} from 'node:module'
const read=p=>readFile(p,'utf8')
const game=stripTypeScriptTypes(await read('lib/game.ts'))
const region=(await read('lib/threads.mjs')).replace(/^import .*\n/,'')
const js=(game+'\n'+region).replace(/^export /gm,'')
const page=await read('threads/index.html')
const css=await read('threads/screen.css')
const ui=await read('threads/interface.js')
await mkdir('public',{recursive:true})
await writeFile('public/Threads.html',page.replace('/* STYLE */',()=>css).replace('/* ENGINE */',()=>js).replace('/* UI */',()=>ui))
