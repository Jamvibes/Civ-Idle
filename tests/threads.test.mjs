import test from 'node:test'
import assert from 'node:assert/strict'
import {initialState,technologies,capacity,foodBalance} from '../lib/game.ts'
import {world,play,available,found,migrate,validate,restore,summary,manage,tune,free,plans} from '../lib/threads.mjs'

function start(seed=1) {
 const s=world(seed)
 s.towns[0].workers={hunter:2,gatherer:3};s.paused=false
 return s
}
function staffManually(s,seconds,roles){
 const g=s.towns[0]
 for(let t=0;t<seconds;t++){
  play(s,1)
  for(const id of roles)if(free(g)&&!g.workers[id]&&available(g).some(j=>j.id===id))g.workers[id]=1
 }
}
const shelterJobs=['knapper','woodcutter','toolmaker','hideworker','shelterbuilder']
test('old orders, offline work and the council cannot assign new workers',()=>{
 const s=start(),g=s.towns[0]
 g.orders={knapper:2};g.auto=true
 play(s,900)
 assert.deepEqual(g.workers,{hunter:2,gatherer:3})
 const old=restore(JSON.stringify(s)).towns[0]
 assert.equal(old.auto,false);assert.deepEqual(old.orders,{})
})
test('classic imports on a copy and malformed records fail closed',()=>{
 const g=initialState()
 for(const k of ['ore','copper','charcoal','flour','bread','ale','tablets'])delete g.stock[k]
 const s=restore(JSON.stringify(g))
 assert.equal(s.towns[0].stock.ore,0)
 assert.equal(s.paused,true)
 assert.equal(validate(s),true)
 s.routes=[{from:0,to:11,key:'food',keep:0}]
 assert.throws(()=>restore(JSON.stringify(s)))
})
test('all four biomes can grow past ten with manual staffing',()=>{
 for(let i=1;i<=32;i++){
  const s=start(Math.imul(i,2654435761)>>>0)
  staffManually(s,360,shelterJobs)
  assert.ok(s.towns[0].population>10,'seed '+i)
  assert.ok(validate(s))
 }
})
test('stored food sustains work and exhaustion slows production',()=>{
 const s=start(),g=s.towns[0]
 g.workers={woodcutter:1};g.orders={};g.stock.food=3
 play(s,2);assert.equal(g.stock.wood,1)
 g.stock.food=0;play(s,2);assert.ok(Math.abs(g.stock.wood-1.2)<1e-6)
})
test('offline work matches live, paused work is inert and recap counts gains',()=>{
 const a=start(),b=structuredClone(a),old=structuredClone(a)
 play(a,900);for(let i=0;i<900;i++)play(b,1)
 assert.deepEqual(a,b);assert.ok(summary(old,a,900)[0].food>0)
 a.paused=true;play(a,999);assert.equal(a.clock,900)
})
test('soft limits, irrigation and stock ceilings alter output and labour',()=>{
 const s=start(),g=s.towns[0]
 g.tech=['agriculture','stewards'];g.auto=true;g.workers={farmer:5};tune(g)
 const low=foodBalance(g);g.done.push('canals');tune(g)
 assert.ok(foodBalance(g)>low)
 g.orders={};g.stock.food=55;g.limits.food=50;manage(g)
 assert.equal(g.workers.farmer,0)
})
test('a real opening leads to metallurgy, navigation, trade and a legacy',()=>{
 const s=start(),g=s.towns[0]
 staffManually(s,300,[...shelterJobs,'hearthkeeper','claydigger','potter','scribe'])
 assert.ok(g.tech.includes('council'));assert.ok(!g.tech.includes('stewards'))
 const manual={...g.workers}
 play(s,400)
 assert.ok(g.tech.includes('stewards'));assert.equal(g.auto,false)
 assert.deepEqual(g.workers,manual)
 g.auto=true
 play(s,3300);assert.equal(g.tech.length,technologies.length)
 assert.ok(g.stock.copper>20)
 for(const id of ['harbour','market','office']){
  g.project=id;play(s,300);assert.ok(g.done.includes(id),id)
 }
 assert.ok(found(s,0,'coast'));assert.ok(found(s,0,'forest'))
 const b=s.towns[1]
 assert.ok(migrate(g,b));assert.ok(b.tech.includes('writing'))
 assert.ok(b.activity.hunter>0)
 s.routes.push({from:0,to:1,key:'copper',keep:30})
 g.buildAuto=true;play(s,3000)
 assert.ok(s.moved>=100);assert.ok(g.stock.copper>=29)
 assert.ok(g.done.includes('granary'));assert.ok(!g.done.includes('wonder'))
 g.project='wonder';g.paid={};play(s,900)
 assert.ok(s.achieved.includes('LEGACY'))
 assert.equal(g.done.length,Object.keys(plans).length)
 assert.ok(validate(s))
 assert.ok(restore(JSON.stringify(s)).towns.length===3)
 for(const town of s.towns) for(const [k,n] of Object.entries(town.stock))
  assert.ok(n>=0&&n<=capacity(town,k)+1e-6,k)
})
test('offline cap applies once across all settlements',()=>{
 const a=start(),b=structuredClone(a)
 play(a,30000);play(b,28800)
 assert.equal(a.clock,28800);assert.deepEqual(a,b)
})
test('empty staffing targets persist and completed supplies release labour',()=>{
 const s=start(),g=s.towns[0]
 g.tech=['stewards'];g.auto=true;g.orders.knapper=0;g.population=10;g.produced.food=50
 manage(g);assert.equal(g.workers.knapper||0,0)
 g.stock.food=100;g.limits.food=50;g.auto=true;manage(g)
 assert.equal(g.workers.hunter,0);assert.equal(g.workers.gatherer,0)
})
test('desktop saves survive a disk round trip and reject invalid replacements',async()=>{
 const {createDiskStore}=await import('../desktop/save-store.mjs')
 const fs=await import('node:fs/promises')
 const os=await import('node:os')
 const path=await import('node:path')
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'threads-'))
 try{
  const store=createDiskStore(dir,validate)
  const s=start();play(s,300)
  const raw=JSON.stringify(s);await store.save(raw)
  await assert.rejects(store.save('{}'));await store.flush()
  assert.equal(await store.load(),raw)
 }finally{await fs.rm(dir,{recursive:true,force:true})}
})
