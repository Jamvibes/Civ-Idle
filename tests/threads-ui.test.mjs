import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
test('standalone controller actions, settings, saves, and all five panels',async()=>{
 const nodes={},storage=new Map()
 const el=id=>nodes[id]??={innerHTML:'',scrollLeft:0,querySelector:()=>null,contains:()=>false,
  insertAdjacentHTML(){},showModal(){this.open=true},close(){this.open=false},select(){}}
 const context=vm.createContext({structuredClone,innerWidth:390,window:{addEventListener(){}},
   document:{body:{},getElementById:el,addEventListener(){}},setInterval(){},setTimeout(){},
   localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}})
 const read=p=>fs.readFileSync(p,'utf8')
 const code=stripTypeScriptTypes(read('lib/game.ts'))+'\n'+read('lib/threads.mjs').replace(/^import .*\n/,'')+'\n'+read('threads/interface.js')
 const run=code=>vm.runInContext(code,context)
 run(code.replace('let s=world()', 'let s=world(1)').replace(/^export /gm,''))
 const act=a=>run('action('+JSON.stringify(a)+')')
 assert.doesNotMatch(nodes.panel.innerHTML,/Use shelter plan/)
 assert.match(nodes.panel.innerHTML,/width:108px;height:108px/)
 assert.doesNotMatch(nodes.detail.innerHTML,/Priority target/)
 await act('tab:Workforce');await act('auto')
 assert.equal(run('current().auto'),false)
 assert.doesNotMatch(nodes.panel.innerHTML,/Automatic staffing|Target/)
 for(const k of ['hunter','hunter','gatherer','gatherer','gatherer'])await act('plus:'+k)
 await act('pause')
 for(const [seconds,roles] of [[60,['knapper','woodcutter']],[10,['toolmaker']],[10,['hideworker','shelterbuilder']],[220,['hearthkeeper','claydigger']],[40,['potter']],[60,['scribe']],[360,[]]]){
  run('prev-='+seconds*1000+';tick()')
  if(seconds>=60){assert.match(nodes.inside.innerHTML,/Population/);await act('close')}
  for(const id of roles){
   assert.match(nodes.panel.innerHTML,new RegExp('plus:'+id))
   await act('plus:'+id)
  }
 }
 assert.match(nodes.panel.innerHTML,/Automatic staffing/)
 await act('auto');assert.match(nodes.panel.innerHTML,/Target/)
 run('prev-=3600000;tick()')
 await act('close');await act('tab:Chronicle')
 assert.match(nodes.panel.innerHTML,/River navigation/)
 await act('tab:Projects');await act('project:harbour')
 run('prev-=400000;tick()');await act('close')
 await act('tab:Land');el('destination').value='forest';await act('found')
 await act('town:1');await act('tab:Village')
 assert.match(nodes.place.innerHTML,/Juniper/)
 await act('settings');await act('large');await act('motion')
 assert.ok(run("validate(restore(localStorage.getItem(saveKey)))"))
 assert.match(nodes.saved.textContent,/Saved/)
})
