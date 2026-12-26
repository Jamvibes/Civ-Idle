import {housing,foodBalance,environment,farmPriority,stockList,sendScouts,invest,configureCamp,regionalPeople,idlePeople,advance,initialState,visibleConcepts,chooseWork,availableWorks,assign,technologies,validSave,changeCrew,chooseMethod} from '../lib/game.ts'
import {pathToFileURL} from 'node:url'

export function campaign(seed,expand=false,upgrade=false,specialise=false,sheltersFirst=false){
 let g=initialState();g.paused=false;g.randomSeed=seed;g.worldSeed=seed;g.workers={hunter:2,gatherer:3}
 const times={}
 for(let t=10;t<=60000;t+=10){
  if(g.tech.includes('animalkeeping'))g.construction.enclosures={weight:(g.herd?.enclosures||0)<2?2:0}
  if(!g.work&&availableWorks(g).length)g=chooseWork(g,availableWorks(g)[0].id)
  g=advance(g,10)
  const seen=visibleConcepts(g)
  // Keep a production surplus as new specialists and settlers arrive.
  const surplus=!g.workers.builder ? 1 :
    g.tech.includes('city') ? 2+g.population*.23 : 1+g.population*.07
  // Bound the simulation's farm crew once the economy can fund all projects.
  while((g.workers.farmer||0)<250 && idlePeople(g)>0 && foodBalance(g,false)<surplus){
    const role=['fisher','hunter','gatherer','farmer'].find(id=>
      seen.has(id)&&(id==='farmer'||(g.workers[id]||0)<environment(g,id).limit))
    if(!role)break
    const next=assign(g,role,1)
    if(next===g)break
    g=next
  }
  // At capacity, free a worker for the first missing shelter trade if safe.
  if(g.population>=housing(g)&&!idlePeople(g)){
    const task=['woodcutter','knapper','hideworker','builder'].find(id=>seen.has(id)&&!g.workers[id])
    if(task)for(const id of ['gatherer','hunter','fisher']){
      if((g.workers[id]||0)<2)continue
      const next=assign(g,id,-1)
      if(foodBalance(next,false)>.05){g=assign(next,task,1);break}
    }
  }
  if(g.population>=50)times.fifty??=t
  if(t===1800)times.populationAt30min=g.population
  if(sheltersFirst)g.construction.shelters={weight:g.population<50?4:2}
  const targets={builder:8,hunter:3,farmer:10,scribe:3,claydigger:2,miner:6,burner:4,woodcutter:expand?10:7,scholar:2,smith:4,steelworker:4,smelter:2,collier:6,carter:4,generator:upgrade?8:5,technician:3,programmer:3,wright:3,chemist:4,pilot:4}
  for(const id of ['woodcutter','knapper','hideworker','builder','fibrecollector','cordmaker','farmer','fisher','hearthkeeper','claydigger','potter','tanner','animalkeeper','miner','burner','smelter','tinwasher','founder','scribe','hunter','smith','carter','scholar','wright','collier','steelworker','generator','technician','programmer','chemist','pilot']){
   const goal=g.tech.includes('city')?(targets[id]||1):expand&&id==='woodcutter'&&g.population>=25?3:1
   if(id==='builder'&&seen.has(id)&&g.tech.includes('agriculture')&&(g.workers.builder||0)<3)g=assign(g,id,1)
   if(seen.has(id)&&(g.workers[id]||0)<goal)g=assign(g,id,1)
  }
  if(expand){
    if(!g.trips?.length){
      for(const id of ['grass','bend','bank','forest','grove','ridge','peaks','reeds','coast','lake','sea0','sea1','sea2','sea3','sea4','sea5']){
        const next=sendScouts(g,id)
        if(next!==g){g=next;break}
      }
    }
    if(g.surveyed?.includes('sea3'))times.ocean??=t
    if(g.population>=30&&idlePeople(g)>=5){
      for(const id of ['forest','grass','ridge','peaks']){
        if(g.camps?.[id])continue
        const n=invest(g,id,'found')
        if(n===g)continue
        g=configureCamp(n,id,{porters:2})
        times.firstCamp??=t
        break
      }
    }
    for(const id of Object.keys(g.camps||{})){
      const c=g.camps[id]
      if(!c.road&&g.tech.includes('transport'))g=invest(g,id,'road')
      if(g.tech.includes('administration')&&!c.automatic)g=configureCamp(g,id,{automatic:true})
      if(id==='peaks'&&g.tech.includes('coalfields')&&c.product!=='coal')g=configureCamp(g,id,{product:'coal'})
      if(id==='ridge'&&g.tech.includes('prospecting')&&c.product!=='ore')g=configureCamp(g,id,{product:'ore'})
    }
  }
  if(g.tech.includes('factory')&&!g.methods?.farmer&&g.workers.farmer<=10)g=chooseMethod(g,'farmer','tractors')
  if(upgrade){
    for(const [role,id] of Object.entries({
      woodcutter:g.tech.includes('mills')?'sawmill':'skids',
      founder:'moulds',scribe:'stamps',steelworker:'furnace',technician:'assembly',
    }))if(!g.methods?.[role]||g.methods[role]!==id)g=chooseMethod(g,role,id)
  }
  if(specialise){
    for(const a of stockList(g))if(!a.weight)g=farmPriority(g,'breeding',a.id,2)
    for(const crop of ['wheat','barley','rice','maize','potatoes']){
      if(!g.fields?.[crop])g=farmPriority(g,'fields',crop,2)
    }
    if(g.camps?.grass&&!g.camps.grass.plan)g=configureCamp(g,'grass',{plan:'farm'})
    if(g.camps?.ridge?.product==='ore'&&!g.camps.ridge.plan)g=configureCamp(g,'ridge',{plan:'mine'})
  }
  if(g.mars&&!g.mars.crew.solar){
   for(const [task,n] of Object.entries({solar:17,ice:18,oxygen:17,crops:21,science:10,construction:5}))g.mars=changeCrew(g.mars,task,n)
  }
  for(const k of ['agriculture','prospecting','casting','city','transport','academy','mills','steam','electricity','modern','orbit','mars','stars'])if(g.tech.includes(k))times[k]??=t
  if(times.stars)break
 }
 return {g,times}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(technologies.length,'discoveries. Times in simulated seconds.')
 for(let seed=1;seed<=8;seed++){
  const expand=process.argv.includes('--world')
  const {g,times}=campaign(Math.imul(seed,2654435761)>>>0,expand,process.argv.includes('--upgrade'),process.argv.includes('--specialise'),process.argv.includes('--shelters-first'))
  console.log(seed,times,g.population,regionalPeople(g),validSave(g))
  if((expand&&(!times.firstCamp||!times.ocean))||!times.stars||!validSave(g)||technologies.some(t=>!g.tech.includes(t.id)&&
    ((expand&&process.argv.includes('--specialise'))||!['shearing','milking','saddles'].includes(t.id))))process.exitCode=1
 }
}
