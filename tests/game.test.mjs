import {campaign} from '../scripts/campaign-balance.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  initialState as pausedInitialState,
  percentChange, assign, setOrder,
  populationGrowth,
  advance,
  build,
  capacity,
  validSave,
  jobs,
  technologies,
} from '../lib/game.ts';
// Simulation tests explicitly start the clock; actual new games begin paused.
const initialState = () => ({ ...pausedInitialState(), paused: false });
test('assignments preserve population and prevent locked or negative jobs', () => {
  let g = initialState();
  g = assign(g, 'gatherer', 5);
  assert.equal(assign(g, 'hunter', 1), g);
  assert.equal(assign(g, 'farmer', 1), g);
  assert.equal(assign(g, 'hunter', -1), g);
  g = assign(g, 'gatherer', -2);
  g = assign(g, 'woodcutter', 2);
  assert.equal(
    Object.values(g.workers).reduce((a, b) => a + b),
    5,
  );
});
test('food attracts migrants without buying residents and housing limits parties',()=>{
  const g=initialState()
  g.randomSeed=123456789
  g.workers={hunter:5}
  g.stock.food=100
  g.migrationProgress=.99
  const flow=populationGrowth(g)
  assert.equal(flow.group,2)
  assert.equal(flow.migrants,true)
  const next=advance(g,1)
  assert.equal(next.population,7)
  assert.equal(next.activity.migrants,2)
  assert.ok(Math.abs(next.stock.food-102)<1e-8)
  assert.deepEqual(next.workers,g.workers)
  const village={...g,population:9,workers:{hunter:9}}
  assert.equal(populationGrowth(village).group,1)
  assert.equal(advance(village,1).population,10)
  assert.equal(populationGrowth({...village,population:10}).reason,'housing')
})
test('processing stops without inputs, never produces negative stocks', () => {
  let g = initialState();
  g.settings = { showHuntingGuide: true, autoGrowth: false };
  g.workers = { hunter: 1, cordmaker: 4 };
  g.tech=['cordage'];g.stock.food = 100;
  g = advance(g, 30);
  assert.equal(g.stock.cord, 0);
  g.stock.fibres = 1;
  g.stock.stone = 1;
  g = advance(g, 30);
  assert.ok(g.stock.cord > 0);
  for (const v of Object.values(g.stock))
    assert.ok(v >= 0 && Number.isFinite(v));
});
test('offline simulation equals live steps and caps at eight hours', () => {
  const g = initialState();
  g.workers = {
    hunter: 1,
    woodcutter: 1,
    knapper: 1,
    gatherer: 1,
  };
  let live = g;
  for (let i = 0; i < 600; i++) live = advance(live, 1);
  assert.deepEqual(advance(g, 600), live);
  assert.equal(advance(g, 999999).time, 28800);
});
test('pause prevents offline production', () => {
  const g = initialState();
  g.paused = true;
  assert.equal(advance(g, 100), g);
});
test('discoveries unlock automatically without consuming stock', () => {
  const g = initialState();
  g.workers = {};
  g.produced = { knowledge: 100, wood: 100, stone: 100, tools: 0 };
  g.stock.wood = 7;
  const n = advance(g, 1);
  assert.ok(n.tech.includes('fire'));
  assert.ok(!n.tech.includes('agriculture'));
  assert.equal(n.stock.wood, 7);
  assert.equal(n.produced.wood, 100);
  assert.equal(advance(n, 1).tech.filter((t) => t === 'fire').length, 1);
});
test('older saves keep discoveries and seed progress from existing stock', () => {
  const g = initialState();
  delete g.produced;
  g.tech = ['fire'];
  g.stock.wood = 30;
  assert.ok(validSave(g));
  const n = advance(g, 1);
  assert.equal(n.produced.wood, 30);
  assert.ok(n.tech.includes('fire'));
});
test('pottery and storage expand capacity; every technology has a chapter', () => {
  let g = initialState();
  g.stock.wood = 200;
  g.stock.stone = 100;
  g = build(g, 'warehouse');
  assert.equal(capacity(g, 'food'), 1000);
  g.stock.pottery = 20;
  assert.equal(capacity(g, 'food'), 1040);
  assert.ok(technologies.every((t) => eras[t.era]));
});
test('malformed saves rejected', () => {
  assert.ok(validSave(initialState()));
  assert.equal(validSave({ version: 1 }), false);
  const g = initialState();
  g.workers.gatherer = NaN;
  assert.equal(validSave(g), false);
});
test('undiscovered concepts stay hidden until their discovery unlocks', async () => {
  const { visibleConcepts } = await import('../lib/game.ts');
  const g = initialState();
  let visible = visibleConcepts(g);
  for (const id of [
    'farmer',
    'claydigger',
    'clay',
    'potter',
    'pottery',
    'tanner',
    'clothing',
    'elder',
  ])
    assert.equal(visible.has(id), false, id);
  for (const id of ['hunter', 'gatherer', 'food', 'population'])
    assert.equal(visible.has(id), true, id);
  g.tech = ['fire', 'pottery'];
  visible = visibleConcepts(g);
  for (const id of ['claydigger', 'clay', 'potter', 'pottery'])
    assert.ok(visible.has(id));
  assert.equal(visible.has('tanner'), false);
});

test('restart resets the entire village and preserves only preferences', async () => {
  const { restartGame } = await import('../lib/game.ts');
  const g = initialState();
  g.stock.food = 450;
  g.population = 20;
  g.tech = ['fire', 'pottery'];
  g.buildings.home = 5;
  g.time = 999;
  g.produced.tools = 400;
  g.paused = true;
  g.settings = { showHuntingGuide: false };
  const fresh = restartGame(g);
  assert.equal(fresh.population, 5);
  assert.equal(fresh.stock.food, 0);
  assert.deepEqual(fresh.tech, []);
  assert.deepEqual(fresh.buildings, { home: 0, warehouse: 0 });
  assert.equal(fresh.time, 0);
  assert.equal(fresh.paused, true);
  assert.equal(fresh.produced.tools, undefined);
  assert.deepEqual(fresh.workers, {});
  assert.equal(fresh.settings.showHuntingGuide, false);
  assert.ok(validSave(fresh));
  assert.equal(g.population, 20);
});

test('new villages produce no food until someone is assigned', () => {
  const g = initialState();
  assert.deepEqual(g.workers, {});
  const idle = advance(g, 10);
  assert.equal(idle.produced.food, 0);
  assert.equal(idle.stock.food, 0);
  for (const job of ['gatherer', 'hunter']) {
    const working = advance(assign(g, job, 5), 10);
    assert.ok(working.produced.food > 0);
    assert.ok(working.stock.food > g.stock.food);
  }
});

test('non-food jobs wait for positive food balance, regardless of stock', async () => {
  const { foodBalance } = await import('../lib/game.ts');
  let g = initialState();
  g.randomSeed = 123456789; // No hunting discoveries that change the food balance.
  g.workers = { woodcutter: 1 };
  g.stock.food = 100;
  assert.equal(advance(g, 10).stock.wood, 0);
  g.stock.food = 0;
  g.workers.hunter = 4;
  assert.ok(foodBalance(g) > 0);
  const active = advance(g, 1);
  assert.equal(active.stock.wood, 0.5);
  assert.equal(active.population, 5);
  g.population = 6;
  g.workers = { hunter: 4, woodcutter: 1 };
  assert.ok(Math.abs(foodBalance(g)) < 1e-9);
  assert.equal(advance(g, 10).stock.wood, 0);
});

test('opening has exactly four nodes and hides require actual hunting output', async () => {
  const { visibleConcepts } = await import('../lib/game.ts');
  const g = initialState();
  assert.deepEqual([...visibleConcepts(g)].sort(), [
    'food',
    'gatherer',
    'hunter',
    'population',
  ]);
  const assigned = assign(g, 'hunter', 1);
  assert.equal(visibleConcepts(assigned).has('hides'), false);
  const worked = advance(assigned, 1);
  assert.ok(visibleConcepts(worked).has('hides'));
  const stopped = assign(worked, 'hunter', -1);
  stopped.stock.hides = 0;
  assert.ok(visibleConcepts(stopped).has('hides'));
  const gathered = advance(assign(g, 'gatherer', 1), 1);
  assert.equal(visibleConcepts(gathered).has('hides'), false);
});
test('visible opening jobs reveal materials without toolmaking without a progression deadlock', async () => {
  const { visibleConcepts } = await import('../lib/game.ts');
  let start = initialState();
  start.randomSeed = 123456789;
  let g = advance(assign(start, 'gatherer', 1), 180);
  assert.ok(visibleConcepts(g).has('woodcutter'));
  assert.ok(visibleConcepts(g).has('knapper'));
  g = assign(g, 'woodcutter', 1);
  g = assign(g, 'knapper', 1);
  g = advance(g, 10);
  assert.ok(!visibleConcepts(g).has('toolmaker'));
});

test('farming needs a wild grain and fresh water, with no fire or knowledge requirement', async () => {
  const { farmingReady } = await import('../lib/game.ts');
  for (const discoveries of [[], ['rice'], ['spring'], ['berries', 'river']]) {
    const g = initialState();
    g.discoveries = discoveries;
    assert.equal(farmingReady(g), false);
    assert.equal(advance(g, 1).tech.includes('agriculture'), false);
  }
  const g = initialState();
  g.discoveries = ['rice', 'spring'];
  assert.ok(farmingReady(g));
  g.activity={gatherer:600};
  assert.ok(advance(g, 1).tech.includes('agriculture'));
});
test('exploration finds are job-specific, persistent, unique and reproducible offline', async () => {
  const { compendium } = await import('../lib/game.ts');
  for (const job of ['gatherer', 'hunter']) {
    const g = initialState();
    g.randomSeed = 123456789;
    g.workers = { [job]: 1 };
    let live = g;
    for (let i = 0; i < 600; i++) live = advance(live, 1);
    const offline = advance(g, 600);
    assert.deepEqual(offline, live);
    assert.ok(offline.discoveries.length > 0);
    assert.equal(new Set(offline.discoveries).size, offline.discoveries.length);
    assert.ok(
      offline.discoveries.every(
        (id) => compendium.find((e) => e.id === id).job === job,
      ),
    );
    assert.ok(validSave(JSON.parse(JSON.stringify(offline))));
  }
  const idle = advance(initialState(), 600);
  assert.deepEqual(idle.discoveries, []);
});
test('knowledge and its specialists never appear on the map', async () => {
  const { visibleConcepts } = await import('../lib/game.ts');
  const g = initialState();
  g.tech = technologies.map((t) => t.id);
  g.stock.knowledge = 100;
  g.workers.thinker = 1;
  const migrated = advance(g, 1);
  assert.equal(migrated.workers.thinker, undefined);
  for (const id of ['knowledge', 'thinker', 'elder'])
    assert.equal(visibleConcepts(migrated).has(id), false);
});

test('fallen branches reveal wood before the collector; spending wood keeps it revealed', async () => {
  const { visibleConcepts } = await import('../lib/game.ts');
  let g = initialState();
  g.randomSeed = 123456789;
  g.workers = { gatherer: 1 };
  let first;
  for (let i = 0; i < 1000 && !first; i++) {
    g = advance(g, 1);
    if (g.produced.wood > 0) first = structuredClone(g);
  }
  assert.ok(first);
  assert.equal(first.produced.wood, 1);
  assert.ok(visibleConcepts(first).has('wood'));
  assert.equal(visibleConcepts(first).has('woodcutter'), false);
  assert.ok(first.discoveries.includes('fallen-branches'));
  g = advance(g, 1000);
  assert.ok(visibleConcepts(g).has('woodcutter'));
  g.stock.wood = 0;
  assert.ok(visibleConcepts(g).has('woodcutter'));
  const hunt = initialState();
  hunt.randomSeed = 123456789;
  hunt.workers = { hunter: 1 };
  const hunted = advance(hunt, 1000);
  assert.equal(hunted.produced.wood, 0);
  assert.equal(visibleConcepts(hunted).has('woodcutter'), false);
});

test('a stockpile alone cannot support growth and both clocks freeze when blocked',()=>{
  const g=initialState()
  g.stock.food=400
  g.migrationProgress=.9;g.naturalProgress=.95
  assert.equal(populationGrowth(g).reason,'food')
  for(const blocked of [g,{...g,paused:true,workers:{hunter:5}},
      {...g,workers:{hunter:5},settings:{...g.settings,autoGrowth:false}},
      {...g,workers:{hunter:12},population:12,discoveries:['spring']}]){
    const n=advance(blocked,30)
    assert.equal(n.population,blocked.population)
    assert.equal(n.migrationProgress,.9)
    assert.equal(n.naturalProgress,.95)
  }
  assert.ok(!validSave({...g,naturalProgress:1}))
  assert.ok(!validSave({...g,migrationProgress:-.1}))
  assert.ok(validSave(g))
})
test('automatic growth respects supply, pause setting and population capacity', () => {
  const g = initialState();
  g.stock.food = 19;
  assert.equal(advance(g, 1).population, 5);
  g.stock.food = 100;
  g.settings = { showHuntingGuide: true, autoGrowth: false };
  assert.equal(advance(g, 1).population, 5);
  g.settings.autoGrowth = true;
  g.population = 10;
  assert.equal(advance(g, 1).population, 10);
  assert.equal(advance(g, 1).stock.food, 98.5);
});

test('every grain and water combination unlocks cultivation after practice', async () => {
  const { visibleConcepts, ratePreview } = await import('../lib/game.ts');
  for (const grain of ['rice', 'wheat', 'barley']) {
    for (const water of ['spring','river','lake','stream']) {
      let g = initialState();
      assert.equal(visibleConcepts(g).has('farmer'), false);
      g.discoveries = [grain, water];g.activity={gatherer:600};
      g.settings = { showHuntingGuide: true, autoGrowth: false };
      g = advance(g, 1);
      assert.equal(visibleConcepts(g).has('farmer'), true);
      g = assign(g, 'farmer', 1);
      assert.equal(g.workers.farmer, 1);
      const net=grain==='wheat'?.13:.05;assert.ok(Math.abs(ratePreview(g).rates.food-net)<1e-6);
      const offline = advance(g, 60);
      assert.ok(Math.abs(offline.stock.food-60*net)<1e-6);
      assert.deepEqual(offline.discoveries, [grain, water]);
      let live = g;
      for (let second = 0; second < 60; second++) live = advance(live, 1);
      assert.deepEqual(offline.stock, live.stock);
      const stopped = assign(offline, 'farmer', -1);
      assert.equal(ratePreview(stopped).rates.food, -0.75);
    }
  }
});

test('custom node layouts survive save reload and simulation without changing production', () => {
  const g = initialState();
  g.nodePositions = { food: { x: 420, y: 240 }, hunter: { x: 720, y: 510 } };
  const loaded = JSON.parse(JSON.stringify(g));
  assert.equal(validSave(loaded), true);
  assert.deepEqual(advance(loaded, 10).nodePositions, g.nodePositions);
  const plain = initialState();
  plain.randomSeed = g.randomSeed;
  assert.deepEqual(advance(loaded, 10).stock, advance(plain, 10).stock);
});

test('hearths consume wood for live heat and cooking scales with fuel', async () => {
  const { heatSupply } = await import('../lib/game.ts');
  const g = initialState();
  g.tech = ['fire'];
  g.workers = { hunter: 1, hearthkeeper: 1 };
  g.settings = { showHuntingGuide: true, autoGrowth: false };
  g.stock.wood = 1;
  assert.equal(heatSupply(g).supply, 4);
  assert.equal(heatSupply(g).used, 1);
  const hot = advance(g, 1);
  assert.equal(hot.stock.wood, 0.5);
  assert.ok(Math.abs(hot.stock.food - 0.69) < 1e-8);
  g.stock.wood = 0;
  const cold = advance(g, 1);
  assert.ok(Math.abs(cold.stock.food - 0.45) < 1e-8);
  g.stock.wood = 0.0625;
  assert.equal(heatSupply(g).bonus, 0.1);
  assert.equal(advance(g, 1).stock.wood, 0);
  assert.equal('heat' in hot.stock, false);
  g.stock.wood = 10;
  let live = g;
  for (let i = 0; i < 30; i++) live = advance(live, 1);
  assert.deepEqual(advance(g, 30), live);
  g.workers = { hearthkeeper: 1 };
  assert.equal(heatSupply(g).supply, 0);
  assert.equal(advance(g, 1).stock.wood, 10);
});


test('shelters unlock early and builders automatically add permanent capacity', async () => {
  const { housing, visibleConcepts, restartGame } = await import('../lib/game.ts');
  let g = initialState();
  assert.equal(visibleConcepts(g).has('shelters'), false);
  g.produced.wood = 3;
  g.produced.hides = 1;
  g = advance(g, 1);
  assert.ok(visibleConcepts(g).has('builder'));
  g.settings = { showHuntingGuide: true, autoGrowth: false };
  g.workers = { gatherer: 1, builder: 1 };
  // Seed produces no incidental wood during this single step.
  g.randomSeed = 123456789;
  g.stock.wood = 20;
  g.stock.preparedhides = 10;
  const first = advance(g, 1);
  assert.equal(first.shelterProgress, 0.01);
  assert.equal(first.stock.wood, 19.8);
  assert.equal(first.stock.preparedhides, 9.9);
  const built = advance(g, 100);
  assert.equal(built.shelters, 1);
  assert.equal(housing(built), 12);
  assert.ok(validSave(JSON.parse(JSON.stringify(built))));
  let live = g;
  for (let i = 0; i < 100; i++) live = advance(live, 1);
  assert.deepEqual(built, live);
  built.stock.preparedhides = 0;
  const stopped = advance(built, 10);
  assert.equal(stopped.shelterProgress, built.shelterProgress);
  assert.equal(housing(stopped), 12);
  assert.equal(housing(restartGame(stopped)), 10);
});


test('clay is found only after a river and pottery needs clay plus fire', async () => {
  let g = initialState();
  g.randomSeed = 123456789;
  g.workers.hunter = 1;
  let sawClay = false;
  for (let i = 0; i < 4000 && !sawClay; i++) {
    const next = advance(g, 1);
    if (next.discoveries.includes('claydeposit')) {
      assert.ok(g.discoveries.includes('river'));
      sawClay = true;
    }
    g = next;
  }
  assert.ok(sawClay);
  assert.ok(g.tech.includes('clayworking'));
  assert.ok(!g.tech.includes('pottery'));
  g.tech.push('fire');
  g.produced.clay = 5;
  assert.ok(advance(g, 1).tech.includes('pottery'));
});

test('pottery shares heat proportionally, stops without fuel and preserves clay', async () => {
  const { heatSupply } = await import('../lib/game.ts');
  const g = initialState();
  delete g.settings; // Legacy one-hunter village with a fixed heat demand.
  g.tech = ['fire','pottery'];
  g.workers = { hunter: 1, potter: 2, hearthkeeper: 1 };
  g.stock.wood = 10; g.stock.clay = 10;
  const heat = heatSupply(g);
  assert.equal(heat.demand, 5);
  assert.equal(heat.cookingUsed, 0.8);
  assert.equal(heat.potteryUsed, 3.2);
  const next = advance(g, 1);
  assert.ok(Math.abs(next.stock.pottery - 0.56) < 1e-8);
  assert.ok(Math.abs(next.stock.clay - 9.2) < 1e-8);
  assert.equal(next.stock.wood, 9.5);
  g.stock.wood = 0;
  assert.equal(advance(g, 1).stock.pottery, 0);
  assert.equal(advance(g, 1).stock.clay, 10);
  g.stock.wood = 10;
  let live = g;
  for (let i = 0; i < 30; i++) live = advance(live, 1);
  assert.deepEqual(advance(g, 30), live);
  assert.ok(validSave(g));
});



test('animal keeping requires domesticable wildlife, farming, cordage and a completed shelter', () => {
  const g = initialState();
  g.tech = ['agriculture','cordage'];
  g.discoveries = ['deer'];
  g.shelters = 1;
  assert.ok(!advance(g, 1).tech.includes('animalkeeping'));
  g.discoveries.push('wildboar');
  g.shelters = 0;
  assert.ok(!advance(g, 1).tech.includes('animalkeeping'));
  g.shelters = 1;
  assert.ok(advance(g, 1).tech.includes('animalkeeping'));
});

test('enclosures and herds establish automatically, grow within capacity, and survive shortages', async () => {
  const { herdActivity, restartGame } = await import('../lib/game.ts');
  let g = initialState();
  g.tech = ['animalkeeping'];
  g.discoveries = ['wildgoats'];
  g.settings = { showHuntingGuide: true, autoGrowth: false };
  g.workers = { hunter: 2, builder: 1 };
  g.construction.enclosures={weight:2};
  g.stock.wood = 20; g.stock.cord = 10;
  g = advance(g, 100);
  assert.equal(g.herd.enclosures, 1);
  assert.equal(g.herd.goats, 0);
  g.workers = { hunter: 2, animalkeeper: 1 };
  g = advance(g, 100);
  assert.ok(g.herd.goats >= 2);
  assert.equal(g.herd.establishment, 1);
  assert.ok(herdActivity(g).output > herdActivity(g).feed);
  let live = g;
  for (let i = 0; i < 120; i++) live = advance(live, 1);
  assert.deepEqual(advance(g, 120), live);
  g = advance(g, 2000);
  assert.ok(g.herd.goats <= 8);
  const goats = g.herd.goats;
  g.workers = {};
  g.stock.food = 0;
  const stopped = advance(g, 100);
  assert.equal(stopped.herd.goats, goats);
  assert.equal(stopped.stock.food, 0);
  g.workers = { animalkeeper: 1 };
  assert.equal(advance(g, 1).herd.goats, goats);
  assert.ok(validSave(JSON.parse(JSON.stringify(g))));
  assert.equal(restartGame(g).herd, undefined);
});

test('new and restarted games pause until the player assigns workers and resumes', async () => {
  const { restartGame } = await import('../lib/game.ts');
  const fresh = pausedInitialState();
  assert.equal(fresh.paused, true);
  const assigned = assign(fresh, 'gatherer', 5);
  assert.equal(assigned.workers.gatherer, 5);
  assert.deepEqual(advance(assigned, 600), assigned);
  const resumed = advance({ ...assigned, paused: false }, 1);
  assert.ok(resumed.stock.food > 0);
  assert.equal(restartGame(resumed).paused, true);
});


test('settlement needs respects capacity and no longer requests equipment', async () => {
  const { settlementNeeds } = await import('../lib/game.ts');
  let g = pausedInitialState();
  const opening = settlementNeeds(g);
  assert.deepEqual(opening.map(n => n.node), ['population']);
  g = { ...g, paused: false, population: 10 };
  assert.ok(settlementNeeds(g).some(n => n.message.includes('capacity')));
  assert.ok(!settlementNeeds(g).some(n => n.node === 'builder'));
  g.tech = ['sheltermaking', 'woodworking'];
  g.workers = { hunter: 2, builder: 1 };
  const needs = settlementNeeds(g);
  assert.ok(needs.some(n => n.node === 'builder'));
  assert.ok(!needs.some(n => n.node === 'sticks'));
  g.stock.sticks = 2;
  assert.ok(!settlementNeeds(g).some(n => n.node === 'sticks'));
  g.settings = { showHuntingGuide: true, showSettlementNeeds: false };
  assert.equal(JSON.parse(JSON.stringify(g)).settings.showSettlementNeeds, false);
  assert.ok(validSave(g));
});


test('raw hides require preparation before construction and older saves remain readable', () => {
  let g = initialState();
  delete g.settings;
  delete g.stock.preparedhides;
  assert.ok(validSave(g));
  g.produced.hides = 3;
  g.produced.stone = 10;
  g.workers.hunter = 1;
  g = advance(g, 1);
  g=advance(g,1);assert.ok(g.tech.includes('hidepreparation'));
  g.tech.push('sheltermaking');
  g.stock.wood = 10;
  g.workers = { hunter: 1, builder: 1 };
  assert.equal(advance(g, 1).shelterProgress || 0, 0);
  g = assign(g, 'hideworker', 1);
  const next = advance(g, 1);
  assert.ok(next.produced.preparedhides > 0);
  assert.ok(next.shelterProgress > 0);
  const paused = { ...next, paused: true };
  assert.deepEqual(advance(paused, 100), paused);
  assert.ok(validSave(next));
});


test('nets need actual fishing experience, accumulated per worker and preserved offline', () => {
  let g = initialState();
  g.tech = ['fishing','cordage'];
  g.produced.cord = 8;
  assert.ok(!advance(g, 500).tech.includes('netting'));
  g.workers = { fisher: 2 };
  g.settings = { showHuntingGuide: true, autoGrowth: false };
  g = advance(g, 59);
  assert.equal(g.activity.fisher, 118);
  assert.ok(!g.tech.includes('netting'));
  const next = advance(g, 1);
  assert.ok(next.tech.includes('netting'));
  assert.equal(next.activity.fisher, 120);
  const paused = { ...next, paused: true };
  assert.deepEqual(advance(paused, 100), paused);
  const loaded = JSON.parse(JSON.stringify(next));
  assert.ok(validSave(loaded));
  let live = next;
  for (let i = 0; i < 30; i++) live = advance(live, 1);
  assert.deepEqual(advance(loaded, 30), live);
});

test('craft practice excludes blocked work and old discoveries stay unlocked', () => {
  const g = initialState();
  g.tech = ['hidepreparation'];
  g.workers = { hunter: 0, hideworker: 1 };
  g.stock.hides = 20;
  assert.equal(advance(g, 10).activity?.hideworker || 0, 0);
  g.workers.gatherer = 5; g.population = 6;
  g.stock.hides = 0;
  assert.equal(advance(g, 10).activity?.hideworker || 0, 0);
  g.stock.hides = 0.2;
  assert.equal(advance(g, 1).activity.hideworker, 0.5);
  g.tech.push('netting');
  delete g.activity;
  assert.ok(validSave(g));
  assert.ok(advance(g, 1).tech.includes('netting'));
});


test('dwelling upgrades spend new materials, add capacity and can be switched back to basic shelters', async () => {
  const { housing } = await import('../lib/game.ts');
  const g = initialState();
  g.randomSeed=123456789;
  g.tech = ['sheltermaking','dwellings'];
  g.settings = { showHuntingGuide: true, autoGrowth: false };
  g.shelters = 1;
  g.workers = { hunter: 2, builder: 1 };
  g.stock.wood = 100; g.stock.clay = 20; g.stock.fibres = 10;
  g.construction={shelters:{weight:0},upgrades:{weight:2}};
  const upgraded = advance(g, 100);
  assert.equal(upgraded.upgradedShelters, 1);
  assert.equal(upgraded.shelters, 1);
  assert.equal(housing(upgraded), 14);
  assert.ok(upgraded.stock.clay < 1e-8);
  g.stock.clay = 0; g.stock.preparedhides = 10;
  g.construction={shelters:{weight:2},upgrades:{weight:0}};
  const fallback = advance(g, 100);
  assert.equal(fallback.shelters, 2);
  assert.equal(fallback.upgradedShelters || 0, 0);
  assert.equal(housing(fallback), 14);
  assert.ok(validSave(upgraded));
});

test('successful care and actual herd growth unlock animal improvements', async () => {
  const { herdActivity } = await import('../lib/game.ts');
  const g = initialState();
  g.tech = ['animalkeeping'];
  g.discoveries = ['wildgoats'];
  g.settings = { showHuntingGuide: true, autoGrowth: false };
  g.workers = { hunter: 2, animalkeeper: 1 };
  g.stock.food = 100;
  g.herd = { goats: 4, establishment: 1, enclosures: 2, enclosureProgress: 0 };
  assert.equal(herdActivity(g).tended, 4);
  const next = advance(g, 600);
  assert.ok(next.tech.includes('herdmanagement'));
  assert.ok(next.tech.includes('breeding'));
  assert.equal(herdActivity(next).tended, 6);
  let live = g;
  for (let i = 0; i < 600; i++) live = advance(live, 1);
  assert.deepEqual(next, live);
  g.workers = {}; g.stock.food = 0;
  const stopped = advance(g, 600);
  assert.ok(!stopped.tech.includes('herdmanagement'));
  assert.equal(stopped.activity?.goatgrowth || 0, 0);
});


import {eras,chooseWork,availableWorks,industryNodes,environment,productionDetails,visibleConcepts,resources,compendium} from '../lib/game.ts'
const stable=()=>({...initialState(),randomSeed:1,settings:{showHuntingGuide:false,autoGrowth:false}})
test('legacy tool workers become free even on pause and old storage survives exactly once',()=>{
 const g=pausedInitialState()
 g.workers={woodworker:1,toolmaker:2,pointmaker:1,basketmaker:1}
 g.stock.baskets=23;g.stock.tools=5;g.tech=['woodworking','basketry']
 assert.ok(validSave(g))
 const n=advance(g,0)
 assert.deepEqual(n.workers,{})
 assert.equal(capacity(n,'food'),715)
 assert.deepEqual(advance(n,0),n)
 assert.ok(validSave(n))
 assert.equal(g.stock.tools,5)
})
test('no stock or jobs for equipment at any technology level',()=>{
 const g=stable();g.tech=technologies.map(t=>t.id)
 for(const k of ['toolmaker','woodworker','gearmaker','pointmaker','basketmaker','netmaker','nets','baskets','points','sticks','spears','tools']){
  assert.ok(!visibleConcepts(g).has(k)&&!resources[k]&&!jobs.some(j=>j.id===k))
  assert.equal(assign(g,k,1),g)
 }
})
test('specific passive bonuses stack additively and match actual output',()=>{
 const g=stable();g.tech=['woodworking','spearmaking','tracking','knives','stoneaxes','basketry','netting','fishing']
 g.workers={hunter:1,woodcutter:1,knapper:1,fisher:1,gatherer:1}
 const n=advance(g,1)
 assert.equal(n.stock.stone,.8)
 assert.equal(n.produced.hides,.26)
 for (const [id,rate] of Object.entries({hunter:2.1,woodcutter:.75,gatherer:1.25,fisher:2.625})){
  const d=productionDetails(g,id)[0];assert.ok(Math.abs(d.total-rate)<1e-8)
 }
 assert.ok(Math.abs(n.produced.food-5.975)<1e-8)
})
test('wild stocks decline under pressure and recover without intervention when rested',()=>{
 for(const id of ['hunter','fisher','gatherer','woodcutter']){
  const g=stable();g.tech=['fishing'];g.population=25;g.workers={[id]:20,farmer:5};g.tech.push('agriculture')
  const busy=advance(g,600)
  assert.ok(environment(busy,id).factor<.6,id)
  busy.workers={}
  const rested=advance(busy,1800)
  assert.ok(environment(rested,id).factor>.99,id)
  assert.ok(validSave(rested))
 }
})
test('invalid environmental values are rejected',()=>{
 for(const value of [-1,2,Infinity,NaN])assert.ok(!validSave({...stable(),abundance:{hunter:value}}))
})
test('hunting milestones use accumulated labour, independent of boosts',()=>{
 const g=stable();g.workers={hunter:5}
 const n=advance(g,19);assert.ok(!n.tech.includes('tracking'))
 assert.ok(advance(n,1).tech.includes('tracking'))
 assert.ok(advance(n,2981).tech.includes('tradition'))
})
test('farming requires practice and excess labour gives diminishing returns',()=>{
 const g=stable();g.discoveries=['rice','river'];g.workers={gatherer:1}
 const n=advance(g,599);assert.ok(n.tech.includes('seeds')&&!n.tech.includes('agriculture'))
 const f=advance(n,1);f.workers={farmer:5};f.discoveries=['rice','river']
 assert.ok(f.tech.includes('agriculture'))
 assert.ok(Math.abs(productionDetails(f,'farmer')[0].total-3.48)<1e-6)
 const late=advance(f,800)
 assert.ok(late.tech.includes('selection'))
 assert.ok(productionDetails(late,'farmer')[0].total>5)
})
test('axes require practice and materials without using up a supply',()=>{
 const g=stable();g.workers={hunter:1,woodcutter:1,knapper:1}
 const n=advance(g,200)
 assert.ok(n.tech.includes('stoneaxes'))
 assert.equal(advance(n,1).produced.wood-n.produced.wood,.75)
})
test('all discoveries reachable from five settlers with surveys and mixed herds',()=>{
 const {g}=campaign(123456789,true,true,true)
 assert.ok(g.stars)
 assert.deepEqual(compendium.filter(e=>!g.discoveries.includes(e.id)).map(e=>e.id),[])
 assert.deepEqual(technologies.filter(t=>!g.tech.includes(t.id)).map(t=>t.id),[])
 assert.ok(validSave(g))
})
test('new residents wait for manual assignment even after all hunting milestones',()=>{
 const g=initialState();g.workers={hunter:2,gatherer:3};g.randomSeed=42
 const n=advance(g,8000)
 assert.ok(n.population>5)
 assert.deepEqual(n.workers,g.workers)
 assert.ok(n.tech.includes('tradition'))
})
test('overworked grounds give diminishing returns and partial rest restores yields',()=>{
 const g=stable();g.population=12;g.workers={hunter:12}
 const n=advance(g,300)
 const low=environment(n,'hunter').factor
 n.workers.hunter=1
 const m=advance(n,100)
 assert.ok(low<.7&&environment(m,'hunter').factor>low)
 assert.deepEqual(advance({...n,paused:true},900).abundance,n.abundance)
})

test('legacy saves load with empty industrial stock and no early automation',()=>{
 const g=stable()
 for(const {id} of industryNodes){delete g.stock[id];delete g.produced[id]}
 assert.ok(validSave(g))
 const n=advance(g,1)
 for(const {id} of industryNodes){
  assert.ok(!visibleConcepts(n).has(id))
  if(resources[id])assert.equal(n.stock[id],0)
 }
 assert.equal(chooseWork(n,'archive'),n)
 assert.equal(validSave({...g,preferred:'hunter'}),false)
 assert.equal(validSave({...g,work:'square'}),false)
 assert.equal(validSave({...g,delivered:{granary:{wood:125}}}),false)
})
test('projects bank partial deliveries, resume after a save, and cannot be repeated',()=>{
 let g=stable()
 g.tech=['agriculture','smelting']
 g.workers={hunter:1,builder:4}
 Object.assign(g.stock,{wood:120,stone:400,copper:30,clay:120})
 g=advance(chooseWork(g,'granary'),75)
 assert.ok(Math.abs(g.stock.wood-60)<1e-6)
 g=advance(chooseWork(g,'kiln'),150)
 assert.ok(Math.abs(g.stock.wood-60)<1e-6)
 g=JSON.parse(JSON.stringify(g))
 assert.ok(validSave(g))
 g=advance(chooseWork(g,'granary'),76)
 assert.equal(capacity(g,'food'),1300)
 assert.equal(chooseWork(g,'granary'),g)
 assert.ok(g.stock.wood<1e-6)
 g=advance(chooseWork(g,'kiln'),151)
 assert.deepEqual(g.completed,['granary','kiln'])
 assert.ok(validSave(g))
})
test('production shares fuel and the furnace changes yield without extra consumption',()=>{
 const g=stable()
 g.tech=['smelting','casting']
 g.workers={hunter:2,smelter:1,founder:1}
 Object.assign(g.stock,{ore:1,charcoal:.17,tin:.2})
 const n=advance(g,1),hot=advance({...g,completed:['kiln']},1)
 assert.ok(Math.abs(hot.produced.copper-.15)<1e-8)
 assert.ok(Math.abs(n.produced.copper-.1)<1e-8)
 assert.ok(Math.abs(n.produced.bronze-.05)<1e-8)
 assert.equal(n.stock.ore,hot.stock.ore)
 assert.equal(n.stock.charcoal,hot.stock.charcoal)
})
test('record keeping requires 25 people, tablets and a hall, then staffing is opt in',()=>{
 const g=initialState()
 g.tech=['writing'];g.produced.tablets=60;g.population=24;g.shelters=12
 g.completed=['archive'];g.workers={hunter:1}
 assert.ok(!advance(g,1).tech.includes('stewards'))
 g.population=25
 assert.ok(!advance({...g,completed:[]},1).tech.includes('stewards'))
 const n=advance(g,1)
 assert.ok(n.tech.includes('stewards'))
 n.workers={hunter:1,farmer:20};n.tech.push('agriculture','plough','selection','sickles','surplus');n.migrationProgress=.999
 n.stock.food=120
 assert.deepEqual(advance(n,1).workers,n.workers)
 n.preferred='gatherer'
 const later=advance(n,1)
 assert.equal(later.population,27)
 assert.equal(later.workers.gatherer,2)
 assert.equal(later.workers.hunter,1)
 assert.ok(validSave(later))
})
test('public works run offline exactly as live and pause with the village',()=>{
 const g=stable();g.tech=['agriculture'];g.work='granary'
 g.workers={hunter:1,builder:4};g.stock.stone=80;g.stock.wood=120
 const p={...g,paused:true}
 assert.deepEqual(advance(p,999),p)
 let live=g
 for(let i=0;i<200;i++)live=advance(live,1)
 assert.deepEqual(advance(g,200),live)
})

test('staffing is optional and percentage rules require bureaucracy',()=>{
 const g=stable()
 assert.equal(setOrder(g,'hunter',{count:2}),g)
 g.tech=['census']
 assert.equal(setOrder(g,'hunter',{count:40,percent:true}),g)
 assert.equal(advance(setOrder(g,'hunter',{count:2}),5).workers.hunter,2)
 g.tech.push('bureaucracy')
 const n=advance(setOrder(g,'hunter',{count:40,percent:true}),5)
 assert.equal(n.workers.hunter,2)
 assert.ok(validSave(n))
})
test('stock ceilings lend workers and reclaim them when stock falls',()=>{
 const g=stable()
 g.tech=['census','accounting','administration']
 g.fallback='gatherer';g.workers={hunter:2};g.stock.food=200
 const n=advance(setOrder(g,'hunter',{count:2,ceiling:100}),5)
 assert.equal(n.workers.hunter,0)
 assert.equal(n.workers.gatherer,5)
 n.stock.food=0
 const m=advance(n,5)
 assert.equal(m.workers.hunter,2)
 assert.equal(m.workers.gatherer,3)
 assert.ok(validSave(m))
})
test('market exchanges preserve reserves and freight costs offline',()=>{
 const g=stable()
 g.completed=['market'];g.stock.wood=106;g.stock.freight=1
 g.trade={from:'wood',to:'stone',reserve:100}
 const n=advance(g,20)
 assert.equal(n.stock.wood,100)
 assert.equal(n.stock.stone,2)
 assert.ok(Math.abs(n.stock.freight-.8)<1e-6)
 assert.deepEqual(advance(advance(g,10),10),n)
})
test('deep mining needs simultaneous practice',()=>{
 const g=stable()
 g.tech=['prospecting'];g.population=12;g.workers={hunter:4,gatherer:4,miner:2}
 const n=advance(g,240)
 assert.ok(!n.tech.includes('deepMining'))
 n.workers.miner=3
 assert.ok(advance(n,121).tech.includes('deepMining'))
})

import {chooseMethod,methodFor,experimentHint,newColony,changeCrew,developColony,colonyRates} from '../lib/game.ts'

test('team experiments provide a partial clue and stop when the team splits',()=>{
 const g=stable();g.workers={hunter:3};g.tech=['tracking']
 const n=advance(g,20)
 assert.match(experimentHint(n),/Hunter/)
 n.workers.hunter=2
 assert.equal(advance(n,100).activity.hunterTeam,20)
 n.workers.hunter=3
 assert.ok(advance(n,70).tech.includes('pack'))
})
test('tractor work uses inputs, switches back and preserves the manual harvest during shortages',()=>{
 const g=stable();g.workers={farmer:2};g.tech=['agriculture']
 assert.equal(chooseMethod(g,'farmer','tractors'),g)
 g.tech.push('factory')
 const n=chooseMethod(g,'farmer','tractors')
 assert.ok(validSave(n))
 assert.equal(advance(n,1).stock.food,advance(g,1).stock.food)
 n.stock.parts=1;n.stock.coal=1
 const m=advance(n,1)
 assert.ok(m.stock.food>40&&m.stock.parts<1&&m.stock.coal<1)
 assert.equal(methodFor(chooseMethod(m,'farmer',''),'farmer'),undefined)
 assert.ok(!validSave({...g,methods:{farmer:'solar'}}))
})
test('nation-scale growth uses batches, respects capacity and survives a save',()=>{
 const g=stable();g.tech=['city','agriculture'];g.completed=['network']
 g.population=9_999_999_900;g.workers={farmer:8_000_000_000};g.settings.autoGrowth=true
 assert.equal(populationGrowth(g).beds,100)
 const n=advance(g,1)
 assert.equal(n.population,10_000_000_000)
 assert.ok(validSave(JSON.parse(JSON.stringify(n))))
})
test('supply planning terminates with rail freight and coal depending on each other',()=>{
 let g=stable()
 g.tech=['census','ai','steam','coalfields','transport','computing']
 g.planning=true;g.work='engines';g=chooseMethod(g,'carter','rail')
 assert.equal(advance(g,5).workers.collier,1)
})
test('an expedition waits for idle settlers and transfers them only once',()=>{
 const g=stable()
 g.tech=['orbit'];g.work='outpost';g.delivered={outpost:{cargo:160,food:5000,steel:400,fuel:200}}
 g.population=105;g.workers={hunter:6}
 assert.ok(!advance(g,1).mars)
 g.workers.hunter=5
 const n=advance(g,2)
 assert.equal(n.population,5)
 assert.equal(n.mars.people,100)
 assert.ok(validSave(n))
})
test('depleted Mars recovers without imports, advances offline and develops habitats',()=>{
 const g=stable();g.tech=['mars'];g.mars=newColony()
 const n=advance(g,300)
 assert.equal(n.mars.food,0)
 assert.equal(changeCrew(n.mars,'ice',101),n.mars)
 for(const [task,v] of Object.entries({solar:17,ice:18,oxygen:17,crops:21,construction:6,science:20}))
   n.mars=changeCrew(n.mars,task,v)
 assert.ok(colonyRates(n.mars).independent)
 const m=advance(n,1000)
 assert.ok(m.mars.food>0&&m.tech.includes('terraform'))
 assert.deepEqual(m,advance(advance(n,400),600))
 assert.ok(developColony(developColony(m.mars)).terraformed)
 assert.ok(validSave(m))
})
test('cargo support spends Earth cargo and cannot earn independence',()=>{
 const g=stable();g.tech=['mars'];g.mars=newColony();g.stock.cargo=50;g.mars.imports=true
 const n=advance(g,300)
 assert.ok(n.mars.food>200&&n.stock.cargo<27&&!n.activity.independence)
 assert.ok(!validSave({...n,mars:{...n.mars,food:-1}}))
})

import {surveyRoutes,sendScouts,idlePeople,recallScouts,workStatus,workFraction,labourCost,works,builderSpeed} from '../lib/game.ts'

test('surveying needs experience, two idle residents and provisions',()=>{
 const g=stable();g.stock.food=50
 assert.deepEqual(surveyRoutes(g),[])
 assert.equal(sendScouts(g,'bend'),g)
 g.tech=['tracking'];g.workers={hunter:4}
 assert.equal(sendScouts(g,'bend'),g)
 g.workers.hunter=3
 assert.equal(sendScouts(g,'bank'),g)
 const n=sendScouts(g,'bend')
 assert.equal(n.stock.food,38)
 assert.equal(idlePeople(n),0)
 assert.equal(assign(n,'hunter',1),n)
 assert.equal(sendScouts(n,'grass'),n)
 assert.equal(advance({...n,paused:true},60).trips[0].left,45)
 assert.ok(validSave(n))
 assert.ok(!validSave({...n,workers:{hunter:4}}))
 assert.ok(!validSave({...n,trip:{id:'bend',left:-1}}))
})
test('scouts return offline and guarantee clay without random exploration',()=>{
 const g=stable();g.tech=['tracking'];g.stock.food=100
 let n=advance(sendScouts(g,'bend'),45)
 assert.ok(n.discoveries.includes('river'))
 assert.equal(idlePeople(n),5)
 assert.equal(sendScouts(n,'bend'),n)
 const trip=sendScouts(n,'bank')
 n=advance(JSON.parse(JSON.stringify(advance(trip,30))),45)
 assert.deepEqual(n,advance(trip,75))
 assert.ok(n.tech.includes('clayworking'))
 assert.equal(n.milestones.clayworking,120)
 assert.deepEqual(n.surveyed,['bend','bank'])
 assert.ok(validSave(n))
})
test('staffing orders cannot borrow travelling workers or double count a find',()=>{
 const g=stable();g.tech=['tracking','census'];g.stock.food=50;g.discoveries=['river']
 const n=advance(sendScouts(setOrder(g,'hunter',{count:5}),'bend'),44)
 assert.equal(n.workers.hunter,3)
 assert.equal(idlePeople(n),0)
 const back=advance(n,6)
 assert.equal(back.workers.hunter,5)
 assert.equal(back.discoveries.filter(k=>k==='river').length,1)
 assert.ok(validSave(back))
})
test('builders scale labour and materials together, including passive improvements',()=>{
 const g=stable();g.tech=['agriculture'];g.stock.wood=200;g.stock.stone=100;g.work='granary'
 g.workers={hunter:1}
 assert.equal(workStatus(g).eta,null)
 assert.equal(advance(g,50).stock.wood,200)
 g.workers.builder=1
 assert.equal(workStatus(g).eta,600)
 g.workers.builder=4
 assert.equal(workStatus(g).eta,150)
 const half=advance(g,75)
 assert.equal(workStatus(half).percent,50)
 assert.ok(Math.abs(half.stock.wood-140)<1e-7)
 assert.ok(Math.abs(half.stock.stone-60)<1e-7)
 g.tech.push('stoneaxes','woodworking','bronzeBlades')
 assert.equal(builderSpeed(g),2)
 const n=advance(g,75)
 assert.deepEqual(n.completed,['granary'])
 assert.ok(Math.abs(n.stock.wood-80)<1e-7)
 assert.ok(validSave(n))
})
test('scarcity limits all inputs, legacy prepaid goods stay credited, preview is read only',()=>{
 const g=stable();g.tech=['agriculture'];g.work='granary';g.workers={hunter:1,builder:2}
 g.stock.wood=.2;g.stock.stone=80
 const copy=structuredClone(g)
 assert.equal(workStatus(g).efficiency,50)
 assert.deepEqual(workStatus(g).short,['wood'])
 assert.deepEqual(g,copy)
 const n=advance(g,10)
 assert.equal(workStatus(n).eta,null)
 assert.ok(Math.abs(n.stock.stone-(80-80/600))<1e-7)
 g.delivered={granary:{wood:120,stone:40}};g.priority='wood'
 assert.ok(validSave(g))
 const done=advance(g,150)
 assert.equal(done.priority,undefined)
 assert.equal(done.stock.wood,.2)
 assert.deepEqual(done.completed,['granary'])
})
test('concurrent parties pay independently, return in any order and survive reloading',()=>{
 const g=stable();g.tech=['tracking'];g.stock.food=60;g.population=8
 const a=sendScouts(g,'bend',2)
 const n=sendScouts(a,'grass',4)
 assert.equal(n.stock.food,33)
 assert.equal(idlePeople(n),2)
 assert.equal(explorers(n),6)
 assert.equal(sendScouts(n,'grass'),n)
 assert.equal(sendScouts({...a,stock:{...a.stock,food:14}},'grass').trips.length,1)
 assert.ok(validSave(n))
 assert.ok(!validSave({...n,trips:[n.trips[0],n.trips[0]]}))
 assert.ok(!validSave({...n,population:5}))
 const back=advance(JSON.parse(JSON.stringify(n)),30)
 assert.deepEqual(back.surveyed,['grass'])
 assert.equal(explorers(back),2)
 assert.deepEqual(advance(back,15),advance(n,45))
 const recalled=recallScouts(n,'bend')
 assert.equal(recalled.stock.food,33)
 assert.equal(idlePeople(recalled),4)
 assert.deepEqual(advance(recalled,45).surveyed,['grass'])
 const old={...g,trip:{id:'bend',left:30}}
 assert.ok(validSave(old))
 const both=sendScouts(old,'grass',4)
 assert.deepEqual(advance(both,30).surveyed,['bend','grass'])
 assert.ok(validSave(advance(both,30)))
})

import {currentTask,nextGoal} from '../lib/game.ts'
test('opening guidance tracks practice, finds and lifetime production after spending',()=>{
 const g=stable();g.discoveries=['wheat'];g.activity={gatherer:125}
 assert.deepEqual(currentTask(g).goals.map(i=>i.value),[1,0,125])
 g.tech=['seeds','agriculture'];g.produced.wood=35;g.stock.wood=0
 assert.deepEqual(currentTask(g).goals.map(i=>i.value),[25,0])
 g.tech.push('fire')
 assert.match(nextGoal(g),/riverbed/)
 g.discoveries.push('river')
 assert.match(nextGoal(g),/riverbank/)
 g.tech.push('city')
 assert.equal(currentTask(g),undefined)
})

import {atlas,knownLand,invest,configureCamp,regionalPeople,tradeReport,specialties,campRates,explorers} from '../lib/game.ts'

function region(){
 const g=stable()
 g.worldSeed=4321;g.tech=['tracking','agriculture','community','fire','clayworking']
 g.population=40;g.stock.food=600;g.stock.wood=600;g.stock.stone=600
 g.surveyed=['grass','bend','forest','bank','ridge','peaks']
 return g
}
test('geography stays independent of random finds, and frontier routes hide their descendants',()=>{
 const g=stable();g.worldSeed=35
 assert.equal(knownLand(g).length,0)
 g.tech=['tracking'];g.workers={hunter:2,gatherer:3}
 assert.ok(!knownLand(g).some(d=>d.id==='peaks'))
 assert.deepEqual(atlas(g),atlas(advance(g,300)))
 assert.notDeepEqual(atlas(g),atlas({...g,worldSeed:123456}))
 assert.deepEqual(atlas(g),atlas(JSON.parse(JSON.stringify(g))))
 g.surveyed=['ridge']
 assert.ok(knownLand(g).some(d=>d.id==='peaks'))
 delete g.worldSeed
 const n=advance(g,1)
 assert.ok(validSave(n))
 assert.deepEqual(atlas(n),atlas(advance(n,120)))
})
test('larger exploration parties take less time and cannot be reassigned',()=>{
 const g=region();g.surveyed=[]
 const n=sendScouts(g,'bend',6)
 assert.equal(explorers(n),6)
 assert.equal(idlePeople(n),34)
 assert.equal(assign(n,'hunter',35),n)
 assert.ok(advance(n,14).trips.length)
 assert.ok(!advance(n,15).trips.length)
 assert.equal(sendScouts(g,'bend',7),g)
 assert.ok(!validSave({...n,trips:[{...n.trips[0],team:-2}]}))
})
test('outposts spend once, share the population and can return residents',()=>{
 const g=region()
 assert.equal(invest(g,'coast','found'),g)
 const poor={...g,stock:{...g.stock,wood:1}}
 assert.equal(invest(poor,'grass','found'),poor)
 const n=invest(g,'forest','found')
 assert.equal(n.stock.wood,500)
 assert.equal(invest(n,'forest','found'),n)
 assert.equal(regionalPeople(n),5)
 assert.equal(idlePeople(n),35)
 assert.equal(assign(n,'hunter',36),n)
 assert.equal(configureCamp(n,'forest',{people:7}),n)
 assert.equal(configureCamp(n,'forest',{automatic:true}),n)
 assert.equal(configureCamp(n,'forest',{product:'charcoal'}),n)
 assert.equal(idlePeople(configureCamp(n,'forest',{people:0})),40)
 assert.ok(validSave(n))
 assert.ok(!validSave({...n,camps:{forest:{...n.camps.forest,stock:{wood:-5}}}}))
})
test('outpost deliveries conserve timber, share food upkeep once, and simulate offline',()=>{
 const g=invest(region(),'forest','found')
 const flow=tradeReport(g).forest
 const n=advance(g,1)
 assert.ok(flow.waiting&&flow.sent<flow.output)
 assert.ok(Math.abs(n.stock.wood-g.stock.wood+n.camps.forest.stock.wood-flow.output)<1e-8)
 assert.ok(Math.abs(g.stock.food-n.stock.food-g.population*.15)<1e-8)
 assert.deepEqual(advance(g,20),advance(advance(g,6),14))
 assert.deepEqual(advance({...g,paused:true},60).camps,g.camps)
 g.stock.food=0
 assert.equal(advance(g,1).stock.wood,g.stock.wood)
})
test('technology reveals ore and manufacturing, and better roads clear local storage',()=>{
 const g=invest(region(),'forest','found')
 const hill=atlas(g).find(d=>d.id==='ridge')
 assert.ok(!specialties(g,hill).includes('ore'))
 g.tech.push('prospecting','pits','transport','administration')
 assert.ok(specialties(g,hill).includes('ore'))
 g.stock.iron=150
 const n=invest(g,'forest','road')
 assert.ok(tradeReport(n).forest.limit>tradeReport(g).forest.limit)
 const m=configureCamp(n,'forest',{product:'charcoal',automatic:true})
 assert.ok(advance(m,2).stock.charcoal>0)
 assert.ok(validSave(m))
 assert.equal(campRates({...m.camps.forest,people:1},atlas(m).find(d=>d.id==='forest')).porters,0)
})
test('relays consume only spare capacity at the receiving village',()=>{
 const g=region();g.tech.push('transport')
 let n=invest(invest(g,'bend','found'),'bank','found')
 n=configureCamp(n,'bend',{porters:4})
 n=configureCamp(n,'bank',{relay:true})
 const flow=tradeReport(n)
 assert.ok(flow.bank.via>0)
 assert.ok(flow.bank.via+flow.bend.sent<=flow.bend.limit+1e-8)
 n=configureCamp(n,'bend',{people:0})
 assert.equal(tradeReport(n).bank.via,0)
})

import * as artGame from '../lib/game.ts';
import { drawings, associations, chapterArt, drawing } from '../lib/line-art.ts';

test('Every settlement job and resource has distinct artwork', () => {
  const nodes = new Set([...artGame.jobs.map(j => j.id), ...Object.keys(artGame.resources),
    'population', 'goats', 'enclosures', 'shelters', 'heat', 'cooking']);
  for (const id of nodes) {
    assert.ok(drawings[id], id);
    assert.equal(drawing(id), drawings[id], id);
  }
  assert.equal(new Set([...nodes].map(id => drawing(id)[0])).size, nodes.size);
});

test('World regions, chapters, discoveries and projects all resolve to intended artwork', () => {
  const entries = [...artGame.technologies, ...artGame.compendium, ...artGame.works,
    ...artGame.atlas(artGame.initialState()).map(d=>({id:d.art}))];
  for (const id of [...entries.map(e => e.id), ...chapterArt]) {
    const key = id.replace(/2$/, '');
    assert.ok(drawings[associations[key] || key], id);
  }
});

test('procedural charts keep essential routes reachable and each chart readable',()=>{
 const worlds=new Set(),starts=new Set(),terrains=new Set()
 for(let seed=0;seed<150;seed++){
  const g=region();g.surveyed=[];g.worldSeed=seed
  const land=atlas(g)
  starts.add(surveyRoutes(g).map(r=>r.id).sort().join(','))
  worlds.add(land.map(d=>d.name).join(','))
  terrains.add(land.find(d=>d.id==='forest').terrain)
  assert.deepEqual(land,atlas(JSON.parse(JSON.stringify(g))))
  assert.equal(land.length,16)
  for(const d of land){
   assert.ok(d.x>=55&&d.x<=665&&d.y>=55&&d.y<=465)
   assert.ok(Math.hypot(d.x-360,d.y-262)>110)
   assert.ok(compendium.some(e=>e.id===d.find))
   assert.ok(d.goods.every(k=>resources[k]&&artGame.localYield(d,k)>0))
   for(const b of land)if(b.sea===d.sea&&b.id!==d.id)assert.ok(Math.hypot(d.x-b.x,d.y-b.y)>110)
  }
  for(const key of artGame.luxuries)assert.ok(land.some(d=>d.sea&&d.goods.includes(key)))
  g.tech=technologies.map(t=>t.id)
  for(let i=0;i<8;i++){
   const options=surveyRoutes(g)
   for(const d of options){g.surveyed.push(d.id);g.discoveries.push(d.find)}
  }
  assert.equal(g.surveyed.length,16)
  for(const key of ['river','claydeposit','wildgoats','fibreplants'])assert.ok(g.discoveries.includes(key))
  assert.ok(artGame.farmingReady(g))
 }
 assert.equal(worlds.size,150)
 assert.ok(starts.size>1&&terrains.size>1)
})
test('land scouts receive a one-time cargo without buffing home workers',()=>{
 const g=region();g.surveyed=[];g.stock.food=100;g.stock.wood=0;g.stock.stone=0
 const n=advance(sendScouts(g,'bend'),45)
 const receipt=n.returns.bend
 assert.ok(receipt.amount>0)
 assert.ok(atlas(n).find(d=>d.id==='bend').goods.includes(receipt.good))
 assert.equal(sendScouts(n,'bend'),n)
 assert.ok(validSave(n))
 for(const j of jobs)for(const k of Object.keys(j.output)){
  assert.deepEqual(artGame.modifiers(n,j.id,k),artGame.modifiers({...n,surveyed:[]},j.id,k))
 }
})
test('sailing and a surveyed coast are both necessary and an ocean crossing needs navigation',()=>{
 const g=region()
 g.tech.push('canoes','prospecting','engineering')
 g.surveyed.push('reeds','coast')
 assert.equal(sendScouts(g,'sea0'),g)
 assert.ok(!knownLand(g).some(d=>d.sea))
 assert.ok(!validSave({...g,trips:[{id:'sea0',left:5,team:2}]}))
 g.tech.push('sailing')
 const inland={...g,surveyed:['bend']}
 assert.equal(sendScouts(inland,'sea0'),inland)
 assert.equal(surveyRoutes(g).filter(d=>d.sea).length,3)
 const ship=sendScouts(g,'sea0',4)
 assert.ok(validSave(ship))
 const n=advance(JSON.parse(JSON.stringify(ship)),artGame.returnTime(ship.trips[0]))
 assert.ok(n.surveyed.includes('sea0'))
 assert.ok(artGame.luxuries.includes(n.returns.sea0.good))
 assert.ok(n.returns.sea0.amount>0)
 n.stock.food=500
 assert.equal(sendScouts(n,'sea3'),n)
 n.tech.push('navigation')
 assert.equal(sendScouts(n,'sea4'),n)
 assert.ok(sendScouts(n,'sea3').trips.length)
 assert.ok(validSave(n))
})
test('sea outposts export local goods and the market respects reserves and freight',()=>{
 for(const good of artGame.luxuries){
  const g=region();g.tech=technologies.map(t=>t.id);g.surveyed=atlas(g).map(d=>d.id)
  const site=atlas(g).find(d=>d.sea&&d.goods.includes(good))
  const n=configureCamp(invest(g,site.id,'found'),site.id,{product:good})
  assert.ok(validSave(n))
  assert.ok(advance(n,3).stock[good]>0)
  assert.equal(invest(n,site.id,'canal'),n)
  const m=stable();m.completed=['market'];m.stock[good]=2;m.stock.freight=1
  m.trade={from:good,to:'wood',reserve:1}
  const end=advance(m,8)
  assert.equal(end.stock[good],1)
  assert.equal(end.stock.wood,1/artGame.exportCost(good))
  assert.ok(validSave(end))
 }
})
test('legacy save with an outpost and travelling party retains its old site and specialty',()=>{
 const g=region();delete g.geography
 for(const k of artGame.luxuries){delete g.stock[k];delete g.produced[k]}
 const n=sendScouts(invest(g,'forest','found'),'reeds')
 assert.ok(validSave(n))
 const back=advance(JSON.parse(JSON.stringify(n)),140)
 assert.equal(back.camps.forest.product,'wood')
 assert.equal(atlas(back).find(d=>d.id==='forest').name,'Pine Hollow')
 assert.ok(back.surveyed.includes('reeds'))
 assert.ok(validSave(back))
})

test('discoveries open water travel without waiting for an era change',()=>{
 const g=stable()
 g.tech=['tracking','canoes','cordage','engineering','modern']
 g.produced.cord=50;g.produced.freight=149
 g.surveyed=['reeds','coast']
 assert.ok(!advance(g,1).tech.includes('sailing'))
 g.tech.push('writing')
 const n=advance(g,1)
 assert.ok(n.tech.includes('sailing'))
 assert.ok(!n.tech.includes('navigation'))
 assert.equal(surveyRoutes(n).filter(r=>r.sea).length,3)
 n.produced.freight=150
 assert.ok(advance(n,1).tech.includes('navigation'))
})

function buildingVillage(){
 const g=stable()
 g.tech=['agriculture','sheltermaking','animalkeeping','dwellings']
 g.population=16;g.workers={hunter:4,builder:12}
 g.shelters=3
 g.work='granary'
 Object.assign(g.stock,{wood:250,stone:80,cord:100,preparedhides:50,clay:50,fibres:100})
 g.construction={shelters:{weight:4},enclosures:{weight:2},project:{weight:2}}
 return g
}
test('one crew splits 6/3/3, pays for work exactly once and retains all partial builds',()=>{
 const g=buildingVillage()
 const initial=structuredClone(g)
 const rows=artGame.crewPreview(g)
 assert.deepEqual(rows.map(r=>r.done),[6,0,3,3])
 assert.deepEqual(g,initial)
 assert.equal(workStatus(g).eta,200)
 const n=advance(g,1)
 assert.equal(n.shelterProgress,.06)
 assert.equal(n.herd.enclosureProgress,.03)
 assert.equal(n.delivered.granary.wood,.6)
 assert.ok(Math.abs(n.stock.wood-247.6)<1e-8)
 const off=artGame.setBuildRule(n,'shelters',{weight:0})
 const resumed=advance(JSON.parse(JSON.stringify(off)),1)
 assert.equal(resumed.shelterProgress,n.shelterProgress)
 assert.ok(resumed.herd.enclosureProgress>n.herd.enclosureProgress)
 assert.deepEqual(advance(off,40),advance(advance(off,10),30))
 assert.ok(validSave(resumed))
})
test('timber shortage is shared proportionally and administration reallocates blocked labour',()=>{
 const g=buildingVillage()
 g.stock.wood=1.2
 const n=advance(g,1)
 assert.ok(Math.abs(n.shelterProgress-.03)<1e-9)
 assert.ok(Math.abs(n.herd.enclosureProgress-.015)<1e-9)
 assert.ok(Math.abs(n.delivered.granary.wood-.3)<1e-9)
 assert.ok(n.stock.wood<1e-8)
 g.stock.wood=50;g.stock.cord=0
 assert.deepEqual(artGame.crewPreview(g).map(r=>r.done),[6,0,0,3])
 g.tech.push('administration')
 assert.deepEqual(artGame.crewPreview(g).map(r=>r.done),[8,0,0,4])
 g.workers.hunter=0
 const stopped=advance(g,2)
 assert.equal(stopped.stock.wood,50)
 assert.equal(stopped.shelterProgress,undefined)
})
test('stewards allow total and spare capacity targets and protect partial upgrades',()=>{
 let g=buildingVillage()
 const rule={weight:4,mode:'total',target:4}
 assert.equal(artGame.setBuildRule(g,'shelters',rule),g)
 assert.ok(!validSave({...g,construction:{shelters:rule}}))
 g.tech.push('stewards','administration')
 g.shelterProgress=.98
 g=artGame.setBuildRule(g,'shelters',rule)
 assert.equal(artGame.setBuildRule(g,'shelters',{weight:3}),g)
 assert.equal(artGame.setBuildRule(g,'upgrades',{weight:2,mode:'spare',target:2}),g)
 const n=advance(g,1)
 assert.equal(n.shelters,4)
 assert.equal(n.shelterProgress,0)
 assert.ok(Math.abs(n.herd.enclosureProgress-.05)<1e-8)
 assert.ok(Math.abs(n.delivered.granary.wood-1)<1e-8)
 const spare=artGame.setBuildRule(g,'enclosures',{weight:4,mode:'spare',target:10})
 assert.equal(advance(spare,90).herd.enclosures,2)
 g.work='';g.construction={upgrades:{weight:4},shelters:{weight:0}}
 const started=advance(g,1)
 assert.equal(started.dwellingProgress,.12)
 const pause=artGame.setBuildRule(started,'upgrades',{weight:0})
 assert.equal(advance(pause,10).dwellingProgress,.12)
 const done=advance(started,30)
 assert.equal(done.upgradedShelters,2)
 assert.ok(done.dwellingProgress>.49)
 assert.ok(validSave(done))
})
test('older builder jobs merge even while paused, including staffing preferences and progress',()=>{
 const g=buildingVillage()
 delete g.construction
 g.paused=true;g.tech.push('stewards','census','administration')
 g.workers={builder:3,shelterbuilder:6,enclosurebuilder:3,hunter:4}
 g.orders={builder:{count:3},shelterbuilder:{count:6},enclosurebuilder:{count:3}}
 g.fallback='enclosurebuilder';g.preferred='shelterbuilder'
 g.shelterProgress=.35;g.dwellingProgress=.6
 g.herd={goats:2,establishment:1,enclosures:1,enclosureProgress:.2}
 g.delivered={granary:{wood:60,stone:40}}
 assert.ok(validSave(g))
 const n=advance(g,30)
 assert.deepEqual(n.workers,{hunter:4,builder:12})
 assert.equal(n.orders.builder.count,12)
 assert.equal(n.fallback,'builder');assert.equal(n.preferred,'builder')
 assert.deepEqual(n.herd,g.herd);assert.deepEqual(n.delivered,g.delivered)
 assert.equal(n.shelterProgress,.35);assert.equal(n.dwellingProgress,.6)
 assert.equal(idlePeople(n),0)
 assert.ok(validSave(n))
 assert.deepEqual(advance(n,90),n)
 for(const id of ['shelters','enclosures','publicworks','builder'])assert.ok(visibleConcepts(n).has(id))
 for(const id of ['shelterbuilder','enclosurebuilder'])assert.ok(!visibleConcepts(n).has(id))
})

test('relative changes show signed percentages with a neutral zero', () => {
  assert.equal(percentChange(1.5 - 1), '+50%');
  assert.equal(percentChange(.65 - 1), '−35%');
  assert.equal(percentChange(0), '0%');
  assert.equal(percentChange(1 / 3), '+33.33%');
  assert.equal(percentChange(35), '+3,500%');
});

import {methods,methodOptions,methodUnlocks,jobInputs} from '../lib/game.ts'
test('all production methods match their preview, unlock, save and restore standard inputs',()=>{
  for(const m of methods){
    const job=jobs.find(j=>j.id===m.role)
    let g=stable()
    g.workers={hunter:2,[m.role]:1}
    g.tech=technologies.map(t=>t.id).filter(id=>id!==m.requires&&id!=='turbines')
    assert.equal(chooseMethod(g,m.role,m.id),g)
    g.tech.push(m.requires)
    for(const k of Object.keys(m.input))g.stock[k]=10
    const preview=()=>methodOptions(g,job,productionDetails(g,m.role)[0])
    const option=preview().find(o=>o.id===m.id)
    assert.ok(methodUnlocks(m.requires).some(label=>label.includes(m.name)))
    g=chooseMethod(g,m.role,m.id)
    assert.equal(chooseMethod(g,m.role,m.id),g)
    assert.ok(validSave(JSON.parse(JSON.stringify(g))),m.id)
    assert.deepEqual(jobInputs(g,m.role),m.input)
    const actual=productionDetails(g,m.role)[0]
    assert.ok(Math.abs(option.output-actual.total)<1e-8,m.id)
    const next=advance(g,1)
    for(const c of option.costs)assert.ok(Math.abs(10-next.stock[c.key]-c.rate)<1e-8,m.id+' '+c.key)
    assert.deepEqual(jobInputs(chooseMethod(g,m.role,''),m.role),job.input)
  }
})
test('short supplies split gathering between upgraded and standard work without lost practice',()=>{
  const g=stable()
  g.tech=['cordage']
  g.workers={hunter:2,woodcutter:2}
  g.stock.cord=.035
  const n=advance(chooseMethod(g,'woodcutter','skids'),1)
  assert.equal(n.stock.cord,0)
  assert.ok(Math.abs(n.stock.wood-advance(g,1).stock.wood-.225)<1e-8)
  assert.equal(n.activity.woodcutter,2)
})
test('electric steelmaking stops without energy and resumes on the standard recipe',()=>{
  let g=stable()
  g.tech=['steam','electricity']
  g.workers={hunter:2,steelworker:1}
  Object.assign(g.stock,{coal:1,iron:1,freight:1})
  g=chooseMethod(g,'steelworker','furnace')
  assert.equal(advance(g,1).stock.steel,0)
  assert.ok(advance(chooseMethod(g,'steelworker',''),1).stock.steel>0)
})

import {farmPriority,releaseAnimal,fieldMix,headCount,stockList,herdActivity,localFinds,regionalPlans,haulage,identity,terrainProfile,surveySpeed} from '../lib/game.ts'
function farmGame(){
 const g=region()
 g.tech.push('animalkeeping','fibres','cordage','shearing','milking','plough','herdmanagement','saddles')
 g.discoveries=['wildgoats','wildsheep','wildboar','wildhorses','aurochs','wheat','flax','barley','maize']
 g.herd={goats:4,enclosures:2,establishment:1,enclosureProgress:.2}
 g.workers={hunter:2,animalkeeper:4}
 return g
}
test('legacy herd grows into five species without exceeding shared space online or offline',()=>{
 let g=farmGame()
 assert.equal(headCount(g),4)
 for(const a of stockList(g))g=farmPriority(g,'breeding',a.id,2)
 const n=advance(g,400)
 assert.ok(stockList(n).every(a=>a.count>=2))
 assert.ok(herdActivity(n).wool>0)
 assert.ok(n.stock.fibres>0)
 assert.ok(artGame.modifiers(n,'farmer','food').some(([k])=>k==='Cattle traction'))
 assert.ok(headCount(n)<=16.000001&&validSave(n))
 assert.deepEqual(n,advance(advance(JSON.parse(JSON.stringify(g)),113),287))
 assert.ok(!validSave({...n,herd:{...n.herd,other:{horses:50}}}))
 assert.equal(headCount(releaseAnimal(n,'sheep')),headCount(n)-1)
})
test('off stops births, higher breeding priority receives more births, and food shortage pauses care',()=>{
 let g=farmGame()
 g.herd.other={pigs:2,sheep:2}
 g=farmPriority(farmPriority(farmPriority(g,'breeding','goats',0),'breeding','pigs',4),'breeding','sheep',1)
 const n=advance(g,50)
 assert.equal(n.herd.goats,4)
 assert.ok(Math.abs(n.herd.other.pigs-2-4*(n.herd.other.sheep-2))<1e-8)
 n.stock.food=0;n.workers={animalkeeper:1}
 assert.equal(headCount(advance(n,10)),headCount(n))
})
test('fields split harvest, grant feed and plot benefits and preserve food estimates',()=>{
 let g=farmGame();g.workers={farmer:2,animalkeeper:1}
 const before=herdActivity(g)
 assert.equal(farmPriority(g,'fields','potatoes',4),g)
 assert.equal(farmPriority(g,'fields','maize',3),g)
 g=farmPriority(farmPriority(g,'fields','maize',2),'fields','flax',2)
 assert.equal(fieldMix(g).flax,.5)
 assert.ok(herdActivity(g).feed<before.feed)
 const n=advance(g,1)
 assert.ok(n.stock.fibres>0)
 assert.ok(Math.abs(n.stock.food-g.stock.food-artGame.foodBalance(g))<1e-7)
 assert.equal(environment(farmPriority(g,'fields','barley',4),'farmer').limit,environment(g,'farmer').limit+2)
 assert.ok(!validSave({...g,fields:{maize:-1}}))
})
test('every map has domesticable wildlife on land and two exclusive overseas crops',()=>{
 for(let i=0;i<24;i++){
  const g=region();g.worldSeed=i
  const land=atlas(g).filter(d=>!d.sea).flatMap(d=>[d.find,...localFinds(d)])
  const sea=atlas(g).filter(d=>d.sea).flatMap(localFinds)
  for(const key of ['wildgoats','wildsheep','wildboar','wildhorses','aurochs'])assert.ok(land.includes(key))
  for(const key of ['potatoes','maize'])assert.ok(!land.includes(key)&&sea.includes(key))
 }
})
test('outpost focus uses home supplies only for bonus production and resets on product changes',()=>{
 let g=invest(region(),'grass','found')
 const d=atlas(g).find(x=>x.id==='grass')
 assert.ok(terrainProfile(d).fertility>terrainProfile(atlas(g).find(x=>x.id==='ridge')).fertility)
 assert.equal(configureCamp(g,'grass',{plan:'mine'}),g)
 const plain=tradeReport(g).grass.output
 g=configureCamp(g,'grass',{plan:'farm'})
 assert.ok(tradeReport(g).grass.output>plain)
 assert.ok(advance(g,1).stock.wood<g.stock.wood)
 g.stock.wood=0
 assert.equal(tradeReport(g).grass.output,plain)
 g.tech.push('fibres')
 assert.equal(configureCamp(g,'grass',{product:'fibres'}).camps.grass.plan,'')
})
test('horses, roads, trucks and automation improve actual routes and survey times',()=>{
 let g=farmGame();g.surveyed=[];g.herd.other={horses:2}
 const d=atlas(g).find(x=>x.id==='bend')
 assert.equal(surveySpeed(g,d),1.5)
 const guided={...g,completed:['circle']}
 assert.equal(surveySpeed(guided,d),1.5)
 assert.deepEqual(artGame.surveyBonuses(guided,d).map(x=>x.name),['Mounted scouts'])
 const n=sendScouts(g,'bend')
 assert.equal(artGame.returnTime(n.trips[0],n),30)
 assert.ok(advance(n,30).surveyed.includes('bend'))
 const c={people:5,porters:1,tier:0,road:0,product:'food'}
 const pack=campRates(c,d,g).limit
 assert.ok(pack>campRates(c,d).limit)
 g.tech.push('transport','combustion')
 assert.equal(haulage(g,{...c,road:2},d).name,'Motor trucks')
 g.tech.push('ai')
 assert.ok(haulage(g,{...c,road:2},d).bonus>1)
})
test('civilisation identity follows accumulated activity and can shift',()=>{
 const g=region();g.activity={farmer:1000}
 assert.equal(identity(g).title,'Agrarian')
 g.activity.shipments=2000
 assert.equal(identity(g).title,'Mercantile')
 assert.ok(Math.abs(identity(g).scores.reduce((s,x)=>s+x.share,0)-1)<1e-9)
})
test('animal-specific discoveries need real care and surveys can establish livestock without goats',()=>{
 const g=farmGame();g.herd.goats=0;g.discoveries=['wildsheep']
 g.surveyed=[];g.population=5;g.workers={animalkeeper:1};g.stock.food=400
 g.tech=g.tech.filter(t=>!['shearing','milking','saddles'].includes(t))
 const n=advance(g,300)
 assert.ok(n.herd.other.sheep>=2&&n.tech.includes('shearing'))
 assert.ok(!n.tech.includes('saddles')&&!n.tech.includes('milking'))
 assert.equal(n.herd.goats,0)
})

import {policy,enqueue,reorder,chronicle,spendable} from '../lib/game.ts'
test('Administration queue preserves partial progress, respects pause and completes in order offline',()=>{
 let g=stable()
 g.tech=['agriculture','smelting','community']
 g.workers={hunter:1,builder:4}
 Object.assign(g.stock,{wood:400,stone:850,clay:140,copper:40})
 assert.equal(enqueue(g,'circle'),g)
 g.tech.push('administration')
 g=enqueue(enqueue(enqueue(g,'granary'),'circle'),'kiln')
 assert.equal(enqueue(g,'circle'),g)
 assert.equal(enqueue(g,'ark'),g)
 g=reorder(g,'kiln','up')
 assert.deepEqual(g.civic.queue,['kiln','circle'])
 const paused=chooseWork(advance(g,10),'')
 assert.ok(!advance(paused,30).completed)
 const resumed=chooseWork(paused,'granary')
 const n=advance(resumed,720)
 assert.deepEqual(n.completed,['granary','kiln','circle'])
 assert.deepEqual(n.civic.queue,[])
 assert.ok(validSave(n))
 assert.equal(chronicle(n).find(x=>x.label==='Stone circle').kind,'Monument')
 assert.deepEqual(advance(JSON.parse(JSON.stringify(advance(resumed,200))),520),n)
 assert.ok(!validSave({...n,civic:{queue:['circle']}}))
})
test('reserves protect production, builders and surveys while residents eat',()=>{
 let g=stable()
 g.tech=['tracking','agriculture','pits','stewards']
 assert.equal(policy(g,{reserves:{wood:1}}),g)
 g.completed=['treasury','granary']
 g.stock.wood=11;g.stock.food=50;g.stock.stone=300
 g=policy(g,{reserves:{wood:10,food:48}})
 assert.equal(spendable(g,'wood'),1)
 assert.equal(sendScouts(g,'bend'),g)
 assert.equal(populationGrowth(g).reason,"disabled")
 g.workers={hunter:1,burner:1,builder:3}
 const n=advance(chooseWork(g,'granary2'),30)
 assert.ok(Math.abs(n.stock.wood-10)<1e-8)
 assert.ok(n.delivered.granary2.wood>0&&n.stock.charcoal>0)
 g.workers={}
 assert.ok(advance(g,10).stock.food<48)
 assert.ok(!validSave({...g,civic:{reserves:{wood:-1}}}))
})
test('guilds respect shortages, Ministry checks stock, and research rewards practice only',()=>{
 let g=stable();g.tech=['census','pits','agriculture','factory']
 g.workers={hunter:2,farmer:1}
 g.completed=['ministry','guilds','library']
 g.orders={burner:{count:1}}
 g.stock.parts=10;g.stock.coal=10
 g=policy(g,{guilds:true,automated:['farmer'],research:'farmer'})
 const n=advance(g,5)
 assert.equal(n.methods.farmer,'tractors')
 assert.equal(n.workers.burner||0,0)
 assert.equal(n.activity.farmer,7.5)
 n.stock.wood=10;n.stock.parts=0
 const m=advance(n,5)
 assert.equal(m.workers.burner,1)
 assert.equal(methodFor(m,'farmer'),undefined)
 assert.ok(validSave(m))
})
test('scheduled survey waits for provisions, charges once and records the return',()=>{
 let g=stable();g.tech=['tracking'];g.completed=['office'];g.stock.food=0
 g=policy(g,{surveys:[{id:'bend',team:2}]})
 assert.equal(advance(g,10).civic.surveys.length,1)
 g.stock.food=150
 const n=advance(g,10)
 assert.equal(n.civic.surveys.length,0)
 assert.equal(n.trips.length,1)
 assert.equal(n.stock.food,130.5)
 assert.ok(validSave(n))
 const back=advance(n,60)
 assert.ok(chronicle(back).some(row=>row.kind==='Survey'))
 assert.ok(validSave(back))
})
test('trade office stops at its target and Treasury protects market exports',()=>{
 let g=stable()
 g.completed=['market','office','treasury'];g.trade={from:'wood',to:'stone',reserve:2}
 g.stock.wood=30;g.stock.freight=5
 g=policy(g,{reserves:{wood:12},importTarget:4})
 const n=advance(g,10)
 assert.equal(n.stock.stone,4)
 assert.equal(n.stock.wood,18)
 assert.equal(advance(policy(n,{importTarget:0}),10).stock.wood,12)
})
test('monuments affect plots, construction, logistics and orbital supply',()=>{
 const g=region();const d=atlas(g).find(x=>x.id==='bend')
 const old=environment(g,'farmer').limit
 const c={people:5,porters:0,road:0,tier:0,product:'food'}
 g.completed=['circle','pyramids','aqueduct','grandCanal','elevator','swarm']
 assert.equal(surveySpeed(g,d),1)
 assert.equal(environment(g,'farmer').limit-old,16)
 assert.equal(builderSpeed(g),1.5)
 assert.equal(campRates(c,d,g).limit,4.45)
 assert.equal(jobInputs(g,'pilot').fuel,undefined)
 assert.equal(advance(g,1).stock.energy,60)
 assert.equal(colonyRates(newColony(),true).power,1)
})

test('natural growth scales with population and discoveries, migration fades with size',()=>{
 const g=initialState()
 g.workers={hunter:5}
 const base=populationGrowth(g)
 assert.equal(base.natural,.16)
 const big={...g,population:100,tech:['spearmaking'],workers:{hunter:100},completed:['square']}
 assert.equal(populationGrowth(big).natural,20*base.natural)
 assert.ok(populationGrowth(big).waves<base.waves)
 const settled={...g,shelters:1,tech:['fire','agriculture','pottery','medicine','preservation']}
 assert.ok(Math.abs(populationGrowth(settled).natural-2.05*base.natural)<1e-9)
 assert.equal(artGame.housing(settled),14)
 assert.ok(populationGrowth(settled).waves>base.waves)
})
test('simultaneous arrivals respect the final bed and both clocks resume from saves',()=>{
 const g=initialState()
 g.workers={hunter:9};g.population=9;g.stock.food=100;g.randomSeed=123456789
 g.naturalProgress=.999;g.migrationProgress=.999
 const next=advance(g,1)
 assert.equal(next.population,10)
 assert.equal(next.activity.naturalGrowth,1)
 assert.equal(next.activity.migrants,0)
 assert.ok(next.naturalProgress<.01&&next.migrationProgress<.1)
 const old=initialState()
 old.workers={hunter:2,gatherer:3};old.randomSeed=123
 const part=advance(old,12)
 assert.ok(part.naturalProgress>0&&part.migrationProgress>0)
 assert.deepEqual(advance(old,90),advance(JSON.parse(JSON.stringify(part)),78))
})
test('established farming villages cross 50 with housing and sustainable food, even after reloading',()=>{
 let g=stable()
 g.population=50;g.shelters=14;g.stock.food=150;g.settings.autoGrowth=true
 g.tech=['agriculture','community','sheltermaking']
 assert.equal(artGame.housing(g),57)
 assert.equal(advance(g,1).population,50)
 g.workers={farmer:30}
 assert.ok(advance(g,60).population>50)
 const n=advance(g,300)
 assert.equal(n.population,57)
 assert.deepEqual(n,advance(JSON.parse(JSON.stringify(advance(g,120))),180))
 assert.ok(validSave(n))
})
test('village traditions apply to existing shelters and spare bed targets',()=>{
 const g=stable();g.tech=['agriculture','stewards','sheltermaking','community','dwellings']
 g.population=20;g.shelters=1;g.upgradedShelters=1
 assert.equal(artGame.housing(g),20)
 const next=artGame.setBuildRule(g,'shelters',{weight:2,mode:'spare',target:6})
 assert.equal(artGame.buildRows(next).find(r=>r.id==='shelters').limit,200)
})

test('four food workers can support one specialist at the start, three cannot',()=>{
 const g=initialState()
 assert.equal(artGame.ration(g),.8)
 g.workers={hunter:3,woodcutter:1}
 assert.ok(artGame.foodBalance(g)<0)
 assert.equal(advance(g,1).stock.wood,0)
 g.workers={hunter:2,gatherer:2,woodcutter:1}
 const team=artGame.foodWorkforce(g)
 assert.equal(team.share,80)
 assert.ok(Math.abs(team.net-.4)<1e-8)
 const after=advance(g,1)
 assert.ok(Math.abs(after.stock.food-team.net)<1e-8)
 assert.ok(after.stock.wood>0)
 delete g.settings.subsistence
 assert.equal(artGame.ration(g),.15)
 assert.equal(artGame.ration(artGame.restartGame(g)),.8)
})
test('longer trips affect wild food only and growth checks the next population',()=>{
 const g=initialState()
 g.population=50;g.tech=['agriculture'];g.workers={hunter:2,farmer:1}
 assert.ok(Math.abs(artGame.foodBalance(g)-(2*1.2*.65+.8-40))<1e-8)
 assert.equal(environment(g,'farmer').limit,20)
 g.population=30;g.workers={gatherer:30}
 assert.ok(artGame.foodBalance(g)>1)
 assert.ok(artGame.growthShortfall(g)<1e-8)
 g.workers={gatherer:29}
 assert.ok(artGame.growthShortfall(g)>0)
})
test('subsistence farms can cross fifty residents and offline growth matches live play',()=>{
 const g=initialState()
 g.population=50;g.shelters=14;g.stock.food=150
 g.tech=['agriculture','community','sheltermaking','selection','sickles','plough','surplus','irrigation']
 g.workers={farmer:34}
 const after=advance(g,60)
 assert.ok(after.population>50)
 assert.ok(validSave(after))
 assert.deepEqual(after,advance(JSON.parse(JSON.stringify(advance(g,30))),30))
})

test('stone circle starts a seasonal record only after early astronomy, including in older saves',()=>{
 const g=stable()
 g.tech=['agriculture','community'];g.workers={farmer:3}
 g.activity={farmer:5000}
 const before=advance(g,5)
 assert.ok(!before.tech.includes('astronomy'))
 before.completed=['circle']
 const sky=advance(before,1)
 assert.ok(sky.tech.includes('astronomy'))
 assert.ok(!sky.tech.includes('calendar'))
 const half=advance(sky,60)
 assert.equal(half.activity.seasonWatch,60)
 assert.equal(advance({...half,workers:{}},60).activity.seasonWatch,60)
 assert.equal(advance({...half,paused:true},60).activity.seasonWatch,60)
 const last=advance(JSON.parse(JSON.stringify(half)),59)
 assert.ok(!last.tech.includes('calendar'))
 const harvest=advance(last,1)
 assert.ok(harvest.tech.includes('calendar'))
 assert.deepEqual(advance(sky,120),harvest)
 assert.ok(validSave(harvest))
 assert.ok(Math.abs(artGame.foodBalance(harvest,false)-artGame.foodBalance(last,false)-3*.8*.2)<1e-8)
 const net=n=>artGame.foodBalance({...n,settings:{...n.settings,subsistence:true}},false)
 assert.ok(Math.abs(net(harvest)-net(last)-3*.8*.2*.45)<1e-8)
 assert.deepEqual(artGame.surveyBonuses(harvest,{sea:false}),[])
 assert.equal(surveySpeed(harvest,{sea:true}),1)
 const nautical={...harvest,tech:[...harvest.tech,'navigation']}
 assert.equal(surveySpeed(nautical,{sea:true}),1.25)
 assert.equal(surveySpeed(nautical,{sea:false}),1)
})
