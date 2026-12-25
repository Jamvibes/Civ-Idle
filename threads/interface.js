const el=id=>document.getElementById(id)
const saveKey='threads.v2', backupKey=saveKey+'.backup'
let s=world(), index=0, view='Village', selected='hunter', collapsed=new Set(), report=[], message='', until=0
let prev=Date.now(), loaded=false, safe=true, lastBackup=0, dragging=null
const desk=window.civDesktop
const current=()=>s.towns[index]
const fmt=n=>(n||0).toLocaleString('en',{maximumFractionDigits:2})
const label=k=>resources[k]?.name||({shelters:'Housing',enclosures:'Enclosures',heat:'Heat',goats:'Goats'})[k]||k
const job=id=>jobs.find(j=>j.id===id)
const recipe=o=>Object.entries(o).map(([k,v])=>fmt(v)+' '+label(k)).join(' + ')
const btn=(act,name,off=false,cls='')=>'<button data-act="'+act+'" class="'+cls+'" '+(off?'disabled':'')+'>'+name+'</button>'
const card=html=>'<div class="card">'+html+'</div>'
const line=(a,b)=>'<div class="row"><div>'+a+'</div><div>'+b+'</div></div>'
const progress=(v,total)=>'<progress aria-label="Progress" value="'+Math.min(v,total)+'" max="'+total+'"></progress>'
const togg=(act,name,on)=>btn(act,(on?'✓ ':'')+name,false,'wide '+(on?'on':''))
const option=(id,arr,val)=>'<select aria-label="'+id+'" id="'+id+'">'+arr.map(([k,name])=>'<option value="'+k+'" '+(k===val?'selected':'')+'>'+name+'</option>').join('')+'</select>'
function say(t){message=t;until=Date.now()+6500}
function modal(html){
 el('inside').innerHTML=html
 if(!el('popup').open)el('popup').showModal()
}
function patch(id,html){
 const root=el(id)
 if(root.innerHTML===html)return
 const pos=root.querySelector('#field')
 const x=pos?.scrollLeft||0,y=pos?.scrollTop||0
 const active=root.contains(document.activeElement)?document.activeElement.dataset.act:null
 const focusId=root.contains(document.activeElement)?document.activeElement.id:null
 const scroll=root.scrollLeft
 root.innerHTML=html;root.scrollLeft=scroll
 const target=root.querySelector('#field')
 if(target){target.scrollLeft=x;target.scrollTop=y}
 if(active)root.querySelector('[data-act="'+active+'"]')?.focus({preventScroll:true})
 else if(focusId)el(focusId)?.focus({preventScroll:true})
}
function controls(g,id){
 const n=g.workers[id]||0
 return '<div class="controls">'+btn('minus:'+id,'−',!n)+'<b>'+n+'</b>'+btn('plus:'+id,'+',free(g)<1)+'</div>'
}
function planControls(g,j){
 if(!has(g,'stewards')||!g.auto)return ''
 const id=j.id,k=keys(j.output)[0]
 return line('Priority target',btn('target:'+id,g.orders[id]??'Set'))+
 (has(g,'writing')&&resources[k]?line('Stop at '+label(k),btn('limit:'+k,g.limits[k]||'Off')):'')
}
function mapView(g,list,r){
 const narrow=innerWidth<731,dx=narrow?143:Math.min(220,Math.max(158,(innerWidth*.54-165)/2))
 const size=(narrow?108:124)+(s.large?16:0),radius=size/2
 const shown=list.filter(j=>!collapsed.has(j.group))
 const opening=list.length===2
 const points={population:[narrow?88:dx+14,15],food:[narrow?88:dx+14,2*size+34]}
 if(opening){points.hunter=[12,size+24];points.gatherer=[narrow?166:dx*2+16,size+24]}
 else{
   const cols=narrow?2:3
   let i=0
   for(const j of shown){points[j.id]=[12+i%cols*dx,15+(1+Math.floor(i/cols))*(size+24)];i++}
   points.food=[12,15];points.population=[dx+12,15]
 }
 for(const k of keys(points)){
   const p=g.nodePositions?.[k]
   if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))points[k]=[Math.min(2400,Math.max(0,p.x)),Math.min(2400,Math.max(0,p.y))]
 }
 const width=Math.max(...Object.values(points).map(p=>p[0]))+size+14
 const height=Math.max(...Object.values(points).map(p=>p[1]))+size+16
 let links=''
 function connect(a,b,rate){
   if(!points[a]||!points[b])return
   const [x,y]=points[a],[u,v]=points[b],cx=radius
   const lit=a===selected||b===selected
   links+='<path d="M'+(x+cx)+' '+(y+radius)+' Q'+(x+cx)+' '+(v+radius)+' '+(u+cx)+' '+(v+radius)+'" fill="none" stroke="'+(lit?'#a87534':'#71978a')+'" opacity="'+(lit?1:.48)+'" stroke-width="'+(rate?Math.min(5,1.6+rate):1.5)+'" class="'+(rate&&!s.paused?'flow':'')+'"/>'
 }
 connect('food','population',g.population*.15)
 for(const j of shown){
   const n=g.workers[j.id]||0
   if(j.output.food)connect(j.id,'food',n*j.output.food)
   for(const k of keys(jobInputs(g,j.id))){
     if(k==='food')connect('food',j.id,n)
     for(const a of shown)if(a.output[k])connect(a.id,j.id,Math.min(n,g.workers[a.id]||0))
   }
   if(j.id==='shelterbuilder')connect(j.id,'population',n)
   if(j.id==='potter')connect('hearthkeeper',j.id,n)
   if(j.id==='animalkeeper')connect('enclosurebuilder',j.id,n)
 }
 const icons={
  population:'M5 20v-2a7 7 0 0 1 14 0v2 M8 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  hunter:'M3 21 21 3m-6 0h6v6M4 5Q20 4 19 20L4 5Z',
  gatherer:'M12 21V10M12 15Q3 16 3 7q9 0 9 8Zm0-4q0-8 9-8 0 8-9 8Z',
  food:'M2 11h20q-2 9-10 9T2 11Zm5-3V5m5 3V2m5 6V5',
  craft:'M4 19 15 8m-5-4 4-2 8 8-4 4-8-10Z',
  gather:'M3 19 8 5l5-2 8 16H3Zm5-14 4 9 5-3'
 }
 const nodes=keys(points).map(k=>{
   const [x,y]=points[k],j=job(k)
   const text=j?j.name:k==='food'?'Food':'Population'
   const sub=j?(g.workers[k]||0)+' working'+(r.blocked.includes(k)?' · short':''):k==='food'?fmt(g.stock.food)+' stored':g.population+' / '+housing(g)
   const icon='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path d="'+(icons[k]||icons[j?.group]||icons.craft)+'" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>'
   const fill=k==='food'?Math.min(100,100*g.stock.food/(workerCost(g)+g.reserve)):0
   return '<button data-act="node:'+k+'" data-node="'+k+'" style="--fill:'+fill+'%;width:'+size+'px;height:'+size+'px;left:'+x+'px;top:'+y+'px" class="node '+(!j?'pool ':'')+(selected===k?'on ':'')+(r.blocked.includes(k)?'blocked':'')+'">'+icon+'<strong>'+text+'</strong><span>'+sub+'</span></button>'
 }).join('')
 return '<div class="spread"><h2>Village web</h2>'+btn('resetMap','Arrange')+'</div><p class="dim">Select a role to assign people. Drag nodes to organise the web.</p>'+
 (list.length>5?'<div class="controls">'+['food','gather','craft'].map((group,i)=>btn('fold:'+group,(collapsed.has(group)?'＋ ':'− ')+['Food','Materials','Craft'][i]+' · '+list.filter(j=>j.group===group).reduce((a,j)=>a+(g.workers[j.id]||0),0))).join('')+'</div>':'')+
 '<div id="field"><div id="board" style="width:'+width+'px;height:'+height+'px"><svg width="'+width+'" height="'+height+'">'+links+'</svg>'+nodes+'</div></div>'+
 (g.time<1?card('<h3>Five people, one river</h3><p>Select Hunter or Gatherer and use + to assign each person. Press Play when you’re ready. New arrivals wait for you to choose their work.</p>'):'')

}
function detail(g,r){
 const j=job(selected),rate=foodBalance(g)
 let html='<div class="over">Selected connection</div>'
 if(j){
   const skill=mastery(g,j.id)
   const inputs=jobInputs(g,j.id)
   const detailText={gatherer:'Find wild grains, fibres and fallen branches. Baskets improve gathering.',hunter:'Find food and hides and look for rivers, clay and wild animals.',farmer:'Grows food on arable land. Irrigation extends productive land.',animalkeeper:'Establish and tend goats inside enclosures.',hearthkeeper:'Burn timber for cooking and firing pottery.',shelterbuilder:'Build homes automatically from hides and wood. Later upgrades use clay and fibres.'}
   html+='<h2>'+j.name+'</h2>'+controls(g,j.id)+'<p style="margin-top:12px">'+(detailText[j.id]||j.description)+'</p>'+
   (keys(inputs).length?'<small>Base inputs / s</small><p>'+recipe(inputs)+'</p>':'')+
   (keys(j.output).length?'<small>Base output / s</small><p>'+recipe(j.output)+'</p>':'')+
   (j.id==='hearthkeeper'?'<p>'+fmt(heatSupply(g).supply)+' heat/s</p>':'')+
   (j.id==='animalkeeper'?'<p>'+fmt(g.herd?.goats)+' goats · '+fmt(g.herd?.enclosures)+' enclosures</p>':'')+
   (j.id==='shelterbuilder'?progress(g.shelterProgress||0,1):'')+
   (r.blocked.includes(j.id)?'<p class="bad">Short of '+(j.id==='potter'?'clay or heat':j.id==='hearthkeeper'?'timber':j.id==='animalkeeper'?'enclosures or feed':keys(inputs).map(label).join(' or ')||'supplies')+'.</p>':'')+
   (keys(j.output).length?line('Mastery '+skill+'/3',fmt((g.region.yields[j.id]||1)*100)+'% local yield'):'')+planControls(g,j)
 }else html+='<h2>'+label(selected==='population'?'Population':'food')+'</h2><p>Each person eats 0.15 food/s. A shortage uses reserves first. Most crafts slow down when food is depleted.</p>'
 return html+'<hr><small>Growth</small>'+line('Next person',fmt(workerCost(g))+' food')+progress(g.stock.food,workerCost(g)+g.reserve)+
 '<p class="dim">'+fmt(g.stock.food)+' stored · '+(rate>0?'+':'')+fmt(rate)+'/s before storage limits</p>'+togg('growth','Automatic growth',g.settings?.autoGrowth!==false)+
 '<hr><small>Village needs</small>'+issues(g).slice(0,4).map(t=>'<p>'+t+'</p>').join('')
}
function workforce(g,list,r){
 const discovered=has(g,'stewards'),enabled=discovered&&g.auto
 return '<h2>Workforce</h2><p>'+(enabled?'Stewards fill targets every five seconds, then staff essential roles. Set a stock ceiling to release workers when supplies are full.':'Assign each person with + and −. New arrivals stay free until you give them work.')+'</p>'+
 (discovered?card(togg('auto','Automatic staffing',enabled)+'<p>Village stewards can organise labour and respond to food shortages. Turn staffing off to keep your current assignments and manage new workers yourself.</p>'):'')+
 (has(g,'council')?line('Protect food from growth',btn('reserve',g.reserve)):'')+
 list.map(j=>line(btn('node:'+j.id,j.name,false,r.blocked.includes(j.id)?'bad':'')+(enabled?' <span class="dim">Target '+btn('target:'+j.id,g.orders[j.id]??'–')+'</span>':''),controls(g,j.id))).join('')

}
function works(g){
 const active=g.project
 const options=openPlans(g)
 return '<h2>Public works</h2><p>One project at a time. Supplies flow in as they become available. Ale speeds construction.</p>'+
 (finished(g,'office')?togg('buildAuto','Commission available works',g.buildAuto):'')+
 (finished(g,'market')?line('Barter 5 food/s for 1 unit/s',btn('barter',g.barter||'Off')):'')+
 [...options.filter(k=>k===active),...options.filter(k=>k!==active),...g.done].map(k=>{
  const [name,,cost,effect]=plans[k]
  return card('<h3>'+name+'</h3><p>'+effect+'</p>'+(finished(g,k)?'<span class="pill">Completed</span>':active===k?
   keys(cost).map(r=>label(r)+' · '+fmt(g.paid[r])+' / '+cost[r]+progress(g.paid[r]||0,cost[r])).join('')+btn('cancel','Cancel and return materials'):
   '<p>'+recipe(cost)+'</p>'+btn('project:'+k,'Commission',!!active||k==='wonder'&&s.towns.length<3)+(k==='wonder'?' Requires three settlements.':'')))
 }).join('')
}
function regionView(g){
 const [a,b,c,d,e]=lands[g.land]
 const others=s.towns.map((_,i)=>[i,titles[i]]).filter(([i])=>i!==index)
 return '<h2>Land & settlements</h2>'+card('<h3>'+titles[index]+' · '+g.land+'</h3><p>Extra workers above these limits receive diminishing returns. Pasture supports four goats per plot.</p>'+
 [['Arable plots',a+(finished(g,'canals')?6:0)],['Forest',b],['Waterways',c],['Pasture',d],['Rock',e]].map(([k,v])=>line(k,v)).join('')+
 '<p>Tradition · '+(g.tradition?job(g.tradition).name+' +25%':'First mastered profession with tangible output')+'</p>')+
 '<p id="regionalCounts">'+s.towns.map((t,i)=>titles[i]+' · '+t.population).join(' / ')+'</p>'+
 s.towns.map((t,i)=>line(btn('town:'+i,titles[i],i===index),i===index?'Here':btn('move:'+i,'Send one person'))).join('')+
 (finished(g,'harbour')&&s.towns.length<4?card('<h3>Found a settlement</h3><p>Send five free people, 100 food and 50 wood. Founders take knowledge and traditions with them.</p>'+option('destination',biomes.map(k=>[k,k]),'valley')+' '+btn('found','Depart')):'')+
 (finished(g,'market')&&others.length?card('<h3>Export surplus</h3><p>Send up to one unit per second. Keep a minimum stock at home.</p><div class="controls">'+option('good',goods.map(k=>[k,label(k)]),'food')+option('partner',others,others[0][0])+'<label>Keep <input type="number" min="0" id="keep" value="100"></label>'+btn('route','Add route')+'</div>'):'')+
 s.routes.map((r,i)=>line(titles[r.from]+' → '+titles[r.to]+' · '+label(r.key)+' above '+r.keep,btn('remove:'+i,'End'))).join('')
}
function historyView(g){
 return '<h2>Chronicle</h2><p>Discoveries follow your people’s work. Practice, new materials and earlier discoveries can reveal more.</p>'+
 '<h3>Achievements · '+s.achieved.length+' / '+keys(honours).length+'</h3>'+keys(honours).filter(k=>s.achieved.includes(k)).map(k=>line('✓ '+honours[k],'')).join('')+
 '<hr><h3>Ideas · '+g.tech.length+'</h3>'+g.tech.slice().reverse().map(k=>{
 const t=technologies.find(t=>t.id===k)
 return card('<b>'+t.name+'</b><p>'+(k==='agriculture'?'Fertile plots support efficient farming. Irrigation expands their reach.':t.description)+'</p>')
 }).join('')+'<h3>Field notes</h3>'+g.discoveries.map(k=>{const d=compendium.find(e=>e.id===k);return line(d.name,({deer:'Tracking boosts hunting',wildboar:'Hunting +10%',berries:'Gathering +10%',roots:'Gathering +10%'})[k]||d.description)}).join('')
}
function draw(force=false){
 if(dragging||!loaded)return
 const g=current()
 tune(g)
 const r=ratePreview(g), list=available(g)
 if(!list.some(j=>j.id===selected)&&!['food','population'].includes(selected))selected='hunter'
 document.body.className=(s.large?'large ':'')+(s.motion?'':'still')
 patch('place','<small>'+g.land+' &nbsp; / &nbsp; '+(s.towns.length>1?'Trade network':has(g,'writing')?'Town':has(g,'council')?'Village':'Encampment')+'</small><h1>'+titles[index]+'</h1>')
 patch('stats','<span><b>'+g.population+'/'+housing(g)+'</b> people</span><span><b>'+free(g)+'</b> free</span><span><b>'+fmt(g.stock.food)+'</b> food</span><span><b>'+g.tech.length+'</b> ideas</span>')
 el('play').textContent=s.paused?'▶ Play':'Ⅱ Pause'
 const tabs=['Village','Workforce',...(g.tech.length||g.discoveries.length?['Chronicle','Land']:[]),...(openPlans(g).length||g.done.length?['Projects']:[])]
 if(!tabs.includes(view))view='Village'
 patch('tabs',tabs.map(t=>btn('tab:'+t,t,false,t===view?'on':'')).join(''))
 el('update').textContent=Date.now()<until?message:s.paused?'Paused · Assign people, then press Play.':issues(g)[0]||'Your village is working. Explore the web for new connections.'
 const seen=visibleConcepts(g)
 patch('stock','<div class="over">Stockpile / sec</div>'+keys(resources).filter(k=>seen.has(k)||g.stock[k]>0).map(k=>{
   const v=r.rates[k]
   return line('<b>'+label(k)+'</b><div class="dim">'+fmt(g.stock[k])+' / '+fmt(capacity(g,k))+'</div>','<span class="'+(v<0?'bad':'up')+'">'+(v>0?'+':'')+fmt(v)+'</span>')
 }).join('')+(g.herd?line('Goats',fmt(g.herd.goats)):''))
 patch('detail',detail(g,r))
 if(!force&&view==='Land'){
  const people=el('regionalCounts')
  if(people)people.textContent=s.towns.map((t,i)=>titles[i]+' · '+t.population).join(' / ')
 }
 if(force||view!=='Land')patch('panel',view==='Village'?mapView(g,list,r):view==='Workforce'?workforce(g,list,r):view==='Projects'?works(g):view==='Land'?regionView(g):historyView(g))
}
function numberBox(text,act,value){
 modal('<h2>'+text+'</h2><p>Enter a whole number. Zero disables a stock ceiling or prevents further recruitment to a role.</p><input id="number" type="number" min="0" max="100000" value="'+(value||0)+'"> '+btn('set:'+act,'Apply',false,'primary'))
 el('number').select()
}
function settings(){
 modal('<h2>Settings</h2>'+togg('motion','Animated flows',s.motion)+togg('large','Larger text',s.large)+
 '<hr><h3>Settlement records</h3><p>Progress saves locally. Export a copy before changing devices. Offline play is limited to eight hours.</p><div class="controls">'+btn('export','Export')+btn('import','Import')+btn('classic','Copy classic save')+btn('backup','Restore backup')+btn('report','Last report',!report.length)+'</div><hr>'+btn('new','New civilisation')+' '+btn('close','Done',false,'primary'))
}
function showReport(){
 modal('<h2>While you were away</h2>'+report.map(q=>card('<h3>'+q.place+' · '+fmt(q.time)+'s</h3>'+line('Population',q.pop)+line('Food produced',fmt(q.food))+line('Shelters',q.houses)+
 (q.newIdeas.length?'<p>Discovered '+q.newIdeas.join(', ')+'</p>':'')+(q.built.length?'<p>Built '+q.built.join(', ')+'</p>':'')+q.issues.map(t=>'<p>'+t+'</p>').join(''))).join('')+btn('close','Return',false,'primary'))
}
let pending
function confirmWorld(newState){
 pending=newState
 modal('<h2>Replace this civilisation?</h2><p>The incoming village has '+newState.towns[0].population+' people. Your current playable world will become the backup.</p>'+btn('confirm','Replace',false,'primary')+' '+btn('close','Cancel'))
}
async function save(){
 if(!safe||!loaded)return
 try{
  s.at=prev
  if(!validate(s))throw Error('Save check failed')
  const raw=JSON.stringify(s)
  if(Date.now()-lastBackup>60000){
   const prior=localStorage.getItem(saveKey)
   if(prior&&validate(JSON.parse(prior)))localStorage.setItem(backupKey,prior)
   lastBackup=Date.now()
  }
  localStorage.setItem(saveKey,raw)
  el('saved').textContent='✓ Saved locally'
  if(desk?.saveThreads)await desk.saveThreads(raw)
  if(desk?.unlock)for(const id of s.achieved)desk.unlock(id)
 }catch{el('saved').textContent='Save failed';say('Unable to save. Export a copy in Settings.')}
}
async function action(act){
 const [a,k,v]=act.split(':'),g=current()
 if(!loaded)return
 if(a==='pause'){s.paused=!s.paused;prev=Date.now();until=0}
 if(a==='tab'){view=k;el('panel').scrollTop=0}
 if(a==='auto'&&!has(g,'stewards'))return
 if((['target','limit'].includes(a)||a==='set'&&['target','limit'].includes(k))&&(!g.auto||!has(g,'stewards')))return
 if(a==='node'){
  selected=k
  if(innerWidth<731)setTimeout(()=>el('detail').scrollIntoView({block:'start'}),0)
 }
 if(a==='resetMap'){g.nodePositions={};collapsed.clear()}
 if(a==='fold'){if(collapsed.has(k))collapsed.delete(k);else collapsed.add(k)}
 if(a==='minus'&&g.workers[k]){
  g.workers[k]--;if(g.auto&&has(g,'stewards'))g.orders[k]=g.workers[k]
 }
 if(a==='plus'&&free(g)>0)g.workers[k]=(g.workers[k]||0)+1
 if(a==='target')return numberBox('Staffing target · '+job(k).name,act,g.orders[k])
 if(a==='limit')return numberBox('Stop at · '+label(k),act,g.limits[k])
 if(a==='reserve')return numberBox('Food reserve',act,g.reserve)
 if(a==='set'){
  const n=el('number').valueAsNumber
  if(!int(n)||n>100000)return
  if(k==='target')g.orders[v]=n
  if(k==='limit')g.limits[v]=n
  if(k==='reserve')g.reserve=n
  manage(g);el('popup').close()
 }
 if(a==='growth'){g.settings??={showHuntingGuide:true};g.settings.autoGrowth=g.settings.autoGrowth===false}
 if(a==='auto'){g.auto=!g.auto;manage(g)}
 if(a==='buildAuto')g.buildAuto=!g.buildAuto
 if(a==='project'&&!g.project&&openPlans(g).includes(k))g.project=k
 if(a==='cancel'){
  for(const id in g.paid)g.stock[id]=Math.min(capacity(g,id),g.stock[id]+g.paid[id])
  g.paid={};g.project='';g.buildAuto=false
 }
 if(a==='barter')g.barter=g.barter==='wood'?'stone':g.barter?'':'wood'
 if(a==='town'){index=+k;selected='hunter';collapsed.clear()}
 if(a==='move')say(migrate(g,s.towns[k])?'One person moved.':'You need a free person, five remaining residents and room at the destination.')
 if(a==='found'){
  if(!found(s,index,el('destination').value))say('You need five free people, 100 food and 50 wood, leaving at least five residents.')
  else say('Founded '+titles[s.towns.length-1]+'. Select the new settlement below.')
 }
 if(a==='route'){
  const keep=el('keep').valueAsNumber
  if(int(keep)&&s.routes.length<24)s.routes.push({from:index,to:+el('partner').value,key:el('good').value,keep})
  else say('Enter a non-negative integer and keep fewer than 24 routes.')
 }
 if(a==='remove')s.routes.splice(+k,1)
 if(a==='settings')return settings()
 if(a==='motion'||a==='large'){s[a]=!s[a];settings()}
 if(a==='new')return confirmWorld(world())
 if(a==='close')return el('popup').close()
 if(a==='confirm'&&pending){
  try{
   if(safe)localStorage.setItem(backupKey,JSON.stringify(s))
   else if(localStorage.getItem(saveKey))localStorage.setItem(saveKey+'.damaged',localStorage.getItem(saveKey))
   localStorage.removeItem(saveKey)
  }catch{say('Local storage unavailable. Export to keep your progress.')}
  s=pending;pending=null;index=0;view='Village';selected='hunter';prev=Date.now();lastBackup=prev;report=[];safe=true;until=0;collapsed.clear()
  el('popup').close()
 }
 if(a==='export'){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
  link.download='Threads-'+s.clock+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);return
 }
 if(a==='import'){el('file').click();return}
 if(a==='report')return showReport()
 if(a==='backup'||a==='classic'){
  try{return confirmWorld(restore(a==='backup'?localStorage.getItem(backupKey):desk?await desk.loadSave():localStorage.getItem('civ-idle-v1')))}
  catch{return modal('<h2>No valid record found</h2><p>Use Import to load a saved JSON file.</p>'+btn('close','Close'))}
 }
 awards(s);draw(true);save()
}
el('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{if(file.size>1000000)throw Error();confirmWorld(restore(await file.text()))}
 catch{modal('<h2>Invalid file</h2><p>Your village has been kept.</p>'+btn('close','OK'))}
}
let suppress=false
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(suppress){suppress=false;return}
 if(b&&!b.disabled)action(b.dataset.act)
})
document.addEventListener('pointerdown',e=>{
 suppress=false
 const node=e.target.closest('[data-node]')
 if(!node)return
 dragging={node,x:e.clientX,y:e.clientY,left:node.offsetLeft,top:node.offsetTop}
 node.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!dragging)return
 const {node,x,y,left,top}=dragging
 if(Math.hypot(x-e.clientX,y-e.clientY)<5)return
 suppress=true
 node.style.left=Math.max(0,left+e.clientX-x)+'px';node.style.top=Math.max(0,top+e.clientY-y)+'px'
})
document.addEventListener('pointerup',()=>{
 if(!dragging)return
 const {node}=dragging;dragging=null
 if(suppress){
  const g=current();g.nodePositions??={}
  g.nodePositions[node.dataset.node]={x:node.offsetLeft,y:node.offsetTop}
  draw(true);save()
 }
})
document.addEventListener('pointercancel',()=>{dragging=null;draw(true)})
function tick(){
 if(!loaded)return
 const now=Date.now(),dt=Math.floor((now-prev)/1000)
 if(dt<=0)return
 prev+=dt*1000
 if(s.paused)return
 const old=structuredClone(s)
 play(s,dt)
 if(dt>=60){report=summary(old,s,dt);showReport()}
 else{
  const g=current(),prior=old.towns[index]
  if(has(g,'stewards')&&!has(prior,'stewards'))say('Village stewards discovered · Enable automatic staffing in Workforce.')
  else if(g.done.length>prior.done.length)say('Completed · '+plans[g.done.at(-1)][0])
  else if(g.tech.length>prior.tech.length)say('Discovered · '+technologies.find(t=>t.id===g.tech.at(-1)).name)
  else if(g.discoveries.length>prior.discoveries.length)say('Found · '+compendium.find(d=>d.id===g.discoveries.at(-1)).name)
 }
 draw();if(s.clock%5===0||dt>1)save()
}
for(let i=0;i<45;i++){
 const x=i<27?i*26:925+(i-27)*18
 el('trees').insertAdjacentHTML('beforeend','<use href="#pine" color="#294f44" transform="translate('+x+' '+(i<27?105+12*Math.sin(i):131-(x-925)*.14)+') scale('+(0.42+((i*17)%13)/18)+')"/>')
}
async function boot(){
try{
 const raw=(desk?.loadThreads ? await desk.loadThreads() : null) || localStorage.getItem(saveKey)
 if(raw){s=restore(raw);prev=Math.min(Date.now(),s.at)}
}catch{
 safe=false;modal('<h2>Save unavailable</h2><p>Autosave is suspended to protect your records. Restore a backup, import a file or start a new civilisation.</p>'+btn('settings','Settings'))
}
const elapsed=Math.min(28800,Math.floor((Date.now()-prev)/1000))
if(!s.paused&&elapsed>=60){
 const old=structuredClone(s)
 for(let i=0;i<elapsed;i+=300){
   el('update').textContent='Catching up · '+Math.round(i/elapsed*100)+'%'
   await new Promise(resolve=>setTimeout(resolve,0))
   play(s,Math.min(300,elapsed-i))
 }
 report=summary(old,s,elapsed);showReport()
}
prev=Date.now()
loaded=true;draw(true);save()
setInterval(tick,500)
window.addEventListener('pagehide',()=>{tick();save()})
document.addEventListener('visibilitychange',()=>{tick();save()})
window.addEventListener('resize',()=>draw(true))
}
boot()
