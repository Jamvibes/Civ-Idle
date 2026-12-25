import {advance,initialState,visibleConcepts,chooseWork,availableWorks,assign,technologies,validSave} from '../lib/game.ts'
console.log(technologies.length,'discoveries. Times in simulated seconds.')
for(let seed=1;seed<=8;seed++){
 let g=initialState();g.paused=false;g.randomSeed=Math.imul(seed,2654435761)>>>0;g.workers={hunter:2,gatherer:3}
 let times={}
 for(let t=10;t<=10800;t+=10){
 if(!g.work&&availableWorks(g).length)g=chooseWork(g,availableWorks(g)[0].id)
 g=advance(g,10)
 const seen=visibleConcepts(g)
 for(const id of ['woodcutter','knapper','hideworker','shelterbuilder','fibrecollector','cordmaker','farmer','fisher','hearthkeeper','claydigger','potter','tanner','enclosurebuilder','animalkeeper','miner','burner','smelter','tinwasher','founder','scribe']){
   if(seen.has(id)&&!g.workers[id])g=assign(g,id,1)
 }
 for(const k of ['agriculture','prospecting','casting','city'])if(g.tech.includes(k))times[k]??=t
 if(times.city)break
 }
 console.log(seed,times,g.population,validSave(g))
 if(!times.city||!validSave(g))process.exitCode=1
}
