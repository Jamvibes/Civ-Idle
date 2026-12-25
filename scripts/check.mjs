import {advance,initialState,visibleConcepts,chooseWork,availableWorks,assign,technologies,validSave} from '../lib/game.ts'
console.log(technologies.length,'discoveries. Times in simulated seconds.')
for(let seed=1;seed<=1;seed++){
 let g=initialState();g.paused=false;g.randomSeed=Math.imul(seed,2654435761)>>>0;g.workers={hunter:2,gatherer:3}
 let times={}
 for(let t=10;t<=35000;t+=10){
 if(!g.work&&availableWorks(g).length)g=chooseWork(g,availableWorks(g)[0].id)
 g=advance(g,10)
 const seen=visibleConcepts(g)
 for(const id of ['woodcutter','knapper','hideworker','builder','fibrecollector','cordmaker','farmer','fisher','hearthkeeper','claydigger','potter','tanner','animalkeeper','miner','burner','smelter','tinwasher','founder','scribe','smith','carter','scholar','wright','collier','steelworker','generator','technician','programmer']){
   const goal=g.tech.includes('city')?({farmer:5,scribe:2,claydigger:2,miner:3,burner:2,woodcutter:3,scholar:2,smith:2,steelworker:2}[id]||1):1
   if(id==='builder'&&seen.has(id)&&g.tech.includes('agriculture')&&(g.workers.builder||0)<3)g=assign(g,id,1)
   if(seen.has(id)&&(g.workers[id]||0)<goal)g=assign(g,id,1)
 }
 for(const k of ['agriculture','prospecting','casting','city','transport','academy','mills','steam','electricity','modern'])if(g.tech.includes(k))times[k]??=t
 if(times.modern)break
 }
 console.log(g.tech.slice(-12),g.work,g.workers,g.completed,g.stock);console.log(seed,times,g.population,validSave(g))
 if(!times.modern||!validSave(g))process.exitCode=1
}
