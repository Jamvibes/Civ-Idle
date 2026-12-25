import { initialState, validSave, jobs, resources, technologies, visibleConcepts, step, workerCost, housing, capacity, foodBalance, advance } from './game.ts';

// This module is loaded in its own page or worker, separate from Classic.
const extra = {ore:'Copper ore',charcoal:'Charcoal',copper:'Copper',flour:'Flour',bread:'Bread',ale:'Ale',tablets:'Clay tablets'}
for(const [id,name] of Object.entries(extra)) resources[id]={name,symbol:'◆',color:'#ce996c',era:0}

const ideas = [
 ['tracking','Tracking',[],{}, {hunter:120},'Deer trails improve hunting by 25%.'],
 ['milling','Grinding stones',['agriculture'],{stone:50},{farmer:90},'Mill surplus grain into flour.'],
 ['baking','Bread ovens',['milling','fire'],{flour:10},{},'Bake flour for a reserve that feeds the village.'],
 ['brewing','Fermentation',['pottery','agriculture'],{pottery:10},{farmer:150},'Brew ale to sustain communal construction.'],
 ['kilns','Charcoal pits',['fire'],{wood:80},{woodcutter:150},'Burn timber into charcoal.'],
 ['prospecting','Copper seams',['stoneaxes'],{stone:120},{knapper:180},'Miners extract ore from rock.'],
 ['metal','Copper smelting',['prospecting','kilns'],{ore:15,charcoal:15},{},'Cast copper to improve workshops and equip expeditions.'],
 ['council','Council of households',['sheltermaking'],{},{shelterbuilder:100},'Households can protect a food reserve. New arrivals still need individual assignments.'],
 ['writing','Record keeping',['council','pottery'],{pottery:15},{},'Assign a scribe to make clay tablets. A larger village can use records to organise work.'],
 ['stewards','Village stewards',['writing'],{tablets:60},{peakPopulation:25},'Your scribes can now keep a labour register. Enable staffing in Workforce to assign new arrivals and manage stock targets.'],
 ['education','Apprenticeships',['writing'],{tablets:20,tools:40},{},'New settlements inherit half of each profession’s practice, up to 600 seconds.'],
 ['navigation','River navigation',['writing','spearmaking'],{cord:40,wood:200},{fisher:180},'Construct a harbour and send out settlers.'],
 ['traction','Animal traction',['herdmanagement','agriculture'],{tools:30},{goatcare:900},'Tended herds improve farming by 35%.']
]
for(const [id,name,requires,milestones,activity,description] of ideas)
 technologies.push({id,name,requires,milestones,activity,description,era:0})
for(const [id,name,tech,input,output] of [
 ['miller','Miller','milling',{food:.45},{flour:.5}],
 ['baker','Baker','baking',{flour:.4,wood:.08},{bread:.6}],
 ['brewer','Brewer','brewing',{food:.25},{ale:.15}],
 ['burner','Charcoal burner','kilns',{wood:.4},{charcoal:.2}],
 ['miner','Miner','prospecting',{},{ore:.32}],
 ['smith','Smith','metal',{ore:.25,charcoal:.15},{copper:.1}],
 ['scribe','Scribe','writing',{clay:.15},{tablets:.1}]
]) jobs.push({id,name,tech,group:'craft',input,output,description:technologies.find(t=>t.id===tech).description})

export const plans={
 hearth:['Communal hearth','fire',{wood:60,stone:45},'Double the heat from each log.'],
 granary:['Granary','agriculture',{wood:100,stone:60,food:90},'Store 750 more of each resource.'],
 hall:['Longhouse','council',{wood:120,preparedhides:25},'Room for 12 more people.'],
 workshop:['Workshop','stoneaxes',{wood:150,stone:120,tools:5},'Halve stone tool wear.'],
 canals:['Irrigation','agriculture',{stone:180,wood:80,clay:50},'Six more fertile plots.'],
 quarry:['Quarry','prospecting',{wood:120,tools:6,cord:35},'Double stone and ore extraction.'],
 market:['Market','writing',{wood:160,pottery:30,tablets:10},'Exchange surplus food for stone or timber and open trade routes.'],
 library:['Library','education',{tablets:65,wood:200,clay:100},'Double mastery gains and improve their yield.'],
 harbour:['Harbour','navigation',{wood:300,cord:90,copper:20},'Found a new settlement with five free settlers.'],
 office:['Administrative centre','education',{tablets:100,copper:45,stone:200},'Automatically start available projects in order.'],
 wonder:['Hall of histories','community',{tablets:300,copper:160,bread:250,ale:120},'Unite three settlements and preserve their traditions.']
}
export const lands={
 valley:[5,6,4,4,4], coast:[2,4,10,3,5], uplands:[2,5,2,9,9], forest:[3,12,3,6,3]
}
export const biomes=Object.keys(lands)
export const titles=['Riverbend','Juniper','High Cairn','Amberford']
export const goods=['food','wood','stone','cord','copper','clay','bread','tablets']
export const honours={
 ROOTS:'Raise a shelter', FLAME:'Master fire', MASTER:'Reach mastery in a profession',
 COUNCIL:'Organise households', COPPER:'Smelt copper', SAIL:'Found another settlement',
 EXCHANGE:'Move 100 goods by trade', LEGACY:'Unite three settlements in the Hall of histories'
}
const keys=Object.keys
const has=(g,id)=>g.tech.includes(id)
const finished=(g,id)=>g.done.includes(id)
export const free=g=>g.population-Object.values(g.workers).reduce((a,b)=>a+b,0)
export const available=g=>{
 const seen=visibleConcepts(g)
 return jobs.filter(j=>seen.has(j.id))
}
export function town(seed,land,old){
 const g=old?advance(structuredClone(old),.001):initialState()
 for(const k of keys(resources))g.stock[k]??=0
 Object.assign(g,{land,randomSeed:seed>>>0,paused:false,done:[],project:'',paid:{},orders:{},limits:{},auto:false,buildAuto:false,
   tradition:'',barter:'',reserve:0,region:{},produced:g.produced||{...g.stock}})
 tune(g)
 return g
}
export function world(seed=Date.now(),old){
 const first=town(old?.randomSeed??seed,biomes[(seed>>>0)%4],old)
 return {version:2,towns:[first],routes:[],achieved:[],moved:0,clock:0,paused:old?.paused??true,at:Date.now(),motion:true,large:false}
}
export const mastery=(g,key)=>Math.min(3,Math.floor((g.activity?.[key]||0)*(finished(g,'library')?2:1)/300))
export function tune(g){
 const [fertile,forest,river,pasture,rock]=lands[g.land]
 const plots=fertile+(finished(g,'canals')?6:0)
 const limit=(n,k)=>n>k?.35+.65*k/n:1
 const d=id=>g.discoveries?.includes(id)
 const w=g.workers
 const yields={
   farmer:.68*limit(w.farmer,plots)*(has(g,'traction')&&w.animalkeeper&&g.herd?.goats?1.35:1),
   gatherer:limit(w.gatherer,forest)*(1+(d('berries')?.1:0)+(d('roots')?.1:0)),
   hunter:limit(w.hunter,forest)*(has(g,'tracking')&&d('deer')?1.25:1)*(d('wildboar')?1.1:1),
   fisher:limit(w.fisher,river)*(g.land==='coast'?1.25:1),
   woodcutter:limit(w.woodcutter,forest), knapper:limit(w.knapper,rock)*(finished(g,'quarry')?2:1),
   miner:limit(w.miner,rock)*(finished(g,'quarry')?2:1)
 }
 for(const id in w)if(w[id]){
   yields[id]=(yields[id]??1)*(1+mastery(g,id)*(finished(g,'library')?.15:.1))*(g.tradition===id?1.25:1)
 }
 Object.assign(g.region,{yields,storage:finished(g,'granary')?750:0,homes:finished(g,'hall')?12:0,
    hearth:finished(g,'hearth')?16:8,efficiency:finished(g,'workshop')?.5:1,
    pasture:1.5*limit(g.herd?.goats||0,pasture*4)})
}
const priority=['gatherer','hunter','knapper','woodcutter','toolmaker','hideworker','shelterbuilder','fibrecollector','cordmaker','farmer','hearthkeeper','claydigger','potter','woodworker','fisher','tanner','burner','miner','smith','scribe','basketmaker','miller','baker','brewer','enclosurebuilder','animalkeeper','netmaker']
export function manage(g){
 if(!has(g,'stewards')||!g.auto)return
 const list=available(g)
 const w=g.workers
 let idle=free(g)
 for(const j of list){
   const product=keys(j.output)[0]
   if(g.limits[product]&&g.stock[product]>=g.limits[product]){
     idle+=w[j.id]||0
     w[j.id]=0
   }
 }
 if(g.auto&&g.stock.food<g.reserve&&foodBalance(g)<.25){
   if(!idle){
     const donor=list.find(j=>j.group!=='food'&&w[j.id])
     if(donor){w[donor.id]--;idle++}
   }
   if(idle){const id=has(g,'agriculture')?'farmer':'hunter';w[id]=(w[id]||0)+1;idle--}
 }
 const order=[...keys(g.orders),...priority.filter(id=>!(id in g.orders))]
 for(const id of order){
   if(!idle) break
   const job=list.find(j=>j.id===id)
   if(!job)continue
   const k=keys(job.output)[0]
   if(g.limits[k]&&g.stock[k]>=g.limits[k])continue
   const defaultN=id==='gatherer'||id==='hunter'||id==='woodcutter'||id==='knapper'||id==='cordmaker'||id==='fibrecollector'?2:1
   const target=g.orders[id]??(g.auto?defaultN:0)
   const add=Math.min(idle,Math.max(0,target-(w[id]||0)))
   if(add){w[id]=(w[id]||0)+add;idle-=add}
 }
 if(g.auto&&idle&&foodBalance(g)<1){
   const id=has(g,'agriculture')?'farmer':'hunter'
   if(!g.limits[keys(jobs.find(j=>j.id===id).output)[0]])w[id]=(w[id]||0)+1
 }
}
export const openPlans=g=>keys(plans).filter(k=>has(g,plans[k][1])&&!finished(g,k))
function construct(g){
 if(!g.project&&g.buildAuto&&finished(g,'office'))g.project=openPlans(g).find(k=>k!=='wonder')||''
 if(!g.project)return
 const costs=plans[g.project][2]
 const boost=g.stock.ale>=.1
 let work=false
 for(const [k,v] of Object.entries(costs)){
   const spent=g.paid[k]||0
   const delta=Math.min(Math.max(0,g.stock[k]-(k==='food'?g.reserve:0)),v-spent,v/(boost?90:150))
   if(delta>0){g.stock[k]-=delta;g.paid[k]=spent+delta;work=true}
 }
 if(work&&boost)g.stock.ale=Math.max(0,g.stock.ale-.1)
 if(keys(costs).every(k=>g.paid[k]>=costs[k]-1e-8)){
   g.done.push(g.project);g.paid={};g.project=''
 }
}
export function runTown(g){
 if(g.time%5<1)manage(g)
 tune(g)
 g.activity??={}
 g.activity.peakPopulation=Math.max(g.activity.peakPopulation||0,g.population)
 step(g,1)
 if(!g.tradition)g.tradition=priority.find(id=>mastery(g,id)===3&&keys(jobs.find(j=>j.id===id).output).length)||''
 if(g.stock.food<g.reserve+10&&g.stock.bread>0){
   const eaten=Math.min(g.stock.bread,g.population*.15)
   g.stock.bread-=eaten;g.stock.food=Math.min(capacity(g,'food'),g.stock.food+eaten*2)
 }
 construct(g)
 if(g.barter&&finished(g,'market')&&g.stock.food>g.reserve+5&&g.stock[g.barter]+1<=capacity(g,g.barter)){
   g.stock.food-=5;g.stock[g.barter]++
 }
 while(g.settings?.autoGrowth!==false&&g.population<housing(g)&&g.stock.food>=workerCost(g)+g.reserve){
   g.stock.food-=workerCost(g);g.population++
   manage(g)
 }
}
export function found(s,i,land){
 const a=s.towns[i]
 if(!biomes.includes(land)||!finished(a,'harbour')||s.towns.length>=4||free(a)<5||a.population<10||a.stock.food<100||a.stock.wood<50)return false
 const b=town((a.randomSeed+12345+s.towns.length)>>>0,land)
 a.population-=5;a.stock.food-=100;a.stock.wood-=50
 b.stock.food=100;b.stock.wood=50;b.tech=[...a.tech];b.tradition=a.tradition
 b.activity={}
 if(has(a,'education'))for(const [id,time] of Object.entries(a.activity||{}))if(id!=='peakPopulation')b.activity[id]=Math.min(600,time/2)
 b.workers={hunter:2,gatherer:2,knapper:1}
 b.auto=false
 s.towns.push(b);return true
}
export function migrate(a,b){
 if(a===b||free(a)<1||a.population<=5||b.population>=housing(b))return false
 a.population--;b.population++;return true
}
function trade(s){
 for(const {from,to,key,keep} of s.routes){
   const a=s.towns[from],b=s.towns[to]
   if(!finished(a,'market'))continue
   const amount=Math.max(0,Math.min(1,a.stock[key]-keep,capacity(b,key)-b.stock[key]))
   a.stock[key]-=amount;b.stock[key]+=amount;s.moved+=amount
 }
}
export function awards(s){
 const earned=[g=>g.shelters,g=>has(g,'fire'),g=>g.tradition,g=>has(g,'council'),g=>g.produced.copper>=1,
   ()=>s.towns.length>=2,()=>s.moved>=100,g=>s.towns.length>=3&&finished(g,'wonder')]
 keys(honours).forEach((id,i)=>{if(!s.achieved.includes(id)&&s.towns.some(earned[i]))s.achieved.push(id)})
 s.achieved.sort()
}
export function play(s,seconds){
 if(s.paused)return
 const ticks=Math.min(28800,Math.floor(seconds))
 for(let t=0;t<ticks;t++){
   for(const g of s.towns)runTown(g)
   trade(s);s.clock++
 }
 awards(s)
}

export function issues(g){
 const messages=[]
 const rate=foodBalance(g)
 if(rate<0)messages.push(g.stock.food?'Food runs out in about '+Math.ceil(g.stock.food/-rate)+'s.':'Low food slows most crafts to 20%.')
 if(g.population>=housing(g))messages.push('Housing full. Builders need timber and prepared hides.')
 const shortage=workerCost(g)+g.reserve+Math.ceil(g.population*.15)-capacity(g,'food')
 if(shortage>0)messages.push('Add '+shortage+' storage with baskets, pottery or a granary.')
 if(free(g))messages.push(free(g)+' people are free to work.')
 if(!g.workers.hunter&&!g.discoveries.includes('claydeposit'))messages.push('Hunters can trace a river to clay deposits.')
 if(!g.workers.gatherer&&!has(g,'fibres'))messages.push('Gatherers can find fibrous plants.')
 if(has(g,'agriculture')&&!has(g,'milling'))messages.push('Give farmers practice and collect stone to grind grain.')
 if(has(g,'stoneaxes')&&!has(g,'prospecting'))messages.push('Keep gathering stone to reveal mineral seams.')
 if(has(g,'writing')&&!has(g,'stewards'))messages.push('Keep a labour register. Grow to 25 people and make 60 tablets with a scribe.')
 if(has(g,'writing')&&!has(g,'navigation'))messages.push('Develop spears and practise fishing to learn navigation.')
 return messages
}
export function summary(before,s,seconds){
 return s.towns.map((g,i)=>{
  const old=before.towns[i]
  return {place:titles[i],pop:old.population+' → '+g.population,food:Math.floor(g.produced.food-old.produced.food),
   houses:(g.shelters||0)-(old.shelters||0),time:Math.min(seconds,28800),
   newIdeas:technologies.filter(t=>g.tech.includes(t.id)&&!old.tech.includes(t.id)).map(t=>t.name),
   built:g.done.filter(id=>!old.done.includes(id)).map(id=>plans[id][0]),issues:issues(g)}
 })
}
const num=n=>Number.isFinite(n)&&n>=0&&n<=1e14
const int=n=>num(n)&&Number.isInteger(n)
const record=(o,p)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,v])=>p(v,k))
const list=(a,p)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(p)
export function validate(s){
 try{
  return s.version===2&&int(s.at)&&int(s.clock)&&num(s.moved)&&[s.paused,s.motion,s.large].every(x=>typeof x==='boolean')&&
   list(s.achieved,id=>Object.hasOwn(honours,id))&&Array.isArray(s.towns)&&s.towns.length>=1&&s.towns.length<=4&&s.towns.every(g=>
    validSave(g)&&!g.paused&&biomes.includes(g.land)&&Array.isArray(g.discoveries)&&g.produced&&num(g.produced.food)&&
    record(g.stock,(n,k)=>Object.hasOwn(resources,k)&&num(n))&&record(g.orders,(n,k)=>int(n)&&priority.includes(k))&&
    record(g.limits,(n,k)=>int(n)&&Object.hasOwn(resources,k))&&int(g.reserve)&&[g.auto,g.buildAuto].every(x=>typeof x==='boolean')&&
    list(g.done,k=>typeof k==='string'&&Object.hasOwn(plans,k))&&(g.project===''||openPlans(g).includes(g.project))&&
    record(g.paid,(n,k)=>num(n)&&g.project&&Object.hasOwn(plans[g.project][2],k)&&n<=plans[g.project][2][k]+1e-6)&&
    (g.tradition===''||priority.includes(g.tradition))&&['','wood','stone'].includes(g.barter)&&g.region&&typeof g.region==='object'&&!Array.isArray(g.region))&&
   Array.isArray(s.routes)&&s.routes.length<=24&&s.routes.every(r=>int(r.from)&&int(r.to)&&r.from!==r.to&&s.towns[r.from]&&s.towns[r.to]&&goods.includes(r.key)&&int(r.keep))
 }catch{return false}
}
export function restore(raw){
 if(typeof raw!=='string'||raw.length>1000000)throw Error('Invalid save size')
 let s=JSON.parse(raw)
 if(s?.version===1){
  for(const k of keys(extra))s.stock[k]??=0
  if(!validSave(s))throw Error('Invalid classic village')
  s.discoveries??=[]
  s=world(s.randomSeed||1,s)
 }
 if(!validate(s))throw Error('Invalid settlement records')
 for(const g of s.towns){
  if(!has(g,'stewards')){
   g.auto=false;g.orders={};g.limits={}
  }
  tune(g)
 }
 return s
}
