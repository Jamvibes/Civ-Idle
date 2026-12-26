export type Expedition = {id:string;left:number;team?:number};
export type Game = {
  naturalProgress?:number;
  migrationProgress?:number;
  civic?:Civic;
  history?:Record<string,number>;
  worldSeed?:number;
  geography?:2;
  returns?:Record<string,{good:string;amount:number}>;
  camps?:Record<string,Camp>;
  surveyed?:string[];
  trip?:Expedition; // Legacy single expedition
  trips?:Expedition[];
  priority?:string;
  construction?:Partial<Record<BuildTask,BuildRule>>;
  milestones?:Record<string,number>;
  methods?:Record<string,string>;
  mars?:Colony;
  stars?:Colony;
  orders?:Record<string,Order>;
  resting?:Record<string,boolean>;
  fallback?:string;
  loan?:number;
  planning?:boolean;
  trade?:{from:string;to:string;reserve:number};
  completed?:string[];
  work?:string;
  delivered?:Record<string,Record<string,number>>;
  preferred?:string;
  abundance?: Record<string,number>;
  legacyStorage?: number;
  upgradedShelters?: number;
  dwellingProgress?: number;
  activity?: Record<string, number>;
  fields?:Record<string,number>;
  breeding?:Record<string,number>;
  herd?: {
    other?:Record<string,number>;
    target?:string;
    goats: number;
    establishment: number;
    enclosures: number;
    enclosureProgress: number;
  };
  shelters?: number;
  shelterProgress?: number;
  nodePositions?: Record<string, { x: number; y: number }>;
  version: number;
  discoveries?: string[];
  randomSeed?: number;
  exploration?: { gatherer: number; hunter: number };
  settings?: {
    showHuntingGuide: boolean;
    subsistence?: boolean;
    autoGrowth?: boolean;
    showSettlementNeeds?: boolean;
  };
  produced?: Record<string, number>;
  stock: Record<string, number>;
  workers: Record<string, number>;
  population: number;
  tech: string[];
  buildings: { home: number; warehouse: number };
  time: number;
  savedAt: number;
  paused: boolean;
};

export const resources: Record<
  string,
  { name: string; symbol: string; color: string; era: number }
> = {

  gold:{name:'Gold',symbol:'Au',color:'#edc773',era:3},
  silver:{name:'Silver',symbol:'Ag',color:'#c9d9f1',era:3},
  spices:{name:'Spices',symbol:'✧',color:'#f0a073',era:3},
  "fibres": {
    "name": "Plant fibres",
    "symbol": "≀",
    "color": "#a8bd83",
    "era": 0
  },
  "cord": {
    "name": "Cordage",
    "symbol": "∞",
    "color": "#c7b388",
    "era": 0
  },
  "food": {
    "name": "Food",
    "symbol": "◒",
    "color": "#b4cd80",
    "era": 0
  },
  "wood": {
    "name": "Wood",
    "symbol": "≋",
    "color": "#c19b70",
    "era": 0
  },
  "stone": {
    "name": "Stone",
    "symbol": "◆",
    "color": "#a7b7c8",
    "era": 0
  },
  "hides": {
    "name": "Raw hides",
    "symbol": "◇",
    "color": "#d0ac8a",
    "era": 0
  },
  "preparedhides": {
    "name": "Prepared hides",
    "symbol": "▱",
    "color": "#d9be93",
    "era": 0
  },
  "clay": {
    "name": "Clay",
    "symbol": "◓",
    "color": "#d6a18b",
    "era": 0
  },
  "pottery": {
    "name": "Pottery",
    "symbol": "◡",
    "color": "#dbb587",
    "era": 0
  },
  "clothing": {
    "name": "Clothing",
    "symbol": "⋈",
    "color": "#aebdd6",
    "era": 0
  }
};
type Job = {
  id: string;
  name: string;
  description: string;
  group: string;
  tech?: string;
  input: Record<string, number>;
  output: Record<string, number>;
};
export const jobs: Job[] = [
  {id:'builder',name:'Builders',group:'craft',tech:'construction',input:{},output:{},
   description:'Share one crew across construction tasks. Work needs a food surplus. Switching priorities preserves progress.'},
  {
    "id": "hideworker",
    "name": "Hide worker",
    "description": "Scrape, clean and work raw hides into useful coverings. Process 0.4 raw hides into 0.4 prepared hides per second before bonuses. Prepared hides supply shelters and clothing.",
    "group": "craft",
    "tech": "hidepreparation",
    "input": {
      "hides": 0.4
    },
    "output": {
      "preparedhides": 0.4
    }
  },
  {
    "id": "animalkeeper",
    "name": "Animal keeper",
    "description": "Establish each species with 100 keeper-seconds at 0.2 food per keeper per second. Each keeper tends up to 4 animals. Choose breeding priorities in Livestock. Shortages pause growth and production without killing animals.",
    "group": "craft",
    "tech": "animalkeeping",
    "input": {},
    "output": {}
  },
  {
    "id": "fibrecollector",
    "name": "Fibre collector",
    "description": "Collect useful plant fibres continuously.",
    "group": "gather",
    "tech": "fibres",
    "input": {},
    "output": {
      "fibres": 0.8
    }
  },
  {
    "id": "cordmaker",
    "name": "Cord maker",
    "description": "Twist fibres into cord for bindings, baskets and nets.",
    "group": "craft",
    "tech": "cordage",
    "input": {
      "fibres": 0.6
    },
    "output": {
      "cord": 0.3
    }
  },
  {
    "id": "fisher",
    "name": "Fisher",
    "description": "Fish in fresh water. Resting busy fishing grounds lets stocks rebuild.",
    "group": "food",
    "tech": "fishing",
    "input": {},
    "output": {
      "food": 1.5
    }
  },
  {
    "id": "hearthkeeper",
    "name": "Hearth keeper",
    "description": "Burn 0.5 wood/s to supply 4 heat/s for automatic cooking. Heat is used immediately, never stored.",
    "group": "craft",
    "tech": "fire",
    "input": {
      "wood": 0.5
    },
    "output": {}
  },
  {
    "id": "gatherer",
    "name": "Gatherer",
    "description": "Forage for berries, roots and a first foothold.",
    "group": "food",
    "input": {},
    "output": {
      "food": 1
    }
  },
  {
    "id": "hunter",
    "name": "Hunter",
    "description": "Track wild game beyond the camp.",
    "group": "food",
    "input": {},
    "output": {
      "food": 1.2,
      "hides": 0.2
    }
  },
  {
    "id": "woodcutter",
    "name": "Wood gathering",
    "description": "Cut timber for shelters and hearths. Forests recover slowly.",
    "group": "gather",
    "input": {},
    "output": {
      "wood": 0.5
    }
  },
  {
    "id": "knapper",
    "name": "Stone collector",
    "description": "Gather loose stones from the ground, riverbanks and exposed outcrops. Each collector brings back 0.8 stone/s before bonuses, without mining or excavation.",
    "group": "gather",
    "input": {},
    "output": {
      "stone": 0.8
    }
  },
  {
    "id": "farmer",
    "name": "Farmer",
    "description": "Cultivated plots produce a steady harvest. Each extra farmer beyond the plot limit works at 35% efficiency.",
    "group": "food",
    "tech": "agriculture",
    "input": {},
    "output": {
      "food": 0.8
    }
  },
  {
    "id": "claydigger",
    "name": "Clay digger",
    "description": "Gather river clay for vessels and a settled life.",
    "group": "gather",
    "tech": "clayworking",
    "input": {},
    "output": {
      "clay": 0.8
    }
  },
  {
    "id": "potter",
    "name": "Potter",
    "description": "Shape and fire clay using shared hearth heat. Each potter needs 0.5 clay and 2 heat/s before bonuses; shortages slow production automatically.",
    "group": "craft",
    "tech": "pottery",
    "input": {
      "clay": 0.5
    },
    "output": {
      "pottery": 0.35
    }
  },
  {
    "id": "tanner",
    "name": "Leather worker",
    "description": "Turn prepared hides into warm, durable clothing.",
    "group": "craft",
    "tech": "clothing",
    "input": {
      "preparedhides": 0.3
    },
    "output": {
      "clothing": 0.3
    }
  }
];
const retiredJobs = new Set([
  "woodworker",
  "toolmaker",
  "pointmaker",
  "gearmaker",
  "basketmaker",
  "netmaker",
  "thinker",
  "elder"
]);
export const compendium = [
  {id:'wildsheep',name:'Wild sheep',category:'Animals',group:'Wildlife',job:'survey',description:'Upland flocks can be domesticated for wool and food.'},
  {id:'aurochs',name:'Aurochs',category:'Animals',group:'Wildlife',job:'survey',description:'Domesticate grassland cattle for milk and traction.'},
  {id:'wildhorses',name:'Wild horses',category:'Animals',group:'Wildlife',job:'survey',description:'Tended horses carry packs and accelerate land expeditions once saddles are known.'},
  {id:'maize',name:'Maize',category:'Plants',group:'Crops',job:'survey',description:'Overseas seed stock reduces livestock feed costs when cultivated.'},
  {id:'potatoes',name:'Potatoes',category:'Plants',group:'Crops',job:'survey',description:'Highland tubers support productive farming on small plots.'},
  {
    "id": "wildgoats",
    "name": "Wild goats",
    "category": "Animals",
    "group": "Wildlife",
    "job": "hunter",
    "description": "Browsing animals encountered on hunting routes. A settled farming community may learn to keep a small herd."
  },
  {
    "id": "wildboar",
    "name": "Wild boar",
    "category": "Animals",
    "group": "Wildlife",
    "job": "hunter",
    "description": "Wild boar provide +10% food from hunting."
  },
  {
    "id": "deer",
    "name": "Deer",
    "category": "Animals",
    "group": "Wildlife",
    "job": "hunter",
    "description": "Deer provide +20% hides from hunting."
  },
  {
    "id": "claydeposit",
    "name": "Clay deposit",
    "category": "Materials",
    "group": "Earth",
    "job": "hunter",
    "description": "Fine, mouldable sediment found along a discovered river. Clay deposits can supply vessels once people learn to fire them."
  },
  {
    "id": "fibreplants",
    "name": "Fibrous plants",
    "category": "Plants",
    "group": "Useful fibres",
    "job": "gatherer",
    "description": "Strong strands from stems and leaves can be collected and twisted into bindings."
  },
  {
    "id": "fallen-branches",
    "name": "Fallen branches",
    "category": "Plants",
    "group": "Wood",
    "job": "gatherer",
    "description": "Deadwood found while foraging. Repeated collection reveals a reliable supply of wood for tools and fuel."
  },
  {
    "id": "rice",
    "name": "Wild rice",
    "category": "Plants",
    "group": "Wild grains",
    "job": "gatherer",
    "description": "Wetland rice provides +5% gathered food and two extra plots after irrigation."
  },
  {
    "id": "wheat",
    "name": "Wild wheat",
    "category": "Plants",
    "group": "Wild grains",
    "job": "gatherer",
    "description": "Wheat provides +5% gathered food and +10% farm harvests."
  },
  {
    "id": "barley",
    "name": "Wild barley",
    "category": "Plants",
    "group": "Wild grains",
    "job": "gatherer",
    "description": "Barley provides +5% gathered food and opens two dryland plots."
  },
  {
    "id": "berries",
    "name": "Berry bushes",
    "category": "Plants",
    "group": "Other plants",
    "job": "gatherer",
    "description": "Berry bushes provide +15% gathered food."
  },
  {
    "id": "roots",
    "name": "Edible roots",
    "category": "Plants",
    "group": "Other plants",
    "job": "gatherer",
    "description": "Edible roots support two more sustainable gatherers."
  },
  {
    "id": "spring",
    "name": "Freshwater spring",
    "category": "Water sources",
    "group": "Fresh water",
    "job": "hunter",
    "description": "Fresh water supports two additional residents and allows fishing and farming."
  },
  {
    "id": "river",
    "name": "Freshwater river",
    "category": "Water sources",
    "group": "Fresh water",
    "job": "hunter",
    "description": "Follow the river to find clay. Water supports fishing, farming and irrigation."
  },
  {
    "id": "rabbits",
    "name": "Rabbits",
    "description": "Rapid breeding supports one extra hunter.",
    "category": "Animals",
    "group": "Wildlife",
    "job": "hunter"
  },
  {
    "id": "wolves",
    "name": "Wolves",
    "description": "Skilled hunters with spare food can befriend wolves.",
    "category": "Animals",
    "group": "Wildlife",
    "job": "hunter"
  },
  {
    "id": "mammoths",
    "name": "Mammoths",
    "description": "Large hunting parties can learn to drive mammoths.",
    "category": "Animals",
    "group": "Wildlife",
    "job": "hunter"
  },
  {
    "id": "herbs",
    "name": "Medicinal herbs",
    "description": "Experienced gatherers can use these plants to help hide workers.",
    "category": "Plants",
    "group": "Useful fibres",
    "job": "gatherer"
  },
  {
    "id": "flax",
    "name": "Flax",
    "description": "Fine fibres can improve clothing production.",
    "category": "Plants",
    "group": "Useful fibres",
    "job": "gatherer"
  },
  {
    "id": "lake",
    "name": "Lake",
    "description": "The lake supports two extra fishers and supplies fresh water.",
    "category": "Water sources",
    "group": "Fresh water",
    "job": "hunter"
  },
  {
    "id": "stream",
    "name": "Stream",
    "description": "A shallow stream opens fishing and supplies fresh water for crops.",
    "category": "Water sources",
    "group": "Fresh water",
    "job": "hunter"
  }
];
// The terrain seed is separate from the changing random stream used by hunting.
export type District = {
  id:string; name:string; terrain:string; parent:string; x:number; y:number;
  distance:number; richness:number; water:boolean; goods:string[];
  grade:Record<string,number>; art:string; sea:boolean; requires?:string;
  wildlife?:string; clue:string; find:string; food:number; seconds:number;
};
export type Camp = {
  plan?:string;
  people:number; porters:number; tier:number; road:number; product:string;
  stock:Record<string,number>; automatic:boolean; relay:boolean;
};
type Site = [string,string,string[],boolean];
const terrain:Record<string,Site>={
  bend:['River Bend','Floodplain',['food','clay'],true],
  grass:['Amber Fields','Prairie',['food','fibres'],false],
  bank:['Red Bluffs','Riverbank',['clay','stone'],true],
  reeds:['Reed Marsh','Wetlands',['fibres','food'],true],
  ridge:['Goat Ridge','Foothills',['stone','hides','ore'],false],
  forest:['Pine Hollow','Forest',['wood','hides'],false],
  peaks:['High Pass','Mountains',['stone','ore','coal'],false],
  coast:['Salt Bay','Coast',['food','clay'],true],
  grove:['Cedar Vale','Woodland',['wood','fibres'],false],
  lake:['Mirror Lake','Lake',['food','stone'],true],
};
const deposits:Record<string,string>={clay:'clayworking',fibres:'fibres',ore:'prospecting',coal:'coalfields',gold:'prospecting',silver:'prospecting'};
const yields:Record<string,number>={food:1.65,wood:.85,stone:1,ore:.56,coal:.65,clay:1,fibres:1,hides:.4,gold:.055,silver:.09,spices:.14};
const crafts:Record<string,{raw:string;tech:string;ratio:number}>={
  charcoal:{raw:'wood',tech:'pits',ratio:.5},
  preparedhides:{raw:'hides',tech:'hidepreparation',ratio:.65},
  cord:{raw:'fibres',tech:'cordage',ratio:.45},
};
// Stable route IDs keep old camps and returning parties attached to their sites.
const landscapes:Record<string,{types:string[];extra:string[];finds:string[]}>={
  bend:{types:['Floodplain','River delta','Willow bank'],extra:['wood','stone','fibres'],finds:['river']},
  grass:{types:['Prairie','Savanna','Meadow'],extra:['wood','hides','stone'],finds:['wheat','barley','rice']},
  reeds:{types:['Fen','Wetlands','Bog'],extra:['wood','clay','hides'],finds:['fibreplants']},
  bank:{types:['Clay bluffs','Riverbank','Gorge'],extra:['ore','wood','food'],finds:['claydeposit']},
  ridge:{types:['Foothills','Escarpment','Uplands'],extra:['silver','coal','wood'],finds:['wildgoats']},
  forest:{types:['Pine forest','Rainforest','Birch forest'],extra:['food','fibres','stone'],finds:['deer','wildboar','rabbits']},
  grove:{types:['Cedar wood','Orchard','Woodland'],extra:['food','hides','clay'],finds:['herbs','roots','berries']},
  peaks:{types:['Mountains','Volcanic pass','High plateau'],extra:['gold','silver','hides'],finds:['spring','wildgoats']},
  coast:{types:['Estuary','Lagoon','Natural harbour'],extra:['wood','fibres','stone'],finds:['rice','stream','herbs']},
  lake:{types:['Glacial lake','Lake','Inland sea'],extra:['clay','fibres','wood'],finds:['lake']},
};
const islands=[
  {art:'peaks',type:'Auriferous hills',rare:'gold',goods:['stone','ore','coal'],find:'spring'},
  {art:'ridge',type:'Silver cliffs',rare:'silver',goods:['stone','ore','hides'],find:'wildgoats'},
  {art:'grove',type:'Spice forest',rare:'spices',goods:['wood','food','fibres'],find:'herbs'},
  {art:'bend',type:'Alluvial delta',rare:'gold',goods:['food','clay','wood'],find:'rice'},
  {art:'coast',type:'Mineral coast',rare:'silver',goods:['food','stone','clay'],find:'stream'},
  {art:'forest',type:'Tropical uplands',rare:'spices',goods:['food','hides','wood'],find:'berries'},
];
let terrainCache:{seed:number;modern:boolean;land:District[]}|undefined;
export function atlas(g:Game):District[]{
  let seed=g.worldSeed??((g.randomSeed??g.savedAt)>>>0);
  const original=seed,modern=g.geography===2;
  if(terrainCache?.seed===seed&&terrainCache.modern===modern)return terrainCache.land;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const pick=<T>(values:T[])=>values[Math.floor(rand()*values.length)];
  function shuffle<T>(values:T[]){
    const a=values.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rand()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const flip=rand()<.5?-1:1;
  const north=rand()<.5?'forest':'grove';
  const south=north==='forest'?'grove':'forest';
  const places:[string,string,number,number][]=[
    ['bend','home',-142,-36],['grass','home',140,-43],['reeds','home',-75,119],
    ['bank','bend',-259,-116],['ridge','grass',247,-130],
    [north,rand()<.5?'grass':'bend',0,-175],
    [south,'grass',241,35],['peaks','ridge',133,-201],
    ['coast','reeds',-236,143],['lake',rand()<.5?'reeds':south,111,157],
  ];
  // Draw all original coordinates first so legacy worlds retain their exact layout.
  const land:District[]=places.map(([id,parent,x,y])=>{
    const [name,kind,goods,water]=terrain[id];
    const r=routes.find(r=>r.id===id)!;
    return {id,parent,name,terrain:kind,goods,water,x:360+x*flip+Math.round(rand()*14-7),
      y:262+y+Math.round(rand()*14-7),distance:(parent==='home'?1:2)+Math.floor(rand()*2),
      richness:90+Math.floor(rand()*7)*10,art:id,sea:false,grade:{},clue:r.name,
      find:r.find,food:r.food,seconds:r.seconds};
  });
  const names=shuffle(['Amber','Blue','Cinder','Dawn','Mist','Red','Wind','Grey','Moon','Star','Dusk','Rain','Cloud','Ash','Sun','Pearl','Flint','Jade','Iron','Rose']);
  const grade=(goods:string[])=>Object.fromEntries(goods.map(k=>[k,65+Math.floor(rand()*25)*5]));
  if(modern){
    const site=(id:string)=>land.find(d=>d.id===id)!;
    // The third trail can open into marsh or forest. Keep an overland path
    // to the marsh even on starts without tracking.
    if(rand()<.5){
      site('forest').parent='home';
      site('reeds').parent='bend';
      land.unshift(...land.splice(land.indexOf(site('forest')),1));
    }
    const near=shuffle(land.filter(d=>d.parent==='home'));
    const far=shuffle(land.filter(d=>d.parent!=='home'));
    const vertical=rand()<.5?-1:1;
    const points=[[-125,-42],[125,-42],[0,125],[0,-190],[223,-170],[286,10],[159,183],[-159,183],[-286,10],[-223,-170]];
    [...near,...far].forEach((d,i)=>{
      d.x=360+points[i][0]*flip+Math.round(rand()*12-6);
      d.y=260+points[i][1]*vertical+Math.round(rand()*12-6);
      const profile=landscapes[d.id];
      d.name=names.pop()+' '+terrain[d.id][0].split(' ').pop();
      d.terrain=pick(profile.types);
      d.find=pick(profile.finds);
      d.goods=[...d.goods,pick(profile.extra)];
      if(['forest','grove','lake','coast'].includes(d.id)&&rand()<.5)d.goods.splice(1,1);
      if(d.id==='forest')d.clue='Enter the dark forest';
      if(d.id==='grove')d.clue='Search the wooded valley';
      d.grade=grade(d.goods);
      d.richness=d.grade[d.goods[0]];
      d.requires=({ridge:'agriculture',lake:'canoes',peaks:'prospecting',coast:'community',forest:'tracking',grove:'stoneaxes'} as Record<string,string>)[d.id];
    });
  }
  if(!modern)for(const d of land){
    // Preserve legacy camps, including every old input and its original yield.
    const extra=pick(landscapes[d.id].extra);
    d.goods=[...d.goods,extra];
    d.grade=grade([extra]);
  }
  // A second chart is centred on the surveyed harbour. Every seed has at least
  // one source of each export, but the routes and deposits differ.
  const remote=shuffle(islands), bearing=rand()*Math.PI*2;
  remote.forEach((site,i)=>{
    const deep=i>=3, a=bearing+(i%3)*Math.PI*2/3+(deep ? .78 : 0);
    const goods=[site.goods[0],pick(site.goods.slice(1)),site.rare];
    const distance=(deep?6:3)+Math.floor(rand()*3);
    const grades=grade(goods);
    land.push({id:'sea'+i,parent:deep?'sea'+(i-3):'coast',name:names.pop()+' '+pick(['Isle','Bay','Cape','Haven']),
      art:site.art,terrain:site.type,water:true,sea:true,requires:deep?'navigation':'sailing',
      x:360+Math.round(Math.cos(a)*(deep?286:140)),y:260+Math.round(Math.sin(a)*(deep?198:115)),
      distance,goods,grade:grades,richness:grades[goods[0]],find:site.find,
      clue:['Follow the seabirds','Trace a warm current','Sail toward distant peaks','Cross the open ocean','Follow the trade winds','Chart the southern swell'][i],
      food:distance*20,seconds:distance*50});
  });
  // Vary local wildlife without rerolling established terrain or deposits.
  if(modern&&original%2){
    for(const d of land)if(!d.sea&&['grass','peaks'].includes(d.art))
      d.wildlife=d.art==='grass'?'wildhorses':'aurochs';
  }
  terrainCache={seed:original,modern,land};
  return land;
}
export function routeNeed(g:Game,d:District){
  if(d.sea&&!seaAccess(g))return 'Survey a coast and discover Sailing first.';
  if(d.parent!=='home'&&!g.surveyed?.includes(d.parent)&&
    (d.sea||g.geography===2||!['bank','ridge'].includes(d.id)))return 'Survey the preceding region first.';
  if(d.id==='bank'&&!g.discoveries?.includes('river'))return 'Find a river first.';
  const need=d.requires||(d.id==='ridge'?'agriculture':'');
  if(need&&!g.tech.includes(need))return 'Discover '+technologies.find(t=>t.id===need)!.name+' first.';
  return '';
}
export function surveySummary(g:Game,id:string){
  const d=atlas(g).find(p=>p.id===id)!;
  const load=g.returns?.[id];
  const cargo=load?.amount?Number(load.amount.toFixed(2))+' '+resources[load.good].name:load?'Storage full':'';
  return [d.name,...[d.find,...localFinds(d)].map(id=>compendium.find(e=>e.id===id)?.name),cargo].filter(Boolean).join(' · ');
}
export function localYield(d:District,good:string){
  return d.grade[crafts[good]?.raw||good]??d.richness;
}
export function seaAccess(g:Game){
  return !!g.surveyed?.includes('coast')&&g.tech.includes('sailing');
}
export function worldOpen(g:Game){
  return !!g.surveyed?.length||expeditions(g).length>0||g.tech.includes('tracking')||(g.activity?.gatherer||0)>=100;
}
export function knownLand(g:Game){
  if(!worldOpen(g))return [];
  return atlas(g).filter(d=>g.surveyed?.includes(d.id)||expeditions(g).some(t=>t.id===d.id)||
    (d.sea?seaAccess(g)&&!!g.surveyed?.includes(d.parent):
      d.parent==='home'||g.surveyed?.includes(d.parent)||(!g.geography&&!routeNeed(g,d))));
}
// Additional finds derive from the site's terrain without changing the seeded chart.
export function localFinds(d:District){
  const extra:Record<string,string[]>={
    grass:['aurochs'],ridge:['wildsheep'],forest:['wildboar'],peaks:['wildhorses'],
    reeds:['flax'],bend:['rice'],grove:['barley'],lake:['wheat']
  };
  if(d.sea)return d.terrain==='Tropical uplands'?['maize']:d.terrain==='Auriferous hills'?['potatoes']:[];
  if(d.wildlife)return [d.wildlife];
  return (extra[d.art]||[]).filter(id=>id!==d.find);
}
export function terrainProfile(d:District){
  const farm=['grass','bend','reeds','grove'].includes(d.art);
  const hills=['peaks','ridge','bank'].includes(d.art);
  const plains=['grass','ridge','peaks'].includes(d.art);
  const vary=Math.round((d.richness-100)/4);
  return {fertility:(farm?145:hills?65:100)+vary,grazing:(plains?150:farm?110:70)+vary,
    minerals:(hills?155:d.goods.includes('ore')?120:75)+vary};
}
export function regionalPlans(g:Game,d:District,good:string){
  const p=terrainProfile(d);
  const options=[{id:'',name:'General',bonus:0,supply:'',cost:0}];
  const add=(id:string,name:string,grade:number,supply:string,cost:number)=>{
    options.push({id,name,bonus:grade/200,supply,cost});
  };
  if(good==='food'&&knows(g,'agriculture'))add('farm','Farming',p.fertility,'wood',.045);
  if((good==='food'||good==='hides'||good==='fibres')&&knows(g,'animalkeeping')&&
    (good!=='fibres'||knows(g,'shearing')))
    add('ranch','Pasture',p.grazing,'cord',.025);
  if(['stone','ore','coal','gold','silver'].includes(good)&&knows(g,'prospecting'))add('mine','Mining',p.minerals,'wood',.06);
  if(crafts[good]&&knows(g,'casting'))add('industry','Workshops',130,'bronze',.012);
  if(d.water&&knows(g,'sailing'))add('port','Trading port',110,'freight',.035);
  return options;
}
export function haulage(g:Game,c:Camp,d:District){
  const horses=!!g.herd?.other?.horses&&herdActivity(g.paused?{...g,paused:false}:g).working('horses')>=1;
  const auto=knows(g,'ai')&&c.road>=2;
  let name='Porters',bonus=0;
  if(d.sea){name=seaLanes[c.road];bonus=knows(g,'navigation')?.25:0}
  else if(c.road===4){name='Rail freight';bonus=.5}
  else if(c.road===3){name='Canal barges';bonus=.25}
  else if(c.road>=2&&knows(g,'combustion')){name='Motor trucks';bonus=1}
  else if(c.road&&knows(g,'transport')){name=horses?'Horse carts':'Handcarts';bonus=horses?.75:.15}
  else if(horses){name='Pack horses';bonus=.4}
  return {name:auto?'Automated · '+name:name,bonus:bonus+(auto?.75:0)};
}
export function surveyBonuses(g:Game,d:District){
  const bonuses:{name:string;amount:number}[]=[];
  if(d.sea){
    if(knows(g,'navigation'))bonuses.push({name:'Ocean navigation',amount:.25});
    return bonuses;
  }
  if(built(g,'circle'))bonuses.push({name:'Stone circle',amount:.25});
  if(knows(g,'saddles')&&g.herd?.other?.horses&&herdActivity(g.paused?{...g,paused:false}:g).working('horses')>=1)
    bonuses.push({name:'Mounted scouts',amount:.5});
  return bonuses;
}
export function surveySpeed(g:Game,d:District){
  return surveyBonuses(g,d).reduce((speed,b)=>speed+b.amount,1);
}
export function identity(g:Game){
  const a=g.activity||{};
  const scores=[
    {name:'Pastoral',art:'goats',score:(a.goatcare||0)/4,practice:'Tending livestock'},
    {name:'Agrarian',art:'wheat',score:a.farmer||0,practice:'Cultivating fields'},
    {name:'Maritime',art:'sailing',score:(a.fisher||0)+(a.seafaring||0),practice:'Fishing and ocean voyages'},
    {name:'Industrial',art:'factory',score:['miner','smelter','smith','steelworker','wright'].reduce((n,k)=>n+(a[k]||0),0)/2,practice:'Mining and manufacturing'},
    {name:'Mercantile',art:'market',score:(a.trading||0)+(a.shipments||0),practice:'Market exchange and outpost deliveries'},
  ].sort((a,b)=>b.score-a.score);
  const total=scores.reduce((n,s)=>n+s.score,0);
  return {title:scores[0].score>=300?scores[0].name:'Emerging',scores:scores.map(s=>({...s,share:total?s.score/total:0}))};
}

export function specialties(g:Game,d:District){
  const base=d.goods.filter(k=>!deposits[k]||g.tech.includes(deposits[k]));
  if(knows(g,'animalkeeping')&&terrainProfile(d).grazing>=140){
    for(const k of ['food','hides',...(knows(g,'shearing')?['fibres']:[])])if(!base.includes(k))base.push(k);
  }
  return base.concat(Object.keys(crafts).filter(k=>base.includes(crafts[k].raw)&&g.tech.includes(crafts[k].tech)));
}
export const regionalPeople=(g:Game)=>g.camps?Object.values(g.camps).reduce((n,c)=>n+c.people,0):0;
export const expeditions=(g:Game)=>g.trips??(g.trip?[g.trip]:[]);
export function returnTime(t:Expedition,g?:Game){
  const route=g&&atlas(g).find(d=>d.id===t.id);
  return Math.ceil(t.left*2/(t.team??2)/(g&&route?surveySpeed(g,route):1));
}
export const explorers=(g:Game)=>expeditions(g).reduce((n,t)=>n+(t.team??2),0);
export const beds=[6,16,48];
export const stores=[120,600,3000];
export const roadNames=['Footpath','Cart track','Paved road','Canal','Railway'];
export const seaLanes=['Sailing boats','Cargo sloops','Merchant fleet','Harbour','Steam fleet'];
export const campNames=['Outpost','Village','Town'];
export type Investment='found'|'expand'|'road'|'canal'|'rail';
export function investment(g:Game,d:District,action:Investment):{name:string;cost:Record<string,number>;need:string}{
  const c=g.camps?.[d.id];
  if(action==='found')return {name:'Found outpost',cost:{wood:100,food:60,stone:20*d.distance},
    need:!g.tech.includes('community')?'Discover village traditions':g.population<30?'Reach 30 residents':idlePeople(g)<5?'Free five residents':''};
  if(action==='expand')return c?.tier===0?
    {name:'Grow into a village',cost:{wood:180,stone:120,pottery:30},need:g.tech.includes('city')?'':'Earn a city charter'}:
    {name:'Grow into a town',cost:{wood:500,iron:140,tablets:100},need:g.tech.includes('administration')?'':'Discover administration'};
  if(d.sea){
    if(action==='canal')return {name:'Harbour',cost:{},need:'Overseas routes use ships.'};
    if(action==='rail')return {name:'Launch steam fleet',cost:{steel:80*d.distance,coal:100},need:g.tech.includes('steam')?'':'Discover steam power'};
    return c?.road===0?{name:'Launch cargo sloops',cost:{wood:70*d.distance,cord:50},need:''}:
      {name:'Build merchant fleet',cost:{wood:120*d.distance,freight:60},need:g.tech.includes('navigation')?'':'Discover ocean navigation'};
  }
  if(action==='rail')return {name:'Build railway',cost:{steel:80*d.distance,coal:100},need:built(g,'railway')?'':'Build the national railway'};
  if(action==='canal')return {name:'Dig canal',cost:{stone:150*d.distance,wood:160},need:!d.water?'Waterway required':built(g,'canals')?'':'Build field canals'};
  return c?.road===0?{name:'Lay cart track',cost:{wood:70*d.distance,iron:15},need:g.tech.includes('transport')?'':'Discover wheeled transport'}:
    {name:'Pave road',cost:{stone:120*d.distance,freight:60},need:built(g,'roads')?'':'Build the road network'};
}
export function invest(g:Game,id:string,action:Investment):Game{
  const d=atlas(g).find(d=>d.id===id);
  if(!d||!g.surveyed?.includes(id)||(d.sea&&(!seaAccess(g)||routeNeed(g,d))))return g;
  const camp=g.camps?.[id],offer=investment(g,d,action);
  if(offer.need||!!camp===(action==='found'))return g;
  if(camp&&((action==='expand'&&camp.tier>=2)||(action==='road'&&camp.road>=2)||
    (action==='canal'&&camp.road>=3)||(action==='rail'&&camp.road>=4)))return g;
  const n=structuredClone(g);
  if(!pay(n,offer.cost))return g;
  if(!camp){
    const product=specialties(g,d)[0];
    if(!product)return g;
    (n.camps??={})[id]={product,people:5,porters:1,tier:0,road:0,stock:{},automatic:false,relay:false};
  }else{
    const c=n.camps![id];
    if(action==='expand')c.tier++;
    else c.road=action==='rail'?4:action==='canal'?3:c.road+1;
  }
  if(action==='found'||action==='expand')(n.history??={})['camp/'+id+'/'+n.camps![id].tier]=g.time;
  return n;
}
export function configureCamp(g:Game,id:string,patch:Partial<Pick<Camp,'plan'|'people'|'porters'|'product'|'automatic'|'relay'>>):Game{
  const old=g.camps?.[id];
  if(!old||!Object.hasOwn(g.camps!,id)||Object.keys(patch).some(k=>!['plan','people','porters','product','automatic','relay'].includes(k)))return g;
  const c={...old,...patch};
  if(c.product!==old.product)c.plan='';
  if(patch.people!==undefined&&patch.porters===undefined)c.porters=Math.min(c.porters,c.people);
  const n={...g,camps:{...g.camps,[id]:c}};
  return validSave(n)?n:g;
}
function validWorld(g:Game){
  if(g.worldSeed!==undefined&&(!Number.isInteger(g.worldSeed)||g.worldSeed<0||g.worldSeed>4294967295))return false;
  if(g.camps===undefined)return true;
  if(!g.camps||typeof g.camps!=='object'||Array.isArray(g.camps))return false;
  const land=atlas(g);
  const whole=(v:number,limit:number)=>Number.isInteger(v)&&v>=0&&v<=limit;
  return Object.entries(g.camps).every(([id,c])=>{
    const d=land.find(x=>x.id===id);
    if(!d||!g.surveyed?.includes(id)||!c||!whole(c.tier,2)||!whole(c.road,4))return false;
    const goods=specialties(g,d);
    return (c.plan===undefined||regionalPlans(g,d,c.product).some(p=>p.id===c.plan))&&whole(c.people,beds[c.tier])&&whole(c.porters,c.people)&&goods.includes(c.product)&&
      typeof c.automatic==='boolean'&&(!c.automatic||g.tech.includes('administration'))&&
      typeof c.relay==='boolean'&&(!c.relay||g.tech.includes('transport')&&!!g.camps?.[d.parent])&&
      (c.road!==3||d.water)&&!!c.stock&&typeof c.stock==='object'&&!Array.isArray(c.stock)&&
      Object.entries(c.stock).every(([k,v])=>goods.includes(k)&&Number.isFinite(v)&&v>=0&&v<=stores[c.tier]+1e-6);
  });
}
export function campRates(c:Camp,d:District,g?:Game,dt=1){
  const transport=g?haulage(g,c,d):{name:'Porters',bonus:0};
  const plan=g&&c.plan?regionalPlans(g,d,c.product).find(p=>p.id===c.plan):undefined;
  const ready=!g||c.plan!=='ranch'||(c.product==='fibres'?!!g.herd?.other?.sheep:headCount(g)>=2);
  const demand=plan&&ready?plan.cost*c.people:0;
  const supply=g&&demand?Math.min(1,spendable(g,plan!.supply)/(demand*dt)):0;
  const premium=plan?plan.bonus*supply:0;
  const craft=crafts[c.product];
  const rate=(1+premium)*yields[craft?.raw||c.product]*localYield(d,c.product)/100*(craft?.ratio??1)*(1+.25*c.tier);
  const baseHaul=.45+(g&&built(g,'grandCanal')&&d.water&&!d.sea?4:0);
  const route=(1+transport.bonus)*[1.8,4,9,16,48][c.road]/(1+.35*(d.distance-1));
  // Compare both integers around the intersection of output and haulage.
  let porters=c.porters;
  if(c.automatic){
    const low=Math.max(0,Math.floor((rate*c.people-baseHaul)/(rate+route)));
    const shipped=(n:number)=>Math.min(rate*(c.people-n),baseHaul+n*route);
    porters=low<c.people&&shipped(low+1)>shipped(low)?low+1:low;
  }
  const output=(c.people-porters)*rate;
  const limit=c.people ? baseHaul+porters*route:0;
  return {porters,output,limit,rate,transport,plan,ready,demand,supply,premium};
}
export type Flow={output:number;limit:number;sent:number;via:number;food:number;fed:number;good:string;waiting:boolean};
function tradeStep(g:Game,dt:number,report?:Record<string,Flow>){
  if(!g.camps)return;
  const land=atlas(g);
  const spare:Record<string,number>={};
  // Sites are ordered upstream of their dependants. Relays use remaining space only.
  for(const d of land){
    const c:Camp|undefined=g.camps[d.id];
    if(!c)continue;
    const {output,limit,plan,demand,supply}=campRates(c,d,g,dt);
    const food=c.people*ration(g);
    // Packed rations take the same route capacity per person in both modes.
    const fed=c.product==='food'||!food?1:Math.min(1,g.stock.food/(food*dt),limit/(c.people*.15));
    if(c.product!=='food')g.stock.food=Math.max(0,g.stock.food-food*dt*fed);
    const k=c.product;
    const made=output*fed;
    if(plan&&made)g.stock[plan.supply]=Math.max(0,g.stock[plan.supply]-demand*supply*fed*dt);
    const via=(c.relay||(c.automatic&&g.tech.includes('transport')))&&c.people?Math.min(limit,spare[d.parent]||0):0;
    let left=(limit+via)*dt;
    let sent=0;
    // Sell the current specialty first, then clear stock left by earlier industries.
    c.stock[k]=(c.stock[k]||0)+made*dt;
    for(const key of [k,...Object.keys(c.stock).filter(x=>x!==k)]){
      const count=Math.min(c.stock[key],left,Math.max(0,capacity(g,key)-g.stock[key]));
      g.stock[key]+=count;
      if(g.produced)g.produced[key]=(g.produced[key]||0)+count;
      left-=count;sent+=count;
      c.stock[key]=Math.min(stores[c.tier],c.stock[key]-count);
    }
    if(sent>0){
      g.activity??={};
      g.activity.shipments=(g.activity.shipments||0)+sent;
      if(d.sea)g.activity.seafaring=(g.activity.seafaring||0)+sent;
    }
    const used=Math.max(0,sent/dt-limit);
    spare[d.id]=Math.max(0,limit-sent/dt);
    if(used)spare[d.parent]=Math.max(0,spare[d.parent]-used);
    if(report)report[d.id]={good:k,output:made,food,fed,limit:limit+via,sent:sent/dt,via:used,waiting:Object.values(c.stock).some(n=>n>.00001)};
  }
}
export function tradeReport(g:Game){
  const result:Record<string,Flow>={};
  if(g.camps)tradeStep(structuredClone(g),1,result);
  return result;
}

// A route can be surveyed once. Natural finds remain available while scouts travel.
export const routes = [
  {id:'bend',name:'Follow the riverbed',find:'river',seconds:45,food:12},
  {id:'grass',name:'Search the grasslands',find:'wheat',seconds:60,food:15},
  {id:'bank',name:'Sample the riverbank',find:'claydeposit',seconds:75,food:20},
  {id:'reeds',name:'Explore the reed beds',find:'fibreplants',seconds:75,food:20},
  {id:'ridge',name:'Cross the high ridge',find:'wildgoats',seconds:120,food:35},
  {id:'forest',name:'Map the pine forest',find:'deer',seconds:110,food:35},
  {id:'grove',name:'Map the cedar woods',find:'herbs',seconds:100,food:32},
  {id:'lake',name:'Trace the headwaters',find:'lake',seconds:140,food:48},
  {id:'coast',name:'Explore the estuary',find:'rice',seconds:140,food:48},
  {id:'peaks',name:'Survey the summit',find:'spring',seconds:180,food:65},
];
function unlockedRoutes(g:Game){
  if(!g.tech.includes('tracking')&&(g.activity?.gatherer||0)<100)return [];
  return atlas(g).filter(d=>!g.surveyed?.includes(d.id)&&!routeNeed(g,d));
}
export const idlePeople=(g:Game)=>g.population-explorers(g)-regionalPeople(g)-Object.values(g.workers).reduce((a,b)=>a+b,0);
export function surveyRoutes(g:Game){
  return unlockedRoutes(g).filter(r=>!expeditions(g).some(t=>t.id===r.id));
}
export function sendScouts(g:Game,id:string,team=2):Game{
  const route=surveyRoutes(g).find(r=>r.id===id);
  if(!route||!Number.isInteger(team)||team<2||team>6||idlePeople(g)<team||spendable(g,'food')<route.food)return g;
  const civic=g.civic?.surveys?.some(t=>t.id===id)?{...g.civic,surveys:g.civic.surveys.filter(t=>t.id!==id)}:g.civic;
  return {...g,...(civic?{civic}:{}),stock:{...g.stock,food:g.stock.food-route.food},trip:undefined,
    trips:[...expeditions(g),{id,left:route.seconds,team}]};
}
export function recallScouts(g:Game,id:string):Game{
  return {...g,trip:undefined,trips:expeditions(g).filter(t=>t.id!==id)};
}
function surveyStep(g:Game,dt:number){
  if(!g.trip&&!g.trips?.length)return;
  g.trips=expeditions(g).filter(t=>{
    const route=atlas(g).find(r=>r.id===t.id)!;
    t.left-=dt*(t.team??2)/2*surveySpeed(g,route);
    if(t.left>1e-8)return true;
    const goods=specialties(g,route).filter(k=>route.goods.includes(k));
    const good=goods.find(k=>luxuries.includes(k))??
      goods.sort((a,b)=>localYield(route,b)-localYield(route,a))[0]??'food';
    const load=Math.ceil((luxuries.includes(good)?5:20)*route.distance*localYield(route,good)/100);
    const amount=Math.max(0,Math.min(load,capacity(g,good)-g.stock[good]));
    g.stock[good]+=amount;
    if(g.produced)g.produced[good]=(g.produced[good]||0)+amount;
    (g.returns??={})[route.id]={good,amount};
    g.discoveries??=[];
    for(const id of [route.find,...localFinds(route)])if(!g.discoveries.includes(id))g.discoveries.push(id);
    if(route.sea){g.activity??={};g.activity.seafaring=(g.activity.seafaring||0)+route.seconds*2}
    (g.history??={})['land/'+route.id]=g.time+dt;
    (g.surveyed??=[]).push(route.id);
    return false;
  });
  delete g.trip;
}
function validSurvey(g:Game){
  if(g.surveyed===undefined&&g.trips===undefined&&g.trip===undefined&&g.returns===undefined)return true;
  const land=atlas(g);
  if(g.surveyed!==undefined&&(!Array.isArray(g.surveyed)||new Set(g.surveyed).size!==g.surveyed.length||
    !g.surveyed.every(id=>land.some(d=>d.id===id&&(!d.sea||(seaAccess(g)&&!routeNeed(g,d)))))))return false;
  if(g.returns!==undefined&&(!g.returns||typeof g.returns!=='object'||Array.isArray(g.returns)||
    !Object.entries(g.returns).every(([id,r])=>g.surveyed?.includes(id)&&r&&Object.hasOwn(resources,r.good)&&Number.isFinite(r.amount)&&r.amount>=0)))return false;
  if(g.trips!==undefined&&(!Array.isArray(g.trips)||g.trip!==undefined||g.trips.length>land.length))return false;
  if(g.trip!==undefined&&!g.trip)return false;
  const trips=expeditions(g);
  if(!trips.length)return true;
  const eligible=unlockedRoutes(g);
  return trips.every(t=>t&&Number.isInteger(t.team===undefined?2:t.team)&&(t.team??2)>=2&&(t.team??2)<=6&&
    Number.isFinite(t.left)&&t.left>0&&eligible.some(r=>r.id===t.id&&t.left<=r.seconds))&&
    new Set(trips.map(t=>t.id)).size===trips.length;
}

export function farmingReady(g: Game) {
  const found = new Set(g.discoveries || []);
  return (
    compendium.some((e) => e.group === 'Wild grains' && found.has(e.id)) &&
    compendium.some((e) => e.group === 'Fresh water' && found.has(e.id))
  );
}
function explore(g: Game, job: string, amount: number) {
  if (job !== 'gatherer' && job !== 'hunter') return;
  g.exploration ??= { gatherer: 0, hunter: 0 };
  g.discoveries ??= [];
  // Limit random draws for large populations and account for excess branch gathering in bulk.
  if(amount>32&&job==='gatherer'){
    const wood=(amount-32)*.06;
    g.produced??={...g.stock};
    g.produced.wood=(g.produced.wood||0)+wood;
    g.stock.wood=Math.min(capacity(g,'wood'),g.stock.wood+wood);
  }
  g.exploration[job] += Math.min(amount,32);
  const random = () => {
    g.randomSeed = ((g.randomSeed ?? 123456789) * 1664525 + 1013904223) >>> 0;
    return g.randomSeed / 4294967296;
  };
  g.exploration[job]=Math.min(64,g.exploration[job]);
  while (g.exploration[job] >= 1) {
    g.exploration[job] -= 1;
    if (job === 'gatherer' && random() < 0.06) {
      g.stock.wood = Math.min(capacity(g, 'wood'), g.stock.wood + 1);
      g.produced ??= { ...g.stock };
      g.produced.wood = (g.produced.wood || 0) + 1;
      if (!g.discoveries.includes('fallen-branches'))
        g.discoveries.push('fallen-branches');
    }
    if (random() < 0.009) {
      const options = compendium.filter(
        (e) =>
          e.job === job && !g.discoveries?.includes(e.id) &&
          e.id !== 'fallen-branches' &&
          (e.id !== 'claydeposit' || g.discoveries?.includes('river')),
      );
      if (!options.length) continue;
      const entry = options[Math.floor(random() * options.length)];
      if (!g.discoveries.includes(entry.id)) g.discoveries.push(entry.id);
    }
  }
}

type Tech = {
  project?:string; minPeople?:number;
  find?:string[];
  activity?: Record<string, number>;
  id: string;
  name: string;
  era: number;
  requires: string[];
  milestones: Record<string, number>;
  description: string;
};
export const technologies: Tech[] = [
  {
    "id": "stoneaxes",
    "name": "Stone axes",
    "era": 0,
    "requires": [],
    "milestones": {
      "wood": 100,
      "stone": 50
    },
    "activity": {
      "woodcutter": 120
    },
    "description": "Stone axes give woodcutters +50% timber."
  },
  {
    "id": "clayworking",
    "name": "Clay collection",
    "era": 0,
    "requires": [],
    "milestones": {},
    "description": "A clay deposit has been found. Assign clay diggers to collect it; working with clay and fire will reveal pottery."
  },
  {
    "id": "fibres",
    "name": "Plant fibres",
    "era": 0,
    "requires": [],
    "milestones": {},
    "description": "Your gatherers found fibrous plants. Fibre collectors can gather material for bindings and weaving."
  },
  {
    "id": "cordage",
    "name": "Cordage",
    "era": 0,
    "requires": [
      "fibres"
    ],
    "milestones": {
      "fibres": 5
    },
    "description": "Repeated collection reveals how to twist strong cord. Cord makers turn fibres into useful bindings."
  },
  {
    "id": "stonepoints",
    "name": "Stone points",
    "era": 0,
    "requires": [],
    "milestones": {
      "stone": 10
    },
    "description": "Shaped flint can be used for knives and spears."
  },
  {
    "id": "basketry",
    "activity": {
      "cordmaker": 90
    },
    "name": "Basket weaving",
    "era": 0,
    "requires": [
      "cordage"
    ],
    "milestones": {
      "cord": 5
    },
    "description": "Baskets provide +25% gathered food and 100 extra spaces in each stockpile."
  },
  {
    "id": "sheltermaking",
    "name": "Shelter-making",
    "era": 0,
    "requires": [],
    "milestones": {
      "wood": 3,
      "hides": 1
    },
    "description": "Collected wood and hunting hides reveal shelter-making. Hide workers must prepare the hides before construction. Assign builders to shelters. Each shelter houses two people, rising to three with Village traditions."
  },
  {
    "id": "dwellings",
    "name": "Timber-and-earth dwellings",
    "era": 0,
    "requires": [
      "sheltermaking",
      "clayworking",
      "cordage"
    ],
    "milestones": {
      "clay": 5,
      "cord": 5
    },
    "activity": {
      "shelterbuilder": 200
    },
    "description": "Construction practice reveals stronger dwellings. Builders upgrade shelters using 30 wood, 20 clay and 10 fibres and 100 labour. Enable housing upgrades in Builders to add two spaces per shelter."
  },
  {
    "id": "woodworking",
    "name": "Sharpened sticks",
    "era": 0,
    "requires": [],
    "milestones": {
      "wood": 20
    },
    "description": "Sharpened sticks give hunters +20% food.",
    "activity": {
      "hunter": 20
    }
  },
  {
    "id": "spearmaking",
    "name": "Stone-tipped spears",
    "era": 0,
    "requires": [
      "woodworking",
      "stonepoints",
      "cordage"
    ],
    "milestones": {
      "cord": 2
    },
    "description": "Stone-tipped spears give hunters +40% food."
  },
  {
    "id": "fishing",
    "name": "Fishing",
    "era": 0,
    "requires": [],
    "milestones": {},
    "description": "Fresh water lets fishers catch food. Fish populations recover when fishing pressure falls."
  },
  {
    "id": "netting",
    "activity": {
      "fisher": 120
    },
    "name": "Fishing nets",
    "era": 0,
    "requires": [
      "fishing",
      "cordage"
    ],
    "milestones": {
      "cord": 8
    },
    "description": "Fishing nets give fishers +75% food."
  },
  {
    "id": "fire",
    "name": "Controlled fire",
    "era": 0,
    "requires": [],
    "milestones": {
      "wood": 25,
      "stone": 10
    },
    "description": "Fire adds two camp spaces and attracts migrants. Assign hearth keepers to burn wood for heat. Cooking uses 1 heat/s per food worker and provides up to +20% food. Without fuel, ordinary food production continues."
  },
  {
    "id": "pottery",
    "name": "Pottery",
    "era": 0,
    "requires": [
      "fire"
    ],
    "milestones": {
      "clay": 5
    },
    "description": "Clay and controlled fire reveal pottery. Potters use clay and 2 heat/s each, sharing available heat with cooking. Each vessel adds 2 storage capacity."
  },
  {
    "id": "clothing",
    "activity": {
      "hideworker": 120
    },
    "name": "Hide working",
    "era": 0,
    "requires": [
      "fire"
    ],
    "milestones": {
      "hides": 30,
      "preparedhides": 20
    },
    "description": "Practice preparing hides reveals how to make durable clothing. Warm clothes provide up to +25% productivity."
  },
  {
    "id": "knives",
    "name": "Stone knives",
    "description": "Stone blades give hunters +30% hides.",
    "era": 0,
    "requires": [
      "stonepoints"
    ],
    "activity": {},
    "milestones": {
      "hides": 3
    },
    "find": []
  },
  {
    "id": "hidepreparation",
    "name": "Hide preparation",
    "era": 0,
    "requires": [
      "knives"
    ],
    "milestones": {
      "hides": 3
    },
    "description": "Stone knives let hide workers prepare raw hides for shelters and clothing."
  },
  {
    "id": "tracking",
    "name": "Tracking",
    "description": "Recognising tracks gives hunters +15% food.",
    "era": 0,
    "requires": [],
    "activity": {
      "hunter": 100
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "ambush",
    "name": "Ambush",
    "description": "Skilled hunters can sustainably support one more hunter.",
    "era": 0,
    "requires": [
      "tracking"
    ],
    "activity": {
      "hunter": 500
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "group",
    "name": "Communal hunting",
    "description": "Group tactics give parties of three or more hunters +20% food.",
    "era": 0,
    "requires": [
      "ambush"
    ],
    "activity": {
      "hunter": 1500
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "bows",
    "name": "Bows",
    "description": "Flexible wood and fibres give hunters +25% food.",
    "era": 0,
    "requires": [
      "cordage",
      "woodworking"
    ],
    "activity": {
      "hunter": 5000
    },
    "milestones": {
      "cord": 25
    },
    "find": []
  },
  {
    "id": "tradition",
    "name": "Hunting traditions",
    "description": "Teaching hunting grounds to new generations adds two sustainable hunters.",
    "era": 0,
    "requires": [
      "group"
    ],
    "activity": {
      "hunter": 15000
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "dogs",
    "name": "Dogs",
    "description": "Sharing food with wolves gives hunters +15% food.",
    "era": 0,
    "requires": [
      "tracking"
    ],
    "activity": {
      "hunter": 350
    },
    "milestones": {
      "food": 300
    },
    "find": [
      "wolves"
    ]
  },
  {
    "id": "hooks",
    "name": "Bone hooks",
    "description": "Bone hooks give fishers +30% food.",
    "era": 0,
    "requires": [
      "fishing",
      "knives"
    ],
    "activity": {
      "fisher": 60
    },
    "milestones": {
      "hides": 10
    },
    "find": []
  },
  {
    "id": "canoes",
    "name": "Canoes",
    "description": "Access to deeper water supports two more fishers.",
    "era": 0,
    "requires": [
      "fishing",
      "stoneaxes"
    ],
    "activity": {
      "fisher": 600
    },
    "milestones": {
      "wood": 160
    },
    "find": []
  },
  {
    "id": "smoking",
    "name": "Fish smoking",
    "description": "Smoking catches gives fishers up to +15% food, depending on available heat.",
    "era": 0,
    "requires": [
      "fishing",
      "fire"
    ],
    "activity": {
      "fisher": 350,
      "hearthkeeper": 60
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "roasting",
    "name": "Roasting",
    "description": "Roasting gives hunters up to +15% food, depending on available heat.",
    "era": 0,
    "requires": [
      "fire"
    ],
    "activity": {
      "hunter": 250,
      "hearthkeeper": 60
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "seeds",
    "name": "Plant growth",
    "description": "Wild grain and fresh water suggest cultivation. Keep gathering to learn how to sow.",
    "era": 0,
    "requires": [],
    "activity": {
      "gatherer": 250
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "agriculture",
    "name": "Early cultivation",
    "era": 0,
    "requires": [
      "seeds"
    ],
    "milestones": {},
    "description": "Farmers grow 0.8 food per second on fertile plots. Continued practice improves yields.",
    "activity": {
      "gatherer": 600
    }
  },
  {
    "id": "animalkeeping",
    "name": "Animal keeping",
    "era": 0,
    "requires": [
      "agriculture",
      "cordage"
    ],
    "milestones": {},
    "description": "Discover a domesticable animal, farming, cordage and a shelter. Enable enclosures in Builders to build with wood and cord, then assign keepers to establish and grow a herd automatically."
  },
  {
    "id": "herdmanagement",
    "name": "Herd management",
    "era": 0,
    "requires": [
      "animalkeeping"
    ],
    "milestones": {},
    "activity": {
      "goatcare": 600
    },
    "description": "Successful care teaches more efficient herd management. Each animal keeper can now tend 6 animals instead of 4."
  },
  {
    "id": "breeding",
    "name": "Breeding experience",
    "era": 0,
    "requires": [
      "herdmanagement"
    ],
    "milestones": {},
    "activity": {
      "goatgrowth": 2
    },
    "description": "Experience growing a healthy herd improves breeding. Tended animals gain +25% breeding speed until enclosures fill."
  },
  {
    "id": "community",
    "name": "Village traditions",
    "era": 0,
    "requires": [
      "agriculture",
      "pottery",
      "clothing"
    ],
    "milestones": {
      "food": 150,
      "pottery": 35,
      "clothing": 25
    },
    "description": "Gain five permanent spaces. Each existing and future shelter now houses three people before upgrades."
  },
  {
    "id": "selection",
    "name": "Seed selection",
    "description": "Saving the best grain gives farmers +50% base harvest.",
    "era": 0,
    "requires": [
      "agriculture"
    ],
    "activity": {
      "farmer": 300
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "sickles",
    "name": "Stone sickles",
    "description": "Stone sickles give farmers +40% base harvest.",
    "era": 0,
    "requires": [
      "selection",
      "knives"
    ],
    "activity": {
      "farmer": 600
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "irrigation",
    "name": "Irrigation",
    "description": "River channels water six more plots.",
    "era": 0,
    "requires": [
      "selection"
    ],
    "activity": {
      "farmer": 1000
    },
    "milestones": {
      "clay": 25
    },
    "find": [
      "river"
    ]
  },
  {
    "id": "plough",
    "name": "Animal traction",
    "description": "A managed herd and timber ploughs give farmers +100% base harvest.",
    "era": 0,
    "requires": [
      "herdmanagement",
      "stoneaxes",
      "selection"
    ],
    "activity": {
      "farmer": 1800
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "surplus",
    "name": "Agricultural surplus",
    "description": "Experienced farmers cultivate six more plots and gain +50% base harvest.",
    "era": 0,
    "requires": [
      "selection",
      "irrigation",
      "sickles"
    ],
    "activity": {
      "farmer": 3500
    },
    "milestones": {},
    "find": []
  },
  {
    "id": "preservation",
    "name": "Grain preservation",
    "description": "Sealed jars protect grain and add 300 spaces to every stockpile.",
    "era": 0,
    "requires": [
      "pottery",
      "agriculture"
    ],
    "activity": {
      "farmer": 400
    },
    "milestones": {
      "pottery": 25
    },
    "find": []
  },
  {
    "id": "grinding",
    "name": "Grinding stones",
    "description": "Grinding grain gives farmers +20% base harvest.",
    "era": 0,
    "requires": [
      "agriculture"
    ],
    "activity": {
      "farmer": 150
    },
    "milestones": {
      "stone": 60
    },
    "find": []
  },
  {
    "id": "medicine",
    "name": "Herbal remedies",
    "description": "Plant remedies provide +25% prepared hides.",
    "era": 0,
    "requires": [
      "hidepreparation"
    ],
    "activity": {
      "gatherer": 450
    },
    "milestones": {},
    "find": [
      "herbs"
    ]
  },
  {
    "id": "linen",
    "name": "Flax weaving",
    "description": "Combining flax with prepared hides gives +35% clothing output.",
    "era": 0,
    "requires": [
      "cordage",
      "clothing"
    ],
    "activity": {
      "cordmaker": 200
    },
    "milestones": {},
    "find": [
      "flax"
    ]
  },
  {
    "id": "mammothhunt",
    "name": "Mammoth drives",
    "description": "Groups of five or more hunters gain +50% hides.",
    "era": 0,
    "requires": [
      "group",
      "spearmaking"
    ],
    "activity": {},
    "milestones": {},
    "find": [
      "mammoths"
    ]
  }
];
// A chapter supplies its own materials, map positions, recipes and unlocks.
// Registration happens before any saved settlement is loaded.
type Industry = {
  material: string; label: string; symbol: string; color: string;
  role: string; name: string; tech: string; input: Record<string,number>;
  rate: number; x: number; y: number; vertical?:boolean;
};
type Chapter = {
  name: string; title: string; industries: Industry[];
  ideas: Omit<Tech,'era'>[];
};
const chapters: Chapter[] = [
  { name:'Dawn of civilization', title:'A small beginning.', industries:[], ideas:[] },
  { name:'Neolithic', title:'A village takes root.', industries:[], ideas:[] },
  {
    name:'Copper Age', title:'Fire changes stone.',
    industries:[
      {material:'ore',label:'Copper ore',symbol:'◈',color:'#dd9268',role:'miner',name:'Miner',
       tech:'prospecting',input:{},rate:.35,x:1190,y:650},
      {material:'charcoal',label:'Charcoal',symbol:'▰',color:'#a2a0a0',role:'burner',name:'Charcoal burner',
       tech:'pits',input:{wood:.4},rate:.2,x:1190,y:850},
      {material:'copper',label:'Copper',symbol:'◉',color:'#edab74',role:'smelter',name:'Smelter',
       tech:'smelting',input:{ore:.3,charcoal:.15},rate:.1,x:1190,y:1050},
    ],
    ideas:[
      {id:'prospecting',name:'Copper seams',requires:['community','stoneaxes'],activity:{knapper:600},
       milestones:{stone:400},description:'Stone collectors recognise copper-bearing rock. Assign miners to extract ore.'},
      {id:'pits',name:'Charcoal pits',requires:['prospecting','fire'],activity:{hearthkeeper:240},
       milestones:{wood:250},description:'Burn timber in covered pits to make concentrated fuel. Keep enough wood for your hearths.'},
      {id:'smelting',name:'Copper smelting',requires:['pits'],milestones:{ore:60,charcoal:30},
       description:'Smelters turn copper ore and charcoal into copper for public works and alloys.'},
      {id:'chisels',name:'Copper chisels',requires:['smelting'],milestones:{copper:45},
       description:'Better cutting edges give stone collectors +40% stone.'},
    ],
  },
  {
    name:'Bronze Age', title:'The age of bronze.',
    industries:[
      {material:'tin',label:'Tin',symbol:'◇',color:'#abcbd5',role:'tinwasher',name:'Tin washer',
       tech:'tinwashing',input:{},rate:.08,x:1190,y:1250},
      {material:'bronze',label:'Bronze',symbol:'⬡',color:'#dbb36a',role:'founder',name:'Bronze caster',
       tech:'casting',input:{copper:.09,tin:.03,charcoal:.04},rate:.1,x:1190,y:1430},
      {material:'tablets',label:'Clay tablets',symbol:'▤',color:'#d3b995',role:'scribe',name:'Scribe',
       tech:'writing',input:{clay:.12},rate:.1,x:1640,y:650,vertical:true},
    ],
    ideas:[
      {id:'tinwashing',name:'Tin-bearing sands',requires:['chisels','irrigation'],activity:{miner:900},
       milestones:{copper:100},description:'Tin washers recover heavy minerals from the river. Combine tin with copper to explore alloys.'},
      {id:'casting',name:'Bronze casting',requires:['tinwashing'],milestones:{tin:25,copper:120},
       description:'Cast bronze from tin and copper with charcoal. Bronze is needed for civic construction.'},
      {id:'bronzeBlades',name:'Bronze blades',requires:['casting'],milestones:{bronze:40},
       description:'Bronze blades provide +35% timber and +30% base harvest.'},
      {id:'writing',name:'Writing',requires:['casting','preservation'],milestones:{pottery:120,bronze:20},
       description:'Scribes use clay tablets to record harvests and labour. Build a hall of records to organise new arrivals.'},
      {id:'stewards',name:'Village stewards',requires:['writing'],project:'archive',minPeople:25,milestones:{tablets:60},
       description:'Set construction targets in Builders and choose a profession for new arrivals in Public works. Existing workers stay in their jobs.'},
      {id:'deepMining',name:'Deep mining',requires:['prospecting'],activity:{minerTeam:120},milestones:{},description:'Three miners working together for two minutes open deeper seams. Miners gain +100% base ore output.'},
      {id:'rotation',name:'Crop rotation',requires:['selection'],activity:{farmerTeam:180},milestones:{},description:'Three farmers tending neighbouring fields unlock +50% base harvest.'},
      {id:'city',name:'City charter',requires:['stewards','bronzeBlades'],project:'square',minPeople:40,milestones:{},
       description:'Your first city has a civic square, public records and a permanent workforce. The civic square supports 200 people.'},
    ],
  },
  {
    name:'Iron Age',title:'Roads across the valley.',
    industries:[
      {material:'iron',label:'Iron',symbol:'⬟',color:'#a4b3c3',role:'smith',name:'Ironworker',tech:'ironworking',input:{ore:.3,charcoal:.18},rate:.14,x:1900,y:160},
      {material:'freight',label:'Freight',symbol:'⇄',color:'#c6af7a',role:'carter',name:'Carter',tech:'transport',input:{wood:.08},rate:.3,x:1900,y:360},
    ],
    ideas:[
      {id:'ironworking',name:'Ironworking',requires:['city','deepMining'],project:'kiln',milestones:{bronze:150},description:'Miners can now extract mixed ores. Ironworkers compete with copper smelters for ore and charcoal.'},
      {id:'transport',name:'Wheeled transport',requires:['ironworking'],milestones:{iron:60,wood:500},description:'Carters carry goods for construction, trade and industry. Freight represents transport capacity in reserve.'},
      {id:'census',name:'Census',requires:['transport'],milestones:{freight:100},description:'Set staffing targets for individual jobs. Free people fill them in the order you set them.'},
      {id:'accounting',name:'Accounting',requires:['census'],project:'roads',milestones:{tablets:300},description:'Use stock ceilings to release workers. Targeted jobs resume below 80% of the ceiling.'},
    ],
  },
  {
    name:'Classical',title:'A school for the city.',
    industries:[
      {material:'learning',label:'Scholarship',symbol:'✧',color:'#dbc795',role:'scholar',name:'Scholar',tech:'academy',input:{tablets:.06},rate:.16,x:1900,y:560},
    ],
    ideas:[
      {id:'academy',name:'Formal education',requires:['accounting'],project:'school',milestones:{},description:'Scholars use written records to develop and share knowledge.'},
      {id:'administration',name:'Administration',requires:['academy'],milestones:{learning:100},description:'Builders redirect unused labour to other enabled tasks. Choose a fallback job for people released from capped stockpiles. They return when needed.'},
      {id:'engineering',name:'Engineering',requires:['administration'],activity:{scholarTeam:180},milestones:{iron:200},description:'Two scholars working together learn to harness rivers and build machines.'},
    ],
  },
  {
    name:'Medieval',title:'Water turns the wheels.',
    industries:[
      {material:'parts',label:'Machine parts',symbol:'⚙',color:'#adc49a',role:'wright',name:'Millwright',tech:'mills',input:{iron:.08,wood:.14},rate:.12,x:1900,y:760},
    ],
    ideas:[
      {id:'mills',name:'Water mills',requires:['engineering'],project:'mill',milestones:{},description:'Millwrights make machine parts. Water power gives farmers +100% base harvest and woodcutters +20% base timber.'},
      {id:'bureaucracy',name:'Bureaucracy',requires:['mills'],milestones:{parts:120,learning:240},description:'Use a percentage of the population as a staffing target.'},
      {id:'printing',name:'Printing',requires:['bureaucracy'],milestones:{parts:240,tablets:500},description:'Printed works give scholars +100% base output.'},
    ],
  },
  {
    name:'Industrial',title:'The age of steam.',
    industries:[
      {material:'coal',label:'Coal',symbol:'⬢',color:'#b7b5af',role:'collier',name:'Coal miner',tech:'coalfields',input:{freight:.06},rate:.5,x:1900,y:960},
      {material:'steel',label:'Steel',symbol:'▰',color:'#b7cde0',role:'steelworker',name:'Steelworker',tech:'steam',input:{iron:.1,coal:.18,freight:.05},rate:.14,x:1900,y:1160},
    ],
    ideas:[
      {id:'coalfields',name:'Coalfields',requires:['printing'],milestones:{learning:600},description:'Transport coal to the city to power foundries and generators.'},
      {id:'steam',name:'Steam engines',requires:['coalfields'],project:'engines',milestones:{coal:400},description:'Steam works convert coal and iron into steel. Carters gain +100% base freight output.'},
      {id:'factory',name:'Mass production',requires:['steam'],activity:{steelworkerTeam:240},milestones:{steel:160},description:'Two steelworkers together standardise production. Millwrights gain +200% base output and steelworkers gain +20%.'},
    ],
  },
  {
    name:'Electrical',title:'Light after sunset.',
    industries:[
      {material:'energy',label:'Stored energy',symbol:'ϟ',color:'#f4d279',role:'generator',name:'Grid operator',tech:'electricity',input:{coal:.25},rate:1,x:1900,y:1360},
    ],
    ideas:[
      {id:'electricity',name:'Electric grid',requires:['factory'],project:'grid',milestones:{},description:'Grid operators burn coal to charge the city’s energy reserve. Electronics and computing draw from it.'},
      {id:'turbines',name:'Hydroelectricity',requires:['electricity'],project:'dam',milestones:{energy:600},description:'Water turbines add 0.6 energy per second even without fuel.'},
    ],
  },
  {
    name:'Modern',title:'The connected city.',
    industries:[
      {material:'circuits',label:'Circuits',symbol:'▦',color:'#9cd6bb',role:'technician',name:'Technician',tech:'electronics',input:{energy:.3,copper:.07,parts:.05},rate:.1,x:2360,y:160},
      {material:'compute',label:'Computation',symbol:'⌘',color:'#a6cde2',role:'programmer',name:'Programmer',tech:'computing',input:{energy:.45,circuits:.04},rate:.2,x:2360,y:360},
    ],
    ideas:[
      {id:'electronics',name:'Electronics',requires:['electricity'],milestones:{energy:1200,learning:1000},description:'Technicians use copper, machine parts and electricity to make circuits.'},
      {id:'computing',name:'Computing',requires:['electronics'],milestones:{circuits:120},description:'Programmers use circuits and energy. Staffing targets can now depend on a minimum reserve of an input.'},
      {id:'ai',name:'Machine learning',requires:['computing'],project:'network',milestones:{compute:500},description:'Enable autonomous supply planning to staff missing input industries for active projects.'},
      {id:'modern',name:'A connected civilisation',requires:['ai'],project:'observatory',milestones:{compute:1200},description:'Your research network links cities and tracks the night sky. Begin preparing the first crewed mission.'},
    ],
  },
  {name:'Spaceflight',title:'Above the atmosphere.',industries:[
    {material:'fuel',label:'Propellant',symbol:'◬',color:'#98cedd',role:'chemist',name:'Fuel engineer',tech:'rocketry',input:{energy:.6},rate:.24,x:2360,y:560},
    {material:'cargo',label:'Orbital cargo',symbol:'◇',color:'#cec6ad',role:'pilot',name:'Flight crew',tech:'orbit',input:{fuel:.12,freight:.15,parts:.04},rate:.08,x:2360,y:760},
  ],ideas:[
    {id:'rocketry',name:'Rocketry',requires:['modern'],project:'launchpad',milestones:{},description:'Fuel engineers convert grid power to propellant.'},
    {id:'orbit',name:'Crewed spaceflight',requires:['rocketry'],project:'capsule',milestones:{},description:'Earth campaign complete. Flight crews can now deliver orbital cargo.'},
  ]},
  {name:'Interplanetary',title:'A second home.',industries:[],ideas:[
    {id:'mars',name:'Mars landing',requires:['orbit'],project:'outpost',milestones:{},description:'One hundred settlers establish a pressurised base. Manage their work in the Mars panel.'},
    {id:'terraform',name:'Independent Mars',requires:['mars'],activity:{independence:300},milestones:{},description:'Five minutes of local self-sufficiency unlocks the interstellar shipyard.'},
  ]},
  {name:'Interstellar',title:'Another sun.',industries:[],ideas:[
    {id:'stars',name:'Interstellar settlement',requires:['terraform'],project:'ark',milestones:{},description:'The first generation ship reaches another star. New settlements draw on your accumulated knowledge.'}
  ]},
];
export const eras=chapters.map(c=>c.name);
export const industryNodes:{id:string;x:number;y:number}[]=[];
for (const t of technologies) {
  if (['agriculture','selection','sickles','irrigation','plough','surplus','preservation','grinding','community','animalkeeping','herdmanagement','breeding'].includes(t.id))
    t.era=1;
}
for (const [era,chapter] of chapters.entries()) {
  for (const idea of chapter.ideas) technologies.push({...idea,era});
  for (const i of chapter.industries) {
    resources[i.material]={name:i.label,symbol:i.symbol,color:i.color,era};
    jobs.push({id:i.role,name:i.name,group:Object.keys(i.input).length?'craft':'gather',
      tech:i.tech,input:i.input,output:{[i.material]:i.rate},
      description:chapter.ideas.find(t=>t.id===i.tech)!.description});
    industryNodes.push({id:i.role,x:i.x,y:i.y},{id:i.material,x:i.x+(i.vertical?0:210),y:i.y+(i.vertical?200:0)});
  }
}
export const calendarSeconds=120;
technologies.push(
  {id:'astronomy',name:'Early astronomy',era:1,requires:['community'],project:'circle',milestones:{},
    description:'Watch the Sun rise between the stones and mark its changing position. The Stone circle guides land surveys (+25% travel speed). Keep a farmer working for two minutes to develop a seasonal calendar.'},
  {id:'calendar',name:'Seasonal calendar',era:1,requires:['astronomy','agriculture'],activity:{seasonWatch:calendarSeconds},milestones:{},
    description:'Farmers compare sunrise markers with the timing of sowing and harvest. Better planting dates give +20% base farm harvest before hand processing.'},
  {id:'milking',name:'Milking',era:1,requires:['animalkeeping'],activity:{dairyCare:300},milestones:{},description:'Each tended goat or cow supplies 0.12 extra food/s.'},
  {id:'shearing',name:'Shearing',era:1,requires:['herdmanagement','fibres'],activity:{sheepCare:300},milestones:{},description:'Each tended sheep provides 0.16 wool fibres/s. Weave fibres into clothing.'},
  {id:'saddles',name:'Saddles',era:2,requires:['herdmanagement','clothing'],activity:{horseCare:300},milestones:{},description:'One tended horse gives land expeditions +50% travel speed.'},
  {id:'combustion',name:'Combustion engines',era:8,requires:['factory','electricity'],milestones:{steel:500},description:'Trucks provide +100% porter capacity on paved roads.'},
  {id:'sailing',name:'Sailing',era:3,requires:['canoes','cordage','writing'],milestones:{cord:50},description:'Rig sails and record bearings. Survey a coast to launch overseas expeditions.'},
  {id:'navigation',name:'Ocean navigation',era:5,requires:['sailing','engineering'],milestones:{freight:150},description:'Cross the open ocean from surveyed islands and build merchant fleets.'},
  {id:'pack',name:'Pack hunting',era:0,requires:['tracking'],activity:{hunterTeam:90},milestones:{},description:'Three hunters learn coordinated drives. Groups of three or more hunters gain +30% base food output.'},
  {id:'brewing',name:'Brewing',era:1,requires:['preservation'],activity:{surplusTime:180},milestones:{},description:'Holding 250 food for three minutes reveals fermentation. Food storage increases by 600.'},
  {id:'alloys',name:'Refined metallurgy',era:3,requires:['casting'],activity:{smelterTeam:150},milestones:{},description:'Two smelters compare heats to unlock +50% base copper output.'},
  {id:'university',name:'Universities',era:5,requires:['academy'],project:'library',activity:{scholarTeam:480},milestones:{},description:'A research community gives scholars +100% base output.'},
  {id:'batteries',name:'Energy storage',era:8,requires:['electricity'],activity:{powerTime:180},milestones:{},description:'Hold 500 energy for three minutes. Solar arrays can replace coal. Energy storage capacity +200%.'}
);
export const chapterTitle=(era:number)=>chapters[era].title;
type Work={id:string;name:string;requires:string;after?:string;cost:Record<string,number>;effect:string};
export const works:Work[]=[
  {id:'granary',name:'Village granary',requires:'agriculture',cost:{wood:120,stone:80},
   effect:'Adds 800 storage to each stockpile.'},
  {id:'kiln',name:'Shaft furnace',requires:'smelting',cost:{stone:250,clay:120,copper:30},
   effect:'Smelters gain +50% base copper output for the same inputs.'},
  {id:'archive',name:'Hall of records',requires:'writing',cost:{wood:200,stone:300,tablets:60},
   effect:'At 25 residents, unlock a preferred job for new arrivals.'},
  {id:'square',name:'Civic square',requires:'stewards',after:'granary',cost:{stone:600,wood:350,bronze:120,tablets:100},
   effect:'Support 200 people. At 40 residents with bronze blades, earn your city charter.'},
  {id:'canals',name:'Field canals',requires:'irrigation',cost:{stone:250,wood:180,clay:70},effect:'Four more fertile plots.'},
  {id:'quarry',name:'Quarry',requires:'prospecting',cost:{wood:250,stone:120},effect:'Stone collectors gain +50% base stone output per level.'},
  {id:'workshop',name:'Workshop',requires:'smelting',cost:{wood:350,copper:50},effect:'Charcoal burners gain +50% base charcoal output per level.'},
  {id:'roads',name:'Road network',requires:'transport',cost:{iron:90,stone:600,freight:100},effect:'Support 1,000 people and unlock accounting with tablets. Carters gain +100% base freight output.'},
  {id:'market',name:'Market',requires:'transport',cost:{wood:300,freight:80,tablets:60},effect:'Exchange surplus materials using freight.'},
  {id:'school',name:'School',requires:'accounting',cost:{wood:240,tablets:150,stone:300},effect:'Unlock scholars. Professional practice speed +50% per level.'},
  {id:'mill',name:'Water mill',requires:'engineering',cost:{iron:180,wood:450,learning:120},effect:'Power mechanical workshops and increase harvests.'},
  {id:'engines',name:'Steam works',requires:'coalfields',cost:{parts:180,iron:250,coal:300},effect:'Power steel production and steam transport.'},
  {id:'grid',name:'Electrical grid',requires:'factory',cost:{steel:400,copper:250,parts:300,freight:500},effect:'Support 100 million people and store electricity for new industries.'},
  {id:'dam',name:'Hydroelectric dam',requires:'electricity',cost:{steel:260,stone:900,parts:300},effect:'Supply renewable power after generating 600 energy.'},
  {id:'network',name:'National data network',requires:'computing',cost:{circuits:240,steel:450,compute:300},effect:'Support 10 billion people and enable supply planning after 500 computation.'},
  {id:'observatory',name:'Orbital observatory',requires:'ai',cost:{circuits:500,steel:900,compute:800,energy:1200},effect:'Begin the space programme.'},
  {id:'library',name:'Great library',requires:'academy',cost:{stone:600,tablets:100,learning:120},effect:'Support 10,000 people and direct research for +50% practice in one profession.'},
  {id:'cathedral',name:'Great cathedral',requires:'mills',cost:{stone:1600,parts:90,wood:800},effect:'Bring towns together to support 100,000 people. Base stone output +100%.'},
  {id:'railway',name:'National railway',requires:'steam',cost:{steel:180,iron:300,coal:150},effect:'Support one million people. Base freight output +200%.'},
  {id:'launchpad',name:'Spaceport',requires:'modern',cost:{steel:600,parts:500,compute:300},effect:'Open the propellant industry.'},
  {id:'capsule',name:'First crewed launch',requires:'rocketry',cost:{fuel:300,circuits:100,steel:200},effect:'Complete the Earth campaign and begin orbital deliveries.'},
  {id:'outpost',name:'Mars expedition',requires:'orbit',cost:{cargo:160,food:5000,steel:400,fuel:200},effect:'Send a founding expedition with supplies for 100 settlers.'},
  {id:'ark',name:'Generation ship',requires:'terraform',cost:{cargo:600,compute:1500,steel:3000,fuel:1200},effect:'Send a self-sufficient settlement to another star.'},
];
for(const id of ['granary','quarry','workshop','canals','school']){
  const w=works.find(w=>w.id===id)!;
  works.push({...w,id:id+'2',name:w.name+' II',after:id,
    effect:'Repeat the original bonus. '+w.effect,
    cost:Object.fromEntries(Object.entries(w.cost).map(([k,n])=>[k,n*2]))});
}
const level=(g:Game,id:string)=>Number(built(g,id))+Number(built(g,id+'2'));
export const built=(g:Game,id:string)=>!!g.completed?.includes(id);
export const monuments=['circle','pyramids','aqueduct','library','grandCanal','cathedral','railway','dam','elevator','swarm'];
works.push(
  {id:'circle',name:'Stone circle',requires:'community',cost:{stone:240,wood:60},effect:'Unlock Early astronomy. Two minutes of farming then reveal the Seasonal calendar (+20% base harvest). Land surveys travel 25% faster.'},
  {id:'pyramids',name:'Great pyramids',requires:'casting',cost:{stone:1200,bronze:70,wood:160},effect:'Organised stone crews give builders +50% base speed.'},
  {id:'aqueduct',name:'Aqueduct',requires:'engineering',cost:{stone:800,clay:350},effect:'Irrigate 16 extra plots and give farmers beyond the plot limit 60% efficiency.'},
  {id:'grandCanal',name:'Grand canal',requires:'mills',after:'canals',cost:{stone:1400,parts:140,wood:520},effect:'Inland water settlements share free barge service, carrying 4 extra goods/s without porters.'},
  {id:'elevator',name:'Space elevator',requires:'orbit',cost:{steel:1200,parts:650,circuits:300,cargo:80},effect:'Lift orbital cargo with electricity instead of propellant. Flight crews gain +150% base cargo output.'},
  {id:'swarm',name:'Dyson swarm',requires:'terraform',cost:{cargo:950,steel:3600,circuits:1200,compute:2200},effect:'Collect 60 energy/s without fuel and power both off-world colonies continuously.'},
  {id:'council',name:'Council hall',requires:'stewards',cost:{tablets:45,wood:160,stone:100},effect:'Choose a settlement priority for food, industry or construction.'},
  {id:'treasury',name:'Treasury',requires:'accounting',cost:{stone:260,tablets:120,bronze:55},effect:'Protect resource reserves across production, trade and construction.'},
  {id:'guilds',name:'Guildhall',requires:'administration',cost:{wood:260,tablets:130,learning:80},effect:'Guilds can release staff when their inputs run out and recall them when supplies recover.'},
  {id:'office',name:'Trade office',requires:'administration',after:'market',cost:{tablets:140,freight:120,wood:260},effect:'Import up to a target stock and prepare expedition departures automatically.'},
  {id:'ministry',name:'Ministry of industry',requires:'electricity',cost:{steel:280,parts:160,learning:320},effect:'Delegate production methods by profession. Every five seconds, choose the highest output with supplies for 30 seconds.'},
);
export type Directive='food'|'industry'|'construction';
export type Civic={
  queue?:string[]; reserves?:Record<string,number>; focus?:Directive; research?:string;
  guilds?:boolean; automated?:string[]; importTarget?:number; surveys?:{id:string;team:number}[];
};
export const reserve=(g:Game,k:string)=>g.civic?.reserves?.[k]||0;
export const spendable=(g:Game,k:string)=>Math.max(0,(g.stock[k]||0)-reserve(g,k));
export const workName=(id:string)=>works.find(w=>w.id===id)?.name||id;
export const canReserve=(g:Game,k:string)=>Object.hasOwn(resources,k)&&
  (built(g,'treasury')||k==='food'&&built(g,'granary')&&g.tech.includes('stewards'));
export function validCivic(g:Game){
  const c=g.civic;
  if(c===undefined)return true;
  if(!c||typeof c!=='object'||Array.isArray(c))return false;
  const amount=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=1e11;
  const unique=(a:string[])=>Array.isArray(a)&&new Set(a).size===a.length;
  if(c.queue!==undefined&&(!unique(c.queue)||!g.tech.includes('administration')||
    c.queue.some(id=>id===g.work||!availableWorks(g).some(w=>w.id===id))))return false;
  if(c.reserves!==undefined&&(!c.reserves||typeof c.reserves!=='object'||Array.isArray(c.reserves)||
    !Object.entries(c.reserves).every(([k,n])=>canReserve(g,k)&&amount(n))))return false;
  if(c.focus!==undefined&&(!built(g,'council')||!['food','industry','construction'].includes(c.focus)))return false;
  if(c.research!==undefined&&(!built(g,'library')||!jobs.some(j=>j.id===c.research&&unlocked(g,j.tech)&&Object.keys(j.output).length)))return false;
  if(c.guilds!==undefined&&(!built(g,'guilds')||typeof c.guilds!=='boolean'))return false;
  if(c.importTarget!==undefined&&(!built(g,'office')||!amount(c.importTarget)))return false;
  if(c.automated!==undefined&&(!built(g,'ministry')||!unique(c.automated)||
    c.automated.some(role=>!methods.some(m=>m.role===role&&g.tech.includes(m.requires)))))return false;
  if(c.surveys!==undefined&&(!built(g,'office')||!Array.isArray(c.surveys)||c.surveys.length>16||
    !c.surveys.every(t=>t&&Number.isInteger(t.team)&&t.team>=2&&t.team<=6&&surveyRoutes(g).some(r=>r.id===t.id))||
    !unique(c.surveys.map(t=>t.id))))return false;
  return true;
}
export function policy(g:Game,patch:Partial<Civic>){
  const n={...g,civic:{...g.civic,...patch}};
  return validCivic(n)?n:g;
}
export function enqueue(g:Game,id:string){
  if(!g.tech.includes('administration')||!id||g.work===id)return g;
  if(!g.work&&!g.civic?.queue?.length)return chooseWork(g,id);
  return policy(g,{queue:[...(g.civic?.queue||[]),id]});
}
export function reorder(g:Game,id:string,move:'up'|'down'|'remove'){
  const queue=[...(g.civic?.queue||[])];
  const i=queue.indexOf(id);
  if(i<0)return g;
  queue.splice(i,1);
  if(move!=='remove')queue.splice(Math.max(0,i+(move==='up'?-1:1)),0,id);
  return policy(g,{queue});
}
function civicStep(g:Game){
  const c=g.civic;
  if(!c)return;
  const trip=c.surveys?.[0];
  if(trip){
    const sent=sendScouts(g,trip.id,trip.team);
    if(sent!==g){g.stock=sent.stock;g.trips=sent.trips;delete g.trip;c.surveys!.shift()}
  }
  if(!c.automated?.length)return;
  const budget:Record<string,number>={};
  for(const role of c.automated){
    const staff=g.workers[role]||0;
    if(!staff)continue;
    const effort=30*staff*(1+clothingBonus(g))*(role==='farmer'?1.2:1);
    const best=methods.filter(m=>m.role===role&&g.tech.includes(m.requires)&&
      Object.entries(m.input).every(([k,v])=>(budget[k]??spendable(g,k))>=v*effort))
      .sort((a,b)=>b.extra-a.extra)[0];
    if(best)(g.methods??={})[role]=best.id;
    else if(g.methods)delete g.methods[role];
    for(const [k,v] of Object.entries(jobInputs(g,role)))budget[k]=Math.max(0,(budget[k]??spendable(g,k))-v*effort);
  }
}

export function chronicle(g:Game){
  const rows:{at:number;label:string;art:string;kind:string}[]=[];
  const log=g.history||{};
  const add=(at:number|undefined,label:string,art:string,kind:string)=>rows.push({at:at??-1,label,art,kind});
  add(0,'The first camp','firewood','Settlement');
  let chapter=0;
  for(const id of g.tech){
    const t=technologies.find(t=>t.id===id);
    if(!t)continue;
    if(t.era>chapter){chapter=t.era;add(g.milestones?.[id],eras[chapter],'stars','Chapter')}
    add(g.milestones?.[id],t.name,id,'Discovery');
  }
  for(const id of g.completed||[])add(log['work/'+id],workName(id),id,monuments.includes(id)?'Monument':'Public work');
  for(const d of atlas(g)){
    if(g.surveyed?.includes(d.id))add(log['land/'+d.id],d.name,d.art,'Survey');
    const c=g.camps?.[d.id];
    if(c)for(let i=0;i<=c.tier;i++)add(log['camp/'+d.id+'/'+i],d.name+' · '+campNames[i],d.art,'Settlement');
  }
  for(const [key,at] of Object.entries(log))if(key.startsWith('people/'))
    add(at,Number(key.slice(7)).toLocaleString('en')+' residents','population','Settlement');
  return rows.sort((a,b)=>b.at-a.at);
}

export function availableWorks(g:Game) {
  return works.filter(w=>g.tech.includes(w.requires)&&(!w.after||built(g,w.after))&&!built(g,w.id));
}
export function chooseWork(g:Game,id:string) {
  if(id && !availableWorks(g).some(w=>w.id===id))return g;
  const next={...g,work:id,priority:undefined};
  if(g.civic?.queue?.includes(id))next.civic={...g.civic,queue:g.civic.queue.filter(x=>x!==id)};
  return next;
}
export const builderUpgrades:Record<string,number>={
  stoneaxes:.25, woodworking:.25, bronzeBlades:.5, engineering:1, steam:2, electricity:3, ai:5
};
export const builderSpeed=(g:Game)=>g.tech.reduce((n,id)=>n+(builderUpgrades[id]||0),1)+(built(g,'pyramids')?.5:0)+(g.civic?.focus==='construction'?.5:0);
export const labourCost=(w:Work)=>3*Object.values(w.cost).reduce((a,b)=>a+b,0);

// The least supplied fraction records completed labour. Old saves may have
// prepaid some inputs beyond this point. Credit them before taking more.
export function workFraction(g:Game,w:Work){
  const paid=g.delivered?.[w.id];
  return Math.min(...Object.entries(w.cost).map(([k,c])=>(paid?.[k]||0)/c));
}
export type BuildTask='shelters'|'upgrades'|'enclosures'|'project';
export type BuildRule={weight:0|1|2|4;mode?:'total'|'spare';target?:number};
const constructionTech:Record<BuildTask,string>={
  shelters:'sheltermaking',upgrades:'dwellings',enclosures:'animalkeeping',project:'agriculture'
};
const taskIds=Object.keys(constructionTech) as BuildTask[];
export function buildRule(g:Game,id:BuildTask):BuildRule{
  return g.construction?.[id]??{weight:id==='shelters'||id==='project'?2:0};
}
function validRule(g:Game,id:BuildTask,r:BuildRule){
  if(!Object.hasOwn(constructionTech,id)||!r||![0,1,2,4].includes(r.weight))return false;
  if(!r.mode)return r.mode===undefined&&r.target===undefined;
  return id!=='project'&&g.tech.includes('stewards')&&
    (r.mode==='total'||r.mode==='spare'&&id!=='upgrades')&&
    typeof r.target==='number'&&Number.isInteger(r.target)&&r.target>=0&&r.target<=10000000000;
}
export function setBuildRule(g:Game,id:BuildTask,r:BuildRule):Game{
  if(!g.tech.includes(constructionTech[id])||!validRule(g,id,r))return g;
  return {...g,construction:{...g.construction,[id]:{...r}}};
}

type BuildRow={
  id:BuildTask;name:string;rule:BuildRule;count:number;fraction:number;
  cost:Record<string,number>;labour:number;limit:number;share:number;done:number;short:string[];
};
export function buildRows(g:Game):BuildRow[]{
  const rows:BuildRow[]=[];
  const work=g.work?works.find(w=>w.id===g.work):undefined;
  for(const id of taskIds){
    if(!g.tech.includes(constructionTech[id])&&!(id==='project'&&work))continue;
    const rule=buildRule(g,id);
    let count=0,fraction=0,labour=100,limit=Infinity,name:string,cost:Record<string,number>;
    if(id==='shelters'){
      name='Shelters';cost={wood:20,preparedhides:10};count=g.shelters||0;fraction=g.shelterProgress||0;
      if(rule.mode==='spare')limit=Math.ceil((rule.target!+g.population-housing(g))/shelterBeds(g));
    }else if(id==='upgrades'){
      name='Housing upgrades';cost={wood:30,clay:20,fibres:10};count=g.upgradedShelters||0;fraction=g.dwellingProgress||0;
      limit=(g.shelters||0)-count;
    }else if(id==='enclosures'){
      name='Enclosures';cost={wood:20,cord:10};count=g.herd?.enclosures||0;fraction=g.herd?.enclosureProgress||0;
      if(rule.mode==='spare')limit=Math.ceil((rule.target!+headCount(g))/8)-count;
    }else{
      name=work?.name||'Public works';cost=work?.cost||{};labour=work?labourCost(work):1;
      fraction=work?workFraction(g,work):0;limit=work?1:0;
    }
    if(rule.mode==='total')limit=Math.min(limit,rule.target!-count);
    rows.push({id,name,rule,count,fraction,cost,labour,limit:Math.max(0,(limit-fraction)*labour),share:0,done:0,short:[]});
  }
  return rows;
}

// Advance all active tasks in proportion to their weights until a material,
// target or prepaid balance runs out. No task gets first pick of shared timber.
function construct(g:Game,dt:number,fed:boolean,blocked?:string[]){
  const builders=g.workers.builder||0;
  if(!builders&&!g.work)return;
  const rows=buildRows(g);
  const project=rows.find(r=>r.id==='project');
  const speed=builderSpeed(g);
  let budget=fed?builders*speed*dt:0;
  const reassign=g.tech.includes('administration');
  const active=rows.filter(r=>r.rule.weight&&r.limit>1e-9);
  const weights=active.reduce((n,r)=>n+r.rule.weight,0);
  const paid=g.work?g.delivered?.[g.work]:undefined;
  const credit=(r:BuildRow,k:string)=>r.id==='project'?Math.max(0,(paid?.[k]||0)-r.fraction*r.cost[k]):0;
  for(const r of active)r.share=builders*r.rule.weight/weights;
  const stock:Record<string,number>={};
  const left=(k:string)=>stock[k]??spendable(g,k);
  // Each pass exhausts a budget, a task, an input or a prepaid balance.
  while(budget>1e-9){
    const demand:Record<string,number>={};
    let span=Infinity,totalWeight=0;
    const running=active.filter(r=>{
      const cap=reassign?r.limit:Math.min(r.limit,r.share*speed*dt);
      if(cap-r.done<1e-9)return false;
      r.short=Object.keys(r.cost).filter(k=>left(k)<=1e-10&&credit(r,k)-r.done*r.cost[k]/r.labour<=1e-10);
      if(r.short.length)return false;
      const weight=r.rule.weight;
      totalWeight+=weight;
      span=Math.min(span,(cap-r.done)/weight);
      for(const [k,c] of Object.entries(r.cost)){
        const unit=c/r.labour,prepaid=credit(r,k)-r.done*unit;
        if(prepaid>1e-10)span=Math.min(span,prepaid/(unit*weight));
        else demand[k]=(demand[k]||0)+unit*weight;
      }
      return true;
    });
    if(!totalWeight)break;
    span=Math.min(span,budget/totalWeight);
    for(const [k,rate] of Object.entries(demand))span=Math.min(span,left(k)/rate);
    if(!(span>0))break;
    for(const [k,rate] of Object.entries(demand))stock[k]=Math.max(0,left(k)-span*rate);
    for(const r of running)r.done+=span*r.rule.weight;
    budget-=span*totalWeight;
  }
  if(builders&&active.length&&(!fed||active.some(r=>r.short.length)))blocked?.push('builder');
  for(const r of rows){
    if(r.id==='project'||!r.done)continue;
    for(const [k,c] of Object.entries(r.cost))g.stock[k]=Math.max(0,g.stock[k]-c*r.done/r.labour);
    const progress=r.fraction+r.done/r.labour;
    const built=Math.floor(progress+1e-9),partial=Math.max(0,progress-built);
    if(r.id==='shelters'){
      g.shelters=r.count+built;g.shelterProgress=partial;
      g.activity??={};
      g.activity.shelterbuilder=(g.activity.shelterbuilder||0)+r.done/speed*(1+.5*level(g,'school'));
    }else if(r.id==='enclosures'){
      g.herd!.enclosures=r.count+built;g.herd!.enclosureProgress=partial;
    }else{
      g.upgradedShelters=r.count+built;g.dwellingProgress=partial;
    }
    g.activity??={};
    g.activity.builder=(g.activity.builder||0)+r.done/speed;
  }
  const status=project&&g.work?deliver(g,dt,fed,project):undefined;
  return {rows,status,fed};
}

function deliver(g:Game,dt:number,fed:boolean,row:BuildRow){
  const work=works.find(w=>w.id===g.work)!;
  const current=row.fraction,total=row.labour,short=row.short;
  const builders=row.share;
  const speed=builderSpeed(g)*builders;
  const paid=((g.delivered??={})[work.id]??={});
  const costs=Object.entries(work.cost);
  const next=row.limit-row.done<1e-8?1:current+row.done/total;
  const used:Record<string,number>={};
  if(next>current){
    for(const [k,c] of costs){
      const prior=paid[k]||0;
      paid[k]=Math.max(prior,next*c);
      used[k]=(paid[k]-prior)/dt;
      g.stock[k]=Math.max(0,g.stock[k]-(paid[k]-prior));
    }
    g.activity??={};
    g.activity.builder=(g.activity.builder||0)+(next-current)*total/builderSpeed(g);
  }
  const rate=(next-current)*total/dt;
  const remaining=(1-current)*total;
  const status={short,total,builders,speed,rate,fed,used,
    percent:Math.floor(100*current+1e-8),
    efficiency:speed?Math.min(100,Math.round(100*rate/Math.min(speed,remaining/dt||speed))):0,
    eta:remaining===0?0:rate>0?Math.ceil(remaining/rate-1e-8):null};
  if(next===1){
    if(work.id==='outpost'||work.id==='ark'){
      let free=idlePeople(g);
      if(free<100&&g.fallback&&g.loan){
        const release=Math.min(100-free,g.loan,g.workers[g.fallback]||0);
        if(release){g.workers[g.fallback]-=release;g.loan-=release;free+=release}
      }
      if(free<100||g.population<105)return status;
      g.population-=100;
    }
    (g.completed??=[]).push(work.id);
    (g.history??={})['work/'+work.id]=g.time+dt;
    g.work=g.civic?.queue?.shift()||'';
    delete g.priority;
  }
  return status;
}
export function workStatus(g:Game){
  if(!g.work)return;
  const n=structuredClone(g);
  n.paused=false;
  return step(n,1)?.status;
}
export function crewPreview(g:Game){
  if(!g.workers.builder)return buildRows(g);
  const n=structuredClone(g);
  n.paused=false;
  return step(n,1)?.rows??buildRows(g);
}
export const methods:{id:string;role:string;name:string;requires:string;input:Record<string,number>;extra:number}[]=[
  {id:'woven',role:'tanner',name:'Woven textiles',requires:'shearing',input:{fibres:.45},extra:.25},
  {id:'terraces',role:'farmer',name:'Terrace farming',requires:'irrigation',input:{stone:.08},extra:.8},
  {id:'millFarm',role:'farmer',name:'Waterwheel irrigation',requires:'mills',input:{parts:.008},extra:3},
  {id:'steamPlough',role:'farmer',name:'Steam ploughs',requires:'steam',input:{coal:.03},extra:12},
  {id:'tractors',role:'farmer',name:'Tractors',requires:'factory',input:{parts:.012,coal:.04},extra:35},
  {id:'hydro',role:'farmer',name:'Hydroponics',requires:'computing',input:{energy:.25},extra:90},
  {id:'robots',role:'farmer',name:'Autonomous farms',requires:'ai',input:{energy:.45,compute:.01},extra:245},
  {id:'skids',role:'woodcutter',name:'Log skidding',requires:'cordage',input:{cord:.035},extra:.45},
  {id:'sawmill',role:'woodcutter',name:'Water-powered saws',requires:'mills',input:{iron:.018},extra:1.25},
  {id:'logging',role:'woodcutter',name:'Mechanical logging',requires:'factory',input:{parts:.02,coal:.06},extra:3},
  {id:'wedges',role:'knapper',name:'Wedge splitting',requires:'chisels',input:{copper:.012},extra:.85},
  {id:'shoring',role:'miner',name:'Timber shafts',requires:'deepMining',input:{wood:.055},extra:1},
  {id:'drills',role:'miner',name:'Powered drills',requires:'electricity',input:{energy:.16,parts:.018},extra:3},
  {id:'moulds',role:'founder',name:'Clay mould casting',requires:'bronzeBlades',input:{copper:.135,tin:.045,charcoal:.05,clay:.09},extra:.75},
  {id:'stamps',role:'scribe',name:'Stamped tablets',requires:'stewards',input:{clay:.18,bronze:.008},extra:1},
  {id:'press',role:'scribe',name:'Mechanical presses',requires:'printing',input:{clay:.32,parts:.02},extra:3},
  {id:'coke',role:'smith',name:'Coke blast furnaces',requires:'coalfields',input:{ore:.4,coal:.18},extra:.65},
  {id:'furnace',role:'steelworker',name:'Electric arc furnaces',requires:'electricity',input:{iron:.12,energy:.28,freight:.065},extra:.9},
  {id:'assembly',role:'technician',name:'Automated assembly',requires:'computing',input:{energy:.55,copper:.1,parts:.08,steel:.025},extra:1},
  {id:'solar',role:'generator',name:'Solar arrays',requires:'batteries',input:{parts:.018},extra:0.5},
  {id:'fission',role:'generator',name:'Nuclear reactors',requires:'ai',input:{steel:.04,freight:.08},extra:5},
  {id:'electric',role:'smith',name:'Electric furnaces',requires:'electricity',input:{ore:.45,energy:.2},extra:1.5},
  {id:'rail',role:'carter',name:'Rail freight',requires:'steam',input:{coal:.12},extra:4},
];
export function methodUnlocks(tech:string){
  return methods.filter(m=>m.requires===tech)
    .map(m=>jobs.find(j=>j.id===m.role)!.name+' · '+m.name);
}

export function methodFor(g:Game,role:string){
  const id=g.methods?.[role];
  return id?methods.find(m=>m.id===id&&m.role===role&&g.tech.includes(m.requires)):undefined;
}
export function chooseMethod(g:Game,role:string,id:string){
  if((g.methods?.[role]||'')===id)return g;
  const next={...g.methods};
  if(!id)delete next[role];
  else if(methods.some(m=>m.role===role&&m.id===id&&g.tech.includes(m.requires)))next[role]=id;
  else return g;
  const orders=g.orders?{...g.orders}:undefined;
  if(orders?.[role]?.minimum)orders[role]={...orders[role],minimum:0};
  return {...g,methods:next,orders};
}

const districts:[string,number][]=[['network',10_000_000_000],['grid',100_000_000],['railway',1_000_000],
  ['cathedral',100_000],['library',10_000],['roads',1000],['square',200]];
export const districtSize=(g:Game)=>districts.find(([id])=>built(g,id))?.[1]||0;
export function experimentHint(g:Game){
  for(const t of technologies){
    if(g.tech.includes(t.id)||!t.requires.every(id=>g.tech.includes(id)))continue;
    for(const [key,seconds] of Object.entries(t.activity||{})){
      const done=g.activity?.[key]||0;
      if(done<seconds&&done>=seconds*.1){
        const role=key.replace(/Team$/,'');
        const profession=role==='shelterbuilder'?'Shelter construction':jobs.find(j=>j.id===role)?.name;
        const hint=key==='seasonWatch'?'Keep a farmer working to match the sunrise markers to the growing season.':
          key==='dairyCare'?'Keep tending goats or cattle to discover milking.':
          key==='sheepCare'?'Tend sheep to learn shearing.':
          key==='horseCare'?'Tend horses to develop saddles.':
          key==='surplusTime'?'Stored grain is beginning to ferment. Keep 250 food in reserve.':
          key==='powerTime'?'Engineers are testing storage. Keep 500 energy in reserve.':
          key==='farmerTeam'?'Farmers are experimenting with planting patterns. Keep three together.':
          profession?(key.endsWith('Team')?'Keep '+teamSize[role]+' working together in '+profession+'.':profession+' practice is revealing new techniques.'):'';
        if(hint)return hint+' '+Math.floor(100*done/seconds)+'%';
      }
    }
  }
  return '';
}
export const tasks=['solar','ice','oxygen','crops','construction','science'] as const;
type Task=typeof tasks[number];
export type Colony={shielded?:boolean;terraformed?:boolean;people:number;crew:Record<Task,number>;water:number;air:number;food:number;habitats:number;research:number;imports:boolean};
export const newColony=():Colony=>({people:100,crew:{solar:0,ice:0,oxygen:0,crops:0,construction:0,science:0},
  water:200,air:200,food:200,habitats:0,research:0,imports:false});
export const availableCrew=(c:Colony)=>c.people-tasks.reduce((n,k)=>n+c.crew[k],0);
export function changeCrew(c:Colony,k:Task,n:number){
  if(!Number.isInteger(n)||n<0||n>c.crew[k]+availableCrew(c))return c;
  return {...c,crew:{...c.crew,[k]:n}};
}
export function developColony(c:Colony):Colony{
  if(c.terraformed)return c;
  if(!c.shielded)return c.research>=50&&c.habitats>=3?{...c,shielded:true}:c;
  return c.research>=250&&c.habitats>=10?{...c,terraformed:true}:c;
}
export function colonyRates(c:Colony,swarm=false){
  const w=c.crew;
  const demand=c.people*(c.shielded ? .05 : .1)+(c.people-w.solar-availableCrew(c))*.4;
  const power=swarm?1:Math.min(1,w.solar*3/demand);
  const water=power*(w.ice*.25-w.crops*.08-w.oxygen*.06)-c.people*(c.terraformed ? .002 : .004);
  const air=power*w.oxygen*.14-c.people*(c.terraformed ? .0075 : .015);
  const food=power*w.crops*.12-c.people*.018;
  return {power,water,air,food,independent:power===1&&water>=0&&air>=0&&food>=0&&!c.imports};
}
function colonyStep(g:Game,c:Colony,dt:number,mars:boolean){
  const r=colonyRates(c,built(g,'swarm'));
  const shipment=mars&&c.imports?Math.min(spendable(g,'cargo'),.08*dt):0;
  if(shipment)g.stock.cargo-=shipment;
  for(const k of ['water','air','food'] as const){
    const net=k!=='water'&&c.water===0?-c.people*.02:r[k];
    c[k]=Math.min(10*c.people,Math.max(0,c[k]+net*dt+shipment*25));
  }
  if(Math.min(c.water,c.air,c.food)<=0)return;
  if(mars&&r.independent){
    g.activity??={};
    g.activity.independence=(g.activity.independence||0)+dt;
  }
  c.habitats+=c.crew.construction*r.power*dt/300;
  c.research+=c.crew.science*r.power*dt/60;
  const cap=Math.min(10000,100+Math.floor(c.habitats)*5);
  if(r.independent&&c.people<cap&&Math.floor(g.time/20)<Math.floor((g.time+dt)/20))c.people++;
}
function validColony(c:Colony){
  const whole=(v:number)=>Number.isInteger(v)&&v>=0;
  return !!c&&!!c.crew&&(c.shielded===undefined||typeof c.shielded==='boolean')&&
    (c.terraformed===undefined||typeof c.terraformed==='boolean')&&whole(c.people)&&c.people>=100&&c.people<=10000&&tasks.every(k=>whole(c.crew[k]))&&availableCrew(c)>=0&&
    [c.water,c.air,c.food,c.habitats,c.research].every(v=>Number.isFinite(v)&&v>=0)&&typeof c.imports==='boolean';
}
export function currentTask(g:Game){
  const tasks:[string,string][]=[
    ['seeds','Gather wild grain and look for fresh water.'],
    ['agriculture','Keep gathering to cultivate the first fields.'],
    ['fire','Collect wood and stone to learn to control fire.'],
    ['clayworking',found(g,'river')?'Hunt near the river or scout the riverbank for clay.':'Hunt for a river or send scouts to follow the riverbed.'],
    ['pottery','Assign a clay digger to supply the first potters.'],
    ['stonepoints','Collect stone to shape your first blades.'],
    ['knives','Hunt for hides to learn hide preparation.'],
    ['clothing','Have hide workers prepare hides for clothing.'],
    ['community','Keep potters supplied with heat and clay, and leather workers with prepared hides.'],
    ['stoneaxes','Keep a wood gatherer working and collect stone.'],
    ['prospecting','Keep collecting stone to identify ores.'],
    ['pits','Supply a hearth keeper with wood to experiment with charcoal.'],
    ['smelting','Supply a miner and a charcoal burner to start smelting.'],
    ['selection','Work the fields to select better seed.'],
    ['irrigation',found(g,'river')?'Gather clay and keep farmers working to irrigate fields.':'Hunt for a river or send scouts to follow the riverbed.'],
    ['tinwashing','Keep miners and copper smelters working to discover new metals.'],
    ['casting','Wash tin and smelt copper for bronze casting.'],
    ['preservation','Make jars and practise farming to preserve grain.'],
    ['writing','Cast bronze and fire pottery to develop writing.'],
    ['stewards','Assign scribes and complete the Hall of records under Public works.'],
    ['bronzeBlades','Keep casting bronze to improve farm tools.'],
    ['city',built(g,'granary')?'Complete the Civic square and grow your settlement.':'Build a Village granary to supply the Civic square.'],
  ];
  if(g.tech.includes('city'))return;
  const next=tasks.find(([id])=>!g.tech.includes(id));
  if(!next)return;
  const [id,text]=next;
  const tech=technologies.find(t=>t.id===id)!;
  const goals:{label:string;value:number;target:number}[]=[];
  function add(label:string,value:number,target:number){
    goals.push({label,value:Math.min(target,Math.floor(value)),target});
  }
  if(id==='seeds'){
    for(const group of ['Wild grains','Fresh water']){
      add(group,Number(compendium.some(e=>e.group===group&&found(g,e.id))),1);
    }
  }
  if(id==='clayworking'||id==='irrigation')add('River',Number(found(g,'river')),1);
  if(id==='clayworking')add('Clay deposit',Number(found(g,'claydeposit')),1);
  for(const [k,n] of Object.entries(tech.milestones))add(resources[k]?.name||k,discoveryProgress(g,k),n);
  for(const [k,n] of Object.entries(tech.activity||{}))add((jobs.find(j=>j.id===k)?.name||k)+' · worker-seconds',g.activity?.[k]||0,n);
  if(tech.minPeople)add('Residents',g.population,tech.minPeople);
  if(tech.project)add(works.find(w=>w.id===tech.project)!.name,Number(built(g,tech.project)),1);
  return {text,goals};
}

export function nextGoal(g:Game){
  const has=(id:string)=>g.tech.includes(id);
  if(has('stars'))return 'Interstellar settlement founded. Sustain both colonies and keep developing Earth.';
  if(has('terraform'))return 'Leave 100 people free and build the generation ship. Research teams on Mars improve computation on Earth.';
  if(has('mars'))return 'Balance power, water, air and food on Mars with imports off for five productive minutes.';
  if(has('orbit'))return 'Earth campaign complete. Staff flight crews and supply the Mars expedition. Reserve 100 unassigned people for departure.';
  if(has('rocketry'))return 'Assign fuel engineers and complete the first crewed launch.';
  if(has('modern'))return 'Observatory online. Build a spaceport to unlock rocket fuel.';
  if(has('ai'))return 'Build the orbital observatory and generate 1,200 computation.';
  if(has('computing'))return 'Power programmers, build a national data network and generate 500 computation.';
  if(has('electronics'))return 'Supply technicians with energy, copper and parts to make 120 circuits.';
  if(has('electricity'))return 'Generate 1,200 energy and 1,000 scholarship to develop electronics.';
  if(has('factory'))return 'Build an electrical grid using steel, copper, parts and freight.';
  if(has('steam'))return 'Produce 160 steel. Run two steelworkers together for four productive minutes.';
  if(has('coalfields'))return 'Produce 400 coal and build steam works. Carters must supply freight.';
  if(has('printing'))return 'Produce 600 scholarship to survey the coalfields.';
  if(has('mills'))return 'Produce 240 parts and 500 tablets, and accumulate 240 scholarship.';
  if(has('engineering'))return 'Build a water mill to mechanise agriculture and unlock millwrights.';
  if(has('academy'))return 'Produce 100 scholarship and 200 iron. Run two scholars together for three productive minutes.';
  if(has('accounting'))return 'Build a school to train scholars.';
  if(has('transport'))return 'Produce 100 freight and 300 tablets. Build roads to organise trade and accounting.';
  if(has('ironworking'))return 'Make 60 iron and collect 500 timber to build carts.';
  if(has('city'))return 'Build a shaft furnace, cast 150 bronze and run three miners together for two productive minutes.';
  return currentTask(g)?.text||'Keep exploring the valley.';
}

export type Order={count:number;percent?:boolean;ceiling?:number;minimum?:number};
export const luxuries=['gold','silver','spices'];
export const exportCost=(good:string)=>good==='gold' ? .25 : good==='silver' ? .5 : good==='spices' ? 1 : 3;
export const tradeGoods=['wood','stone','clay','charcoal','ore'];
export function setOrder(g:Game,id:string,order:Order):Game{
  if(!g.tech.includes('census')||!visibleConcepts(g).has(id)||!jobs.some(j=>j.id===id))return g;
  const orders={...g.orders};
  if(order.count||order.ceiling||order.minimum) orders[id]=order;
  else delete orders[id];
  const next={...g,orders};
  return validSave(next)?next:g;
}
function planLabour(g:Game){
  if(!g.tech.includes('census')||(!g.orders&&!g.planning&&!g.fallback))return;
  const targets=new Map<string,number>();
  const visible=visibleConcepts(g);
  let free=idlePeople(g);
  // Reclaim only the workers temporarily lent to the fallback profession.
  if(g.loan&&g.fallback){
    const n=Math.min(g.loan,g.workers[g.fallback]||0);
    g.workers[g.fallback]-=n;free+=n;g.loan=0;
  }
  for(const [id,o] of Object.entries(g.orders||{})){
    if(!visible.has(id))continue;
    const j=jobs.find(j=>j.id===id)!;
    const product=Object.keys(j.output)[0],input=Object.keys(jobInputs(g,id))[0];
    const ceiling=o.ceiling||0;
    const full=ceiling>0 && g.stock[product]>=ceiling*(g.resting?.[id] ? .8 : 1);
    if(ceiling)(g.resting??={})[id]=full;
    const missing=g.civic?.guilds&&o.count>0&&Object.entries(jobInputs(g,id)).some(([k,v])=>spendable(g,k)<v);
    const stop=missing||full||!!(o.minimum&&input&&g.stock[input]<o.minimum);
    const target=o.percent?Math.floor(g.population*o.count/100):o.count;
    if(stop||o.count>0){
      const wanted=stop?0:target;
      targets.set(id,wanted);
      if(g.workers[id]>wanted){free+=g.workers[id]-wanted;g.workers[id]=wanted}
    }
  }
  if(g.planning&&g.tech.includes('ai')&&g.work){
    const w=works.find(w=>w.id===g.work)!;
    const visited=new Set<string>();
    const supply=(k:string,need:number)=>{
      if(spendable(g,k)>=need)return;
      const maker=jobs.find(j=>j.output[k]&&visible.has(j.id));
      if(!maker||targets.has(maker.id)||visited.has(maker.id))return;
      visited.add(maker.id);
      for(const input of Object.keys(jobInputs(g,maker.id)))supply(input,10);
      targets.set(maker.id,1);
    };
    for(const [k,total] of Object.entries(w.cost))supply(k,total-(g.delivered?.[w.id]?.[k]||0));
  }
  for(const [id,target] of targets){
    const n=Math.max(0,Math.min(free,target-(g.workers[id]||0)));
    if(n){g.workers[id]=(g.workers[id]||0)+n;free-=n}
  }
  if(g.fallback&&free&&!targets.has(g.fallback)){
    g.workers[g.fallback]=(g.workers[g.fallback]||0)+free;g.loan=free;
  }
}
function exchange(g:Game,dt:number){
  if(!g.trade||!built(g,'market'))return;
  const {from,to,reserve}=g.trade;
  const price=exportCost(from);
  const n=Math.max(0,Math.min(dt,Math.min(spendable(g,from),g.stock[from]-reserve)/price,spendable(g,'freight')*10,
    Math.min(capacity(g,to),g.civic?.importTarget||Infinity)-g.stock[to]));
  if(n){g.activity??={};g.activity.trading=(g.activity.trading||0)+n*4}
  g.stock[from]-=price*n;g.stock.freight=Math.max(0,g.stock.freight-n*.1);g.stock[to]+=n;
}
function validPolicy(g:Game){
  const role=(id:string)=>legacyRole(g,id)||jobs.some(j=>j.id===id&&unlocked(g,j.tech));
  const integer=(n:number)=>Number.isInteger(n)&&n>=0&&n<=100_000_000_000;
  if(g.planning!==undefined&&(typeof g.planning!=='boolean'||!g.tech.includes('ai')))return false;
  if(g.loan!==undefined&&!integer(g.loan))return false;
  if(g.fallback&&(!g.tech.includes('administration')||!role(g.fallback)))return false;
  if(g.resting&&(!Object.values(g.resting).every(v=>typeof v==='boolean')||typeof g.resting!=='object'))return false;
  if(g.trade&&(!built(g,'market')||![...tradeGoods,...luxuries].includes(g.trade.from)||!tradeGoods.includes(g.trade.to)||g.trade.from===g.trade.to||!integer(g.trade.reserve)))return false;
  if(g.orders===undefined)return true;
  return g.tech.includes('census')&&!!g.orders&&typeof g.orders==='object'&&!Array.isArray(g.orders)&&
    Object.entries(g.orders).every(([id,o])=>role(id)&&o&&integer(o.count)&&
      (!o.percent||(o.percent===true&&g.tech.includes('bureaucracy')&&o.count<=100))&&
      (!o.ceiling||(integer(o.ceiling)&&g.tech.includes('accounting')))&&
      (!o.minimum||(integer(o.minimum)&&g.tech.includes('computing'))));
}

export const initialState = (): Game => ({
  version: 1,
  settings:{showHuntingGuide:true,subsistence:true},
  discoveries: [],
  construction:{},
  geography:2,
  worldSeed:Math.floor(Math.random()*4294967296),
  randomSeed: Date.now() >>> 0,
  exploration: { gatherer: 0, hunter: 0 },
  stock: Object.fromEntries(Object.keys(resources).map((k) => [k, 0])),
  produced: Object.fromEntries(Object.keys(resources).map((k) => [k, 0])),
  workers: {},
  population: 5,
  tech: [],
  buildings: { home: 0, warehouse: 0 },
  time: 0,
  savedAt: Date.now(),
  paused: true,
});
export function validSave(value: unknown): value is Game {
  if (!value || typeof value !== 'object') return false;
  const g = value as Game;
  const count = (n: unknown) =>
    typeof n === 'number' && Number.isFinite(n) && n >= 0;
  return (
    [g.naturalProgress,g.migrationProgress].every(n=>n===undefined||(count(n)&&n<1)) &&
    g.version === 1 && (g.geography===undefined||g.geography===2) &&
    Array.isArray(g.tech) &&
    (g.construction===undefined||!!g.construction&&typeof g.construction==='object'&&!Array.isArray(g.construction)&&
      Object.entries(g.construction).every(([id,r])=>validRule(g,id as BuildTask,r))) &&
    (g.methods===undefined||!!g.methods&&typeof g.methods==='object'&&!Array.isArray(g.methods)&&Object.keys(g.methods).every(k=>!!methodFor(g,k))) &&
    (g.mars===undefined||g.tech.includes('mars')&&validColony(g.mars)) &&
    (g.stars===undefined||g.tech.includes('stars')&&validColony(g.stars)) &&
    (g.completed===undefined || (Array.isArray(g.completed) && new Set(g.completed).size===g.completed.length &&
      g.completed.every(id=>works.some(w=>w.id===id)))) &&
    (g.delivered===undefined || (!!g.delivered && typeof g.delivered==='object' && !Array.isArray(g.delivered) &&
      Object.entries(g.delivered).every(([id,paid])=>{
        const w=works.find(w=>w.id===id);
        return w && paid && typeof paid==='object' && !Array.isArray(paid) &&
          Object.entries(paid).every(([k,v])=>Object.hasOwn(w.cost,k)&&count(v)&&v<=w.cost[k]);
      }))) &&
    (g.legacyStorage === undefined || (count(g.legacyStorage) && Number.isInteger(g.legacyStorage))) &&
    (g.abundance === undefined || (!!g.abundance && typeof g.abundance === 'object' &&
      !Array.isArray(g.abundance) && Object.entries(g.abundance).every(([id,n]) =>
        Object.hasOwn(habitats,id) && count(n) && n<=1))) &&
    (g.upgradedShelters === undefined ||
      (count(g.upgradedShelters) &&
        Number.isInteger(g.upgradedShelters) &&
        g.upgradedShelters <= (g.shelters || 0))) &&
    (g.dwellingProgress === undefined ||
      (count(g.dwellingProgress) && g.dwellingProgress < 1)) &&
    (g.activity === undefined ||
      (!!g.activity &&
        typeof g.activity === 'object' &&
        !Array.isArray(g.activity) &&
        Object.values(g.activity).every(count))) &&
    [g.fields,g.breeding].every((m,i)=>m===undefined||!!m&&typeof m==='object'&&!Array.isArray(m)&&
      Object.entries(m).every(([k,v])=>[0,1,2,4].includes(v)&&(i?livestock.some(a=>a.id===k):crops.some(a=>a.id===k)))) &&
    (g.herd === undefined ||
      (!!g.herd &&
        count(g.herd.goats) &&
        count(g.herd.establishment) &&
        g.herd.establishment <= 1 &&
        count(g.herd.enclosures) &&
        Number.isInteger(g.herd.enclosures) &&
        count(g.herd.enclosureProgress) &&
        g.herd.enclosureProgress < 1 &&
        (g.herd.other===undefined||!!g.herd.other&&typeof g.herd.other==='object'&&!Array.isArray(g.herd.other)&&
          Object.entries(g.herd.other).every(([id,n])=>id!=='goats'&&livestock.some(a=>a.id===id)&&count(n))) &&
        (g.herd.target===undefined||livestock.some(a=>a.id===g.herd!.target)) &&
        headCount(g) <= g.herd.enclosures * 8+1e-8)) &&
    (g.shelters === undefined ||
      (count(g.shelters) && Number.isInteger(g.shelters))) &&
    (g.shelterProgress === undefined ||
      (count(g.shelterProgress) && g.shelterProgress < 1)) &&
    (g.discoveries === undefined ||
      (Array.isArray(g.discoveries) &&
        g.discoveries.every((id) => compendium.some((e) => e.id === id)))) &&
    (g.randomSeed === undefined ||
      (Number.isInteger(g.randomSeed) &&
        g.randomSeed >= 0 &&
        g.randomSeed <= 4294967295)) &&
    (g.exploration === undefined ||
      (!!g.exploration &&
        count(g.exploration.gatherer) &&
        count(g.exploration.hunter))) &&
    (g.settings === undefined ||
      (g.settings !== null &&
        typeof g.settings.showHuntingGuide === 'boolean' &&
        (g.settings.subsistence === undefined || typeof g.settings.subsistence === 'boolean'))) &&
    (g.produced === undefined ||
      (!!g.produced &&
        typeof g.produced === 'object' &&
        Object.values(g.produced).every(count))) &&
    count(g.population) &&
    Number.isInteger(g.population) &&
    g.population >= 5 &&
    g.population <= 10_000_000_000 &&
    typeof g.paused === 'boolean' &&
    count(g.time) &&
    count(g.savedAt) &&
    !!g.stock &&
    Object.keys(resources).every(
      (k) =>
        ([
          'preparedhides',
          ...industryNodes.map(n=>n.id),...luxuries,
          'fibres',
          'cord',
          'points',
          'spears',
          'baskets',
          'nets',
        ].includes(k) &&
          g.stock[k] === undefined) ||
        count(g.stock[k]),
    ) &&
    !!g.buildings &&
    (['home', 'warehouse'] as const).every(
      (k) => count(g.buildings[k]) && Number.isInteger(g.buildings[k]),
    ) &&
    Array.isArray(g.tech) &&
    g.tech.every((t) => technologies.some((x) => x.id === t)) &&
    new Set(g.tech).size === g.tech.length && validPolicy(g) && validSurvey(g) && validWorld(g) && validCivic(g) &&
    (g.history===undefined||!!g.history&&typeof g.history==='object'&&!Array.isArray(g.history)&&
      Object.entries(g.history).every(([k,v])=>/^(people|work|land|camp)\//.test(k)&&count(v)&&v<=g.time+1e-6)) &&
    (g.milestones===undefined||!!g.milestones&&typeof g.milestones==='object'&&!Array.isArray(g.milestones)&&
      Object.entries(g.milestones).every(([k,v])=>g.tech.includes(k)&&count(v)&&v<=g.time)) &&
    (g.priority===undefined||typeof g.priority==='string'&&g.priority!=='food'&&
      works.some(w=>w.id===g.work&&Object.hasOwn(w.cost,g.priority!))) &&
    (g.work===undefined || g.work==='' || availableWorks(g).some(w=>w.id===g.work)) &&
    (g.preferred===undefined || g.preferred==='' || (g.tech.includes('stewards') &&
       (legacyRole(g,g.preferred)||jobs.some(j=>j.id===g.preferred && unlocked(g,j.tech))))) &&
    !!g.workers &&
    Object.entries(g.workers).every(
      ([id, n]) =>
        count(n) &&
        Number.isInteger(n) &&
        (retiredJobs.has(id) || legacyRole(g,id) || jobs.some((j) => j.id === id && unlocked(g, j.tech))),
    ) &&
    idlePeople(g)>=0
  );
}
export const unlocked = (g: Game, t?: string) =>
  !t ||
  g.tech.includes(t) ||
  (t==='construction'&&taskIds.some(id=>g.tech.includes(constructionTech[id]))) ||
  (t === 'clayworking' && g.tech.includes('pottery'));
export const shelterBeds=(g:Game)=>knows(g,'community')?3:2;
export const shelterCapacity=(g:Game)=>(g.shelters||0)*shelterBeds(g)+(g.upgradedShelters||0)*2;
export const housing = (g: Game) => Math.min(10_000_000_000,Math.max(districtSize(g),
  10 + (knows(g,'fire')?2:0) + (knows(g,'city')?25:0) + (found(g,'spring') ? 2 : 0) +
  shelterCapacity(g) +
  g.buildings.home * 5 +
  (g.tech.includes('community') ? 5 : 0)));
export const capacity = (g: Game, _k: string) =>
  (_k==='energy'&&knows(g,'batteries')?3:1)*(Math.max(500,g.population*20) + (_k==='food'&&knows(g,'brewing')?600:0) + level(g,'granary')*800 +
  g.buildings.warehouse * 500 +
  Math.floor(g.stock.pottery || 0) * 2 +
  (g.legacyStorage || 0) +
  (knows(g,'basketry') ? 100 : 0) + (knows(g,'preservation') ? 300 : 0));
// Food is ongoing upkeep. Stored food attracts larger parties without being spent.
export function ration(g:Game){return g.settings?.subsistence ? .8 : .15}
function foodMargin(g:Game){
  return knows(g,'city')?Math.max(1,g.population*ration(g)*.2):.15;
}
export function growthShortfall(g:Game){
  // Include the next resident's longer foraging trips and any new plots.
  const next={...g,paused:false,population:g.population+1};
  return Math.max(0,foodMargin(g)-foodBalance(next,false));
}

export function populationGrowth(g:Game){
  const beds=Math.max(0,housing(g)-g.population);
  const deficit=beds?growthShortfall(g):0;
  const reason=g.settings?.autoGrowth===false?'disabled':!beds?'housing':
    deficit>1e-9?'food':g.paused?'paused':null;
  const births=g.naturalProgress??0, journey=g.migrationProgress??0;
  const bonus=(knows(g,'fire')?.10:0)+(g.shelters? .15:0)+
    (knows(g,'agriculture')?.30:0)+(knows(g,'preservation')?.15:0)+
    (knows(g,'pottery')?.05:0)+(knows(g,'medicine')?.30:0);
  const natural=reason?0:g.population*.032*(1+bonus);
  const upkeep=g.population*ration(g);
  const net=reason?0:foodBalance(g,false);
  const pantry=Math.min(1,(g.stock.food||0)/(upkeep*10));
  const attraction=1+(knows(g,'fire')?.15:0)+(g.shelters? .2:0)+
    (knows(g,'agriculture')?.25:0)+Math.min(.5,net/upkeep);
  // Parties arrive at intervals. Natural growth eventually overtakes migration.
  const waves=reason?0:1.35*attraction/(1+g.population/60);
  let group=reason?0:Math.min(beds,1+Math.floor(2*pantry));
  while(group>1&&foodBalance({...g,population:g.population+group},false)<foodMargin(g)-1e-9)group--;
  const naturalETA=natural?(1-births)*60/natural:Infinity;
  const migrantETA=waves?(1-journey)*60/waves:Infinity;
  const migrants=migrantETA<naturalETA;
  return {reason,beds,deficit,net,bonus,natural,waves,group,migration:waves*group,
    eta:Math.min(naturalETA,migrantETA),migrants,progress:reason?Math.max(births,journey):migrants?journey:births};
}

function growPopulation(g:Game,dt:number){
  if(g.settings?.autoGrowth===false||g.population>=housing(g))return;
  const flow=populationGrowth(g);
  if(flow.reason)return;
  const natural=(g.naturalProgress??0)+flow.natural*dt/60;
  const journey=(g.migrationProgress??0)+flow.waves*dt/60;
  const births=Math.floor(natural);
  const arrivals=journey>=1?flow.group:0;
  g.naturalProgress=natural-births;
  g.migrationProgress=journey%1;
  if(!births&&!arrivals)return;
  // Batch large populations in constant time. Below 50, wild yields vary with
  // population, so recheck the combined group when both sources coincide.
  const available=Math.floor((flow.net-foodMargin(g)+1e-9)/ration(g));
  let count=Math.min(births+arrivals,flow.beds,Math.max(1,available));
  if(g.population<50)while(count>1&&foodBalance({...g,population:g.population+count},false)<foodMargin(g)-1e-9)count--;
  g.population+=count;
  g.activity??={};
  const born=Math.min(count,births);
  g.activity.naturalGrowth=(g.activity.naturalGrowth||0)+born;
  g.activity.migrants=(g.activity.migrants||0)+count-born;
  if(g.preferred&&knows(g,'stewards'))
    g.workers[g.preferred]=(g.workers[g.preferred]||0)+count;
}
export const buildingCost = (
  g: Game,
  k: 'home' | 'warehouse',
): Record<string, number> =>
  k === 'home'
    ? {
        wood: Math.ceil(35 * Math.pow(1.28, g.buildings.home)),
        stone: Math.ceil(15 * Math.pow(1.28, g.buildings.home)),
      }
    : {
        wood: Math.ceil(70 * Math.pow(1.3, g.buildings.warehouse)),
        stone: Math.ceil(40 * Math.pow(1.3, g.buildings.warehouse)),
      };
const pay = (g: Game, c: Record<string, number>) => {
  if (!Object.entries(c).every(([k, v]) => spendable(g,k) >= v))
    return false;
  for (const [k, v] of Object.entries(c)) g.stock[k] -= v;
  return true;
};
export function assign(g: Game, id: string, delta: number) {
  if (
    !Number.isInteger(delta) ||
    !jobs.some((j) => j.id === id && unlocked(g, j.tech))
  )
    return g;
  const n = g.workers[id] || 0;
  const free =
    idlePeople(g);
  if (n + delta < 0 || delta > free) return g;
  return { ...g, workers: { ...g.workers, [id]: n + delta } };
}
export function discoveryProgress(g: Game, key: string) {
  return (g.produced ?? g.stock)[key] || 0;
}
function discover(g: Game) {
  for (const t of technologies)
    if (
      !g.tech.includes(t.id) &&
      (!t.project || built(g,t.project)) && g.population >= (t.minPeople||0) &&
      Object.entries(t.activity || {}).every(
        ([job, seconds]) => (g.activity?.[job] || 0) >= seconds,
      ) &&
      (t.id !== 'animalkeeping' ||
        (livestock.some(a=>found(g,a.find)) && (g.shelters || 0) > 0)) &&
      (t.id !== 'seeds' || farmingReady(g)) &&
      (t.id !== 'dogs' || g.stock.food >= 20) &&
      (t.find||[]).every(id => found(g,id)) &&
      (t.id !== 'clayworking' ||
        !!g.discoveries?.includes('claydeposit') ||
        g.tech.includes('pottery')) &&
      (t.id !== 'fibres' || !!g.discoveries?.includes('fibreplants')) &&
      (t.id !== 'fishing' ||
        compendium.some(
          (e) =>
            e.category === 'Water sources' && g.discoveries?.includes(e.id),
        )) &&
      t.requires.every((id) => g.tech.includes(id)) &&
      Object.entries(t.milestones).every(
        ([k, v]) => discoveryProgress(g, k) >= v,
      )
    )
    {
      g.tech.push(t.id);
      (g.milestones??={})[t.id]=g.time;
    }
}
export function build(g: Game, k: 'home' | 'warehouse') {
  const n = structuredClone(g);
  if (!pay(n, buildingCost(n, k))) return g;
  n.buildings[k]++;
  return n;
}
const knows = (g: Game, id: string) => g.tech.includes(id);
const found = (g: Game, id: string) => !!g.discoveries?.includes(id);

// Abundance is the fraction of the potential harvest currently available.
// At the sustainable workforce the habitat stays full. Above it the
// equilibrium is supply / demand. Leaving a habitat alone restores it.
const habitats: Record<string, [string, number, number]> = {
  hunter: ['Wildlife', 3, 150],
  gatherer: ['Wild plants', 4, 90],
  fisher: ['Fish stocks', 2, 135],
  woodcutter: ['Forest', 3, 300],
};

export function environment(g: Game, id: string) {
  const workers = g.workers[id] || 0;
  if (id === 'farmer') {
    const plots = (g.settings?.subsistence?Math.floor(g.population/3):0)+(built(g,'aqueduct')?16:0)+(g.fields?fieldMix(g).plots:0)+Math.floor(districtSize(g)/100) + 4 + 4*level(g,'canals') + (found(g,'barley') ? 2 : 0) +
      (knows(g,'irrigation') ? 6 + (found(g,'rice') ? 2 : 0) : 0) +
      (knows(g,'surplus') ? 6 : 0);
    return {name:'Fertile plots', limit:plots, recovery:0,
      factor:workers > plots ? 1-(built(g,'aqueduct')?.4:.65)*(1-plots/workers) : 1};
  }
  if (!Object.hasOwn(habitats, id)) return null;
  const [name,base,recovery] = habitats[id];
  let limit = base;
  if (id === 'hunter') limit += Number(found(g,'rabbits')) + Number(knows(g,'ambush')) + 2*Number(knows(g,'tradition'));
  if (id === 'fisher') limit += 2*Number(found(g,'lake')) + 2*Number(knows(g,'canoes'));
  if (id === 'gatherer' && found(g,'roots')) limit += 2;
  return {name,limit,recovery,factor:g.abundance?.[id] ?? 1};
}
function regenerate(g: Game, dt: number, woodActive: boolean) {
  g.abundance ??= {};
  for (const id of Object.keys(habitats)) {
    const {factor,limit,recovery} = environment(g,id)!;
    const n = id==='woodcutter' && !woodActive ? 0 : g.workers[id] || 0;
    const pressure = n / limit;
    const target = pressure > 1 ? 1 / pressure : 1;
    const speed = pressure > 1 ? pressure : 2 - pressure;
    const next = target + (factor-target)*Math.exp(-speed*dt/recovery);
    g.abundance[id] = Math.min(1, Math.max(0, next));
  }
}

export function modifiers(g: Game, id: string, resource: string, cooking = 0) {
  const entries: [string,number][] = [];
  const focus=g.civic?.focus;
  if(focus==='food'&&resource==='food'||focus==='industry'&&jobs.some(j=>j.id===id&&j.group==='craft'))
    entries.push(['Council priority',.2]);
  if(id==='pilot'&&built(g,'elevator'))entries.push(['Space elevator',1.5]);
  const method=methodFor(g,id);
  if(method) entries.push([method.name,method.extra]);
  if(id==='knapper'&&built(g,'cathedral'))entries.push(['Cathedral workshops',1]);
  if(id==='carter'&&built(g,'railway'))entries.push(['National railway',2]);
  if(id==='programmer'&&(g.mars||g.stars))entries.push(['Off-world research',Math.min(4,((g.mars?.research||0)+(g.stars?.research||0))/1000)]);
  const add = (key:string, amount:number, condition=true) => {
    if (condition && knows(g,key)) entries.push([key,amount]);
  };
  const find = (key:string, amount:number) => {
    if (found(g,key)) entries.push([key,amount]);
  };
  if(id==='scholar')add('university',1);
  if(id==='smelter')add('alloys',.5);
  if (id==='hunter' && resource==='food') {
    add('pack',.3,(g.workers.hunter||0)>=3);
    add('woodworking',.2); add('tracking',.15); add('spearmaking',.4);
    add('group',.2,(g.workers.hunter||0)>=3); add('bows',.25);
    add('dogs',.15); find('wildboar',.1); add('roasting',.15*cooking/.2,cooking>0);
  }
  if (id==='hunter' && resource==='hides') {
    add('knives',.3); find('deer',.2); add('mammothhunt',.5,(g.workers.hunter||0)>=5);
  }
  if (id==='gatherer') {
    add('basketry',.25); find('berries',.15);
    for (const k of ['wheat','rice','barley']) find(k,.05);
  }
  if (id==='fisher') {
    add('hooks',.3); add('netting',.75); add('smoking',.15*cooking/.2,cooking>0);
  }
  if (id==='woodcutter') add('stoneaxes',.5);
  if (id==='farmer') {
    if(g.fields&&fieldMix(g).bonus)entries.push(['Crop mix',fieldMix(g).bonus]);
    if(g.herd?.other?.cattle&&knows(g,'plough')){
      const pull=herdActivity(g).working('cattle');
      if(pull)entries.push(['Cattle traction',Math.min(.5,.05*pull)]);
    }
    find('wheat',.1); add('selection',.5); add('sickles',.4);
    add('plough',1); add('surplus',.5); add('grinding',.2);
  }
  if (id==='hideworker') add('medicine',.25);
  if (id==='tanner') add('linen',.35);
  if (id==='knapper') add('chisels',.4);
  if (id==='woodcutter') add('bronzeBlades',.35);
  if (id==='farmer') add('bronzeBlades',.3);
  if (id==='smelter' && built(g,'kiln')) entries.push(['Shaft furnace',.5]);
  if(id==='miner')add('deepMining',1);
  if(id==='farmer'){add('calendar',.2);add('rotation',.5);add('mills',1)}
  if(id==='scholar')add('printing',1);
  if(id==='woodcutter')add('mills',.2);
  if(id==='steelworker')add('factory',.2);
  if(id==='wright')add('factory',2);
  if(id==='carter'){
    add('steam',1);
    if(built(g,'roads'))entries.push(['Roads',1]);
  }
  if(id==='knapper'&&built(g,'quarry'))entries.push(['Quarry',level(g,'quarry')*.5]);
  if(id==='burner'&&built(g,'workshop'))entries.push(['Workshop',level(g,'workshop')*.5]);
  // Processing the additional harvest takes hand labour. Machinery bypasses it.
  if(resource==='food'&&g.settings?.subsistence){
    const extra=bonusSum(entries)-(method?.extra||0);
    if(extra>1e-9)entries.push(['Hand processing',-.55*extra]);
    // A growing village pushes wild food sources farther from home.
    if(Object.hasOwn(habitats,id)&&g.population>15){
      const travel=Math.min(.35,(g.population-15)*.01);
      entries.push(['Travel to wild food',-travel*(1+bonusSum(entries))]);
    }
  }
  return entries;
}
const bonusSum = (entries:[string,number][]) =>
  entries.reduce((sum,[,v])=>sum+v,0);
const clothingBonus = (g:Game) => Math.min(.25,(g.stock.clothing||0)/200);
function foodShare(g:Game,id:string){
  return id==='farmer'&&g.fields?1-fieldMix(g).flax:1;
}
function yieldScale(g:Game,id:string,k:string,cooking:number) {
  return (1+bonusSum(modifiers(g,id,k,cooking))) * (environment(g,id)?.factor ?? 1);
}

const changeFormat = new Intl.NumberFormat('en', {
  style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 2,
});

// Takes a fractional change relative to the baseline, e.g. 0.5 for +50%.
export const percentChange = (delta: number) => changeFormat.format(delta).replace('-', '−');

export function productionDetails(g:Game,id:string) {
  const j=jobs.find(job=>job.id===id);
  if (!j) return [];
  const active = g.paused ? {...g,paused:false} : g;
  const cooking=j.group==='food'?heatSupply(active).bonus:0;
  const env=environment(g,id);
  const clothing=clothingBonus(g);
  const actual:Record<string,number>={};
  step(structuredClone(active),1,[],actual);
  return Object.entries(j.output).map(([key,base])=>{
    const parts=modifiers(active,id,key,cooking);
    const perWorker=foodShare(g,id)*base*(1+bonusSum(parts))*(1+clothing)*(1+cooking)*(env?.factor??1);
    const bonuses=parts.map(([key,value])=>({
      name: technologies.find(t=>t.id===key)?.name || compendium.find(e=>e.id===key)?.name || key,
      value,
    }));
    return {key,base,bonuses,perWorker,clothing,cooking,
      total:actual[id+'/'+key]||0};
  });
}

// Compare recipes at full supply using the same base bonuses and conditions as production.
export function methodOptions(g:Game,job:Job,detail:ReturnType<typeof productionDetails>[number]){
  const choices=methods.filter(m=>m.role===job.id&&g.tech.includes(m.requires));
  if(!choices.length)return [];
  const active=methodFor(g,job.id);
  const effort=(1+detail.clothing)*(1+detail.cooking);
  const unit=foodShare(g,job.id)*detail.base*effort*(environment(g,job.id)?.factor??1);
  const standard=detail.perWorker-unit*(active?.extra??0);
  return [{id:'',name:'Standard',input:job.input,extra:0},...choices].map(m=>({
    id:m.id,name:m.name,extra:m.extra,selected:m.id===(active?.id??''),
    output:standard+unit*m.extra,
    costs:Object.entries(m.input).map(([key,v])=>({key,rate:v*effort})),
  }));
}

export function heatSupply(g: Game, dt = 1) {
  const cookingDemand = jobs
    .filter((j) => j.group === 'food' && unlocked(g, j.tech))
    .reduce((sum, j) => sum + (g.workers[j.id] || 0), 0);
  const keepers =
    g.tech.includes('fire') && !g.paused && foodBalance(g, false) > 1e-9
      ? g.workers.hearthkeeper || 0
      : 0;
  const wood = Math.min(spendable(g,'wood'), keepers * 0.5 * dt);
  const productivity =
    1 + clothingBonus(g);
  const potteryWork =
    !g.paused && g.tech.includes('pottery') && foodBalance(g, false) > 1e-9
      ? Math.min(
          (g.workers.potter || 0) * productivity,
          spendable(g,'clay') / (0.5 * dt),
        )
      : 0;
  const potteryDemand = potteryWork * 2;
  const demand = cookingDemand + potteryDemand;
  const supply = (wood / dt) * 8;
  const used = Math.min(supply, demand);
  return {
    supply,
    demand,
    used,
    wood,
    cookingUsed: demand > 0 ? (used * cookingDemand) / demand : 0,
    potteryUsed: demand > 0 ? (used * potteryDemand) / demand : 0,
    potteryDemand,
    potteryWork: demand > 0 ? (potteryWork * used) / demand : 0,
    bonus: demand > 0 ? (0.2 * used) / demand : 0,
  };
}
export function jobInputs(g: Game, id: string): Record<string, number> {
  if(id==='pilot'&&built(g,'elevator'))return {energy:.4,freight:.15,parts:.04};
  const method=methodFor(g,id);
  if(method)return method.input;
  return jobs.find((j) => j.id === id)?.input || {};
}
export const livestock=[
  {id:'goats',find:'wildgoats',name:'Goats',feed:.1,food:.5,growth:1,benefit:'Low upkeep · milk'},
  {id:'sheep',find:'wildsheep',name:'Sheep',feed:.12,food:.3,growth:.9,benefit:'Wool supplies fibres after shearing'},
  {id:'pigs',find:'wildboar',name:'Pigs',feed:.38,food:1,growth:1.8,benefit:'Meat · fast breeding'},
  {id:'cattle',find:'aurochs',name:'Cattle',feed:.28,food:.7,growth:.65,benefit:'Milk · +5% base harvest per working animal with traction, up to +50%'},
  {id:'horses',find:'wildhorses',name:'Horses',feed:.2,food:0,growth:.8,benefit:'Pack transport · mounted land surveys with saddles'},
];
export const crops=[
  {id:'wheat',name:'Wheat',note:'+20% base harvest · −10% feed'},
  {id:'barley',name:'Barley',note:'+10% base harvest · 4 extra plots'},
  {id:'rice',name:'Rice',note:'+5% base harvest, rising to +60% with irrigation'},
  {id:'flax',name:'Flax',note:'Divert harvest to textile fibres'},
  {id:'maize',name:'Maize',note:'+15% base harvest · −40% feed'},
  {id:'potatoes',name:'Potatoes',note:'+35% base harvest · 2 extra plots'},
];
export const headCount=(g:Game)=>(g.herd?.goats||0)+Object.values(g.herd?.other||{}).reduce((n,v)=>n+v,0);
export function stockList(g:Game){
  const h=g.herd;
  const known=livestock.filter(a=>found(g,a.find)|| (a.id==='goats'&&h?.goats));
  // Older games can have keepers without a recorded wild encounter.
  if(!known.length&&knows(g,'animalkeeping'))known.push(livestock[0]);
  const first=known.find(a=>a.id===h?.target)??known.find(a=>a.id==='goats'&&h?.goats)??known.slice().sort((a,b)=>
    (g.discoveries?.indexOf(a.find)??0)-(g.discoveries?.indexOf(b.find)??0))[0];
  return known.map(a=>({...a,count:a.id==='goats'?h?.goats||0:h?.other?.[a.id]||0,
    weight:g.breeding?.[a.id]??(first===a?2:0)}));
}
export function farmPriority(g:Game,group:'breeding'|'fields',id:string,weight:number):Game{
  if(![0,1,2,4].includes(weight))return g;
  if(group==='fields'){
    if(!knows(g,'agriculture')||!crops.some(a=>a.id===id&&found(g,id)))return g;
    return {...g,fields:{...g.fields,[id]:weight}};
  }
  const list=stockList(g);
  if(!knows(g,'animalkeeping')||!list.some(a=>a.id===id))return g;
  return {...g,breeding:{...Object.fromEntries(list.map(a=>[a.id,a.weight])),[id]:weight}};
}
export function releaseAnimal(g:Game,id:string){
  const a=stockList(g).find(x=>x.id===id);
  if(!a?.count||!g.herd)return g;
  const herd={...g.herd};
  if(id==='goats')herd.goats=Math.max(0,a.count-1);
  else herd.other={...herd.other,[id]:Math.max(0,a.count-1)};
  return {...g,herd};
}
export function fieldMix(g:Game){
  const w=g.fields||{};
  const total=Object.values(w).reduce((n,x)=>n+x,0)||1;
  const share=(id:string)=>(w[id]||0)/total;
  return {share,flax:share('flax'),plots:share('barley')*4+share('potatoes')*2,
    feed:g.workers.farmer?share('maize')*.4+share('wheat')*.1:0,
    bonus:share('wheat')*.2+share('barley')*.1+share('rice')*(knows(g,'irrigation')?.6:.05)+share('maize')*.15+share('potatoes')*.35};
}
export function herdActivity(g:Game,dt=1){
  const capacity=(g.herd?.enclosures||0)*8;
  const keepers=knows(g,'animalkeeping')&&!g.paused?g.workers.animalkeeper||0:0;
  const list=capacity?stockList(g):[];
  const count=headCount(g);
  const next=capacity-count>=2-1e-9?list.filter(a=>a.weight&&!a.count).sort((a,b)=>b.weight-a.weight)[0]:undefined;
  const effort=next?keepers*(count?.5:1):0;
  const share=Math.min(1,(keepers-effort)*(knows(g,'herdmanagement')?6:4)/(count||1));
  const feed=effort*.2+share*list.reduce((n,a)=>n+a.feed*a.count,0)*(g.fields?1-fieldMix(g).feed:1);
  const fraction=feed>0?Math.min(1,g.stock.food/(feed*dt)):0;
  const care=share*fraction;
  const tended=Math.min(count,(keepers-effort)*(knows(g,'herdmanagement')?6:4))*fraction;
  const working=(id:string)=>(list.find(a=>a.id===id)?.count||0)*care;
  const milk=knows(g,'milking')?.12*(working('goats')+working('cattle')):0;
  const output=care*list.reduce((n,a)=>n+a.count*a.food,0)+milk;
  return {capacity,tended,output,feed:feed*fraction,effort:effort*fraction,next,working,
    wool:knows(g,'shearing')?working('sheep')*.16:0,list};
}
function growHerd(g:Game,a:ReturnType<typeof herdActivity>,dt:number){
  const h=g.herd!;
  function add(id:string,n:number){
    if(id==='goats')h.goats+=n;
    else {h.other??={};h.other[id]=(h.other[id]||0)+n}
  }
  if(a.next){
    if(h.target!==a.next.id){
      if(h.target||headCount(g)||h.establishment===1)h.establishment=0;
      h.target=a.next.id;
    }
    h.establishment=Math.min(1,h.establishment+a.effort*dt/100);
    if(h.establishment>=1-1e-9){
      h.establishment=1;
      add(a.next.id,2);
      delete h.target;
    }
    return;
  }
  const weighted=a.list.filter(x=>x.count&&x.weight);
  const total=weighted.reduce((n,x)=>n+x.weight,0);
  const births=weighted.reduce((n,x)=>n+a.working(x.id)*x.growth,0)*dt/600*(knows(g,'breeding')?1.25:1);
  const raised=Math.min(Math.max(0,a.capacity-headCount(g)),births);
  if(!raised)return;
  for(const x of weighted)add(x.id,raised*x.weight/total);
  g.activity!.goatgrowth=(g.activity!.goatgrowth||0)+raised;
}
function gain(g:Game,key:string,amount:number){
  if(!amount)return;
  g.stock[key]=Math.min(capacity(g,key),(g.stock[key]||0)+amount);
  if(g.produced)g.produced[key]=(g.produced[key]||0)+amount;
}
export function foodBalance(g: Game, cooking = true) {
  const cookingBonus = cooking ? heatSupply(g).bonus : 0;
  const bonus = 1 + clothingBonus(g);
  const herd = herdActivity(g);
  let rate = -g.population * ration(g) + herd.output - herd.feed;
  if(g.camps)for(const d of atlas(g)){
    const c:Camp|undefined=g.camps[d.id];
    if(c?.product==='food'){
      const flow=campRates(c,d,g);
      rate+=Math.min(flow.limit,flow.output);
    }
  }
  for (const j of jobs)
    if (unlocked(g, j.tech)) {
      const amount =
        (g.workers[j.id] || 0) *
        bonus *
        (j.group === 'food' ? 1 + cookingBonus : 1);
      rate +=
        amount *
        ((j.output.food ? j.output.food * foodShare(g,j.id) * yieldScale(g,j.id,'food',cookingBonus) : 0) -
          (j.input.food || 0));
    }
  const farm=methodFor(g,'farmer');
  if(farm){
    const amount=(g.workers.farmer||0)*bonus*(1+cookingBonus);
    const supplied=Math.min(amount,...Object.entries(farm.input).map(([k,v])=>spendable(g,k)/v));
    rate-=foodShare(g,'farmer')*(amount-supplied)*farm.extra*.8*(environment(g,'farmer')?.factor??1);
  }
  return rate;
}
export function foodWorkforce(g:Game){
  const workers=['hunter','gatherer','fisher','farmer','animalkeeper']
    .reduce((sum,id)=>sum+(g.workers[id]||0),0);
  const home=g.population-regionalPeople(g)-explorers(g);
  const net=foodBalance(g.paused?{...g,paused:false}:g,false);
  return {workers,home,share:home?Math.round(100*workers/home):0,net};
}
export function waitingForFood(g: Game, id: string) {
  return (
    jobs.find((j) => j.id === id)?.group !== 'food' && foodBalance(g) <= 1e-9
  );
}
export const teamSize:Record<string,number>={hunter:3,smelter:2,miner:3,farmer:3,scholar:2,steelworker:2};
function step(
  g: Game,
  dt: number,
  blocked?: string[],
  outputLog?: Record<string,number>,
) {

  const animals = herdActivity(g, dt);
  if (g.tech.includes('animalkeeping')) {
    g.herd ??= {
      goats: 0,
      establishment: 0,
      enclosures: 0,
      enclosureProgress: 0,
    };
    g.stock.food = Math.max(0, g.stock.food - animals.feed * dt);
    if (g.workers.animalkeeper && animals.effort === 0 && animals.tended === 0)
      blocked?.push('animalkeeper');
  }
  const heat = heatSupply(g, dt);
  const foodReady = foodBalance(g) > 1e-9;
  g.stock.wood -= heat.wood;
  if (g.workers.hearthkeeper && heat.supply < g.workers.hearthkeeper * 4 - 1e-9)
    blocked?.push('hearthkeeper');
  const bonus = 1 + clothingBonus(g);

  for (const j of jobs) {
    if (
      j.id === 'builder' ||
      j.id === 'hearthkeeper' ||
      j.id === 'animalkeeper'
    )
      continue;
    const workers = g.workers[j.id] || 0;
    if (!workers || !unlocked(g, j.tech)) continue;
    if (j.group !== 'food' && !foodReady) {
      blocked?.push(j.id);
      continue;
    }
    let amount =
      workers * dt * bonus * (j.group === 'food' ? 1 + heat.bonus : 1);
    const inputs = jobInputs(g, j.id);
    if (j.id === 'potter') {
      if (heat.potteryWork < workers * bonus - 1e-9) blocked?.push(j.id);
      amount = heat.potteryWork * dt;
    }
    if (amount <= 0) continue;
    let fraction = 1;
    for (const [k, v] of Object.entries(inputs))
      fraction = Math.min(fraction, spendable(g,k) / (v * amount));
    if (fraction < 0.999) blocked?.push(j.id);
    // Only professions with a free standard recipe can use unsupplied labour.
    const handWork=fraction<1 && !Object.keys(j.input).length ? amount*(1-Math.max(0,fraction)):0;
    amount *= Math.max(0, fraction);
    const activeWorkerTime =
      (amount+handWork) / (bonus * (j.group === 'food' ? 1 + heat.bonus : 1));
    g.activity ??= {};
    const study=g.civic?.research===j.id?1.5:1;
    g.activity[j.id] = (g.activity[j.id] || 0) + activeWorkerTime*study*(1+.5*level(g,'school'));
    // The observation period depends on elapsed farming time, not crew size.
    if(j.id==='farmer'&&activeWorkerTime>0&&knows(g,'astronomy')&&!knows(g,'calendar'))
      g.activity.seasonWatch=Math.min(calendarSeconds,(g.activity.seasonWatch||0)+dt);
    const team=teamSize[j.id];
    if(team&&workers>=team){
      const k=j.id+'Team';
      g.activity[k]=(g.activity[k]||0)+activeWorkerTime*study/workers;
    }
    for (const [k, v] of Object.entries(inputs))
      g.stock[k] = Math.max(0, g.stock[k] - v * amount);
    for (const [k, v] of Object.entries(j.output)) {
      const scale=yieldScale(g,j.id,k,heat.bonus);
      const manual=handWork?scale-(methodFor(g,j.id)?.extra||0)*(environment(g,j.id)?.factor??1):0;
      const harvest=v*(amount*scale+handWork*manual);
      const output=harvest*foodShare(g,j.id);
      if(j.id==='farmer'&&harvest>output)gain(g,'fibres',(harvest-output)*.5);
      if (outputLog) outputLog[j.id+'/'+k]=output/dt;
      g.stock[k] = Math.min(capacity(g, k), (g.stock[k] || 0) + output);
      if (g.produced) g.produced[k] = (g.produced[k] || 0) + output;
    }
  }
  if(g.camps){
    tradeStep(g,dt);
  }
  const supplied=g.camps?Object.values(g.camps).reduce((n,c)=>n+(c.product==='food'?0:c.people),0):0;
  g.stock.food = Math.max(0, g.stock.food - (g.population-supplied) * ration(g) * dt);
  regenerate(g,dt,!!foodReady);
  // New finds affect the next tick, not workers later in this tick.
  for (const id of ['gatherer','hunter']) explore(g,id,(g.workers[id]||0)*dt);
  if (heat.supply>0) {
    g.activity ??= {};
    g.activity.hearthkeeper=(g.activity.hearthkeeper||0)+heat.supply*dt/4;
  }
  if (g.herd) {
    g.activity ??= {};
    for(const [key,n] of [['dairyCare',animals.working('goats')+animals.working('cattle')],
      ['horseCare',animals.working('horses')],['sheepCare',animals.working('sheep')]] as const){
      if(n)g.activity[key]=(g.activity[key]||0)+n*dt;
    }
    g.activity.goatcare = (g.activity.goatcare || 0) + animals.tended * dt;
    g.stock.food = Math.min(
      capacity(g, 'food'),
      g.stock.food + animals.output * dt,
    );
    if (g.produced)
      g.produced.food = (g.produced.food || 0) + animals.output * dt;
    gain(g,'fibres',animals.wool*dt);
    if(animals.effort||animals.tended)growHerd(g,animals,dt);
  }
  if(built(g,'swarm'))gain(g,'energy',60*dt);
  if(knows(g,'turbines')){
    g.stock.energy=Math.min(capacity(g,'energy'),g.stock.energy+.6*dt);
    if(g.produced)g.produced.energy=(g.produced.energy||0)+.6*dt;
  }
  exchange(g,dt);
  const construction=construct(g,dt,foodReady,blocked);
  g.activity??={};
  if(knows(g,'preservation')&&g.stock.food>=250)g.activity.surplusTime=(g.activity.surplusTime||0)+dt;
  if(knows(g,'electricity')&&g.stock.energy>=500)g.activity.powerTime=(g.activity.powerTime||0)+dt;
  if(g.mars)colonyStep(g,g.mars,dt,true);
  if(g.stars)colonyStep(g,g.stars,dt,false);
  surveyStep(g,dt);
  g.time += dt;
  discover(g);
  if(knows(g,'mars'))g.mars??=newColony();
  if(knows(g,'stars'))g.stars??=newColony();
  return construction;
}
const oldBuildJobs=['shelterbuilder','enclosurebuilder'];
function legacyRole(g:Game,id:string){
  return (id==='shelterbuilder'&&g.tech.includes('sheltermaking'))||
    (id==='enclosurebuilder'&&g.tech.includes('animalkeeping'));
}
function mergeBuilders(g:Game):Game{
  if(!oldBuildJobs.some(id=>id in g.workers||g.preferred===id||g.fallback===id||g.orders?.[id]||g.nodePositions?.[id])&&
    g.construction)return g;
  const n=structuredClone(g);
  const crew=['builder',...oldBuildJobs];
  const counts=crew.map(id=>n.workers[id]||0);
  const sum=counts.reduce((a,b)=>a+b,0);
  const max=Math.max(...counts);
  const weight=(i:number)=>!counts[i]?0:counts[i]===max?4:counts[i]*3>=max?2:1;
  if(sum)n.workers.builder=sum;
  n.construction??={};
  if(sum&&g.tech.includes('sheltermaking'))n.construction.shelters??={weight:weight(1)};
  if(counts[1]&&n.dwellingProgress&&n.tech.includes('dwellings'))n.construction.upgrades??={weight:weight(1)};
  if(counts[2])n.construction.enclosures??={weight:weight(2)};
  if(counts[0])n.construction.project??={weight:weight(0)};
  if(n.orders&&oldBuildJobs.some(id=>n.orders?.[id])){
    const count=crew.reduce((total,id)=>{
      const order=n.orders?.[id];
      return total+(order?.percent?Math.floor(n.population*order.count/100):order?.count||0);
    },0);
    n.orders.builder={count:Math.min(count,100000000000)};
  }
  for(const id of oldBuildJobs){
    delete n.workers[id];
    if(n.orders)delete n.orders[id];
    if(n.resting)delete n.resting[id];
    if(n.preferred===id)n.preferred='builder';
    if(n.fallback===id)n.fallback='builder';
    if(n.nodePositions?.[id]){
      n.nodePositions.builder??=n.nodePositions[id];
      delete n.nodePositions[id];
    }
  }
  return n;
}
export function advance(g: Game, seconds: number) {
  g=mergeBuilders(g);
  if(!g.geography&&!g.surveyed?.length&&!expeditions(g).length)g={...g,geography:2};
  if(g.priority!==undefined)g={...g,priority:undefined};
  if(g.worldSeed===undefined)g={...g,worldSeed:(g.randomSeed??g.savedAt)>>>0};
  // Old workers return to the free pool. Preserve buildings, village
  // knowledge and the extra space provided by previously woven baskets.
  const obsolete = ['tools','sticks','spears','points','nets','baskets','knowledge'];
  if (Object.keys(g.workers).some(k=>retiredJobs.has(k)) ||
      obsolete.some(k=>k in g.stock || (g.produced && k in g.produced)) ||
      Object.keys(resources).some(k=>g.stock[k]===undefined)) {
    g=structuredClone(g);
    g.legacyStorage=(g.legacyStorage||0)+Math.floor(g.stock.baskets||0)*5;
    for(const k of retiredJobs) delete g.workers[k];
    for(const k of obsolete){
      delete g.stock[k];
      if(g.produced) delete g.produced[k];
    }
    for(const k of Object.keys(resources)) g.stock[k]??=0;
  }
  if (g.paused || !Number.isFinite(seconds) || seconds <= 0) return g;
  const n = structuredClone(g);
  n.produced ??= { ...n.stock };
  // Early saves could record Animal keeping without its original goat encounter.
  if(knows(n,'animalkeeping')&&!livestock.some(a=>found(n,a.find))){
    (n.discoveries??=[]).push('wildgoats');
  }
  if(n.surveyed?.length){
    n.discoveries??=[];
    for(const d of atlas(n))if(n.surveyed.includes(d.id))
      for(const id of localFinds(d))if(!n.discoveries.includes(id))n.discoveries.push(id);
  }
  let remaining = Math.min(seconds, 28800);
  while (remaining > 0) {
    const dt = Math.min(1, remaining);
    const previousPop=n.population;
    if(Math.floor(n.time/5)!==Math.floor((n.time+dt)/5)){
      civicStep(n);
      planLabour(n);
    }
    step(n, dt);
    growPopulation(n,dt);
    if(n.population>previousPop){
      for(let mark=10;mark<=n.population;mark*=10)
        if(previousPop<mark)(n.history??={})['people/'+mark]??=n.time;
    }
    remaining -= dt;
  }
  return n;
}
export function ratePreview(g: Game) {
  const n = structuredClone(g),
    blocked: string[] = [];
  if (!g.paused) step(n, 1, blocked);
  return {
    rates: Object.fromEntries(
      Object.keys(resources).map((k) => [
        k,
        (n.stock[k] || 0) - (g.stock[k] || 0),
      ]),
    ),
    blocked,
  };
}

// One visibility rule for the map, stockpile and connection details.
export function visibleConcepts(g: Game): Set<string> {
  const seen = (key: string) =>
    Math.max(discoveryProgress(g, key), g.stock[key] || 0);
  const visible = new Set(['population', 'food', 'gatherer', 'hunter']);
  if (seen('hides') > 0) visible.add('hides');
  if (seen('wood') > 0) visible.add('wood');
  if (seen('wood') >= 5) visible.add('woodcutter');
  // A food supply makes exploration possible.
  if (seen('food') >= 10 || g.tech.length > 0) {
    for (const id of ['knapper', 'stone']) visible.add(id);
  }
  for (const job of jobs) {
    if (job.tech && unlocked(g, job.tech)) {
      visible.add(job.id);
      for (const key of Object.keys(job.output)) visible.add(key);
    }
    // Preserve work and resources already revealed in older settlements.
    if (
      (g.workers[job.id] || 0) > 0 &&
      !['hunter', 'gatherer'].includes(job.id)
    ) {
      visible.add(job.id);
      for (const key of Object.keys(job.output)) visible.add(key);
    }
  }
  if(g.fields?.flax)visible.add('fibres');
  if(g.camps)for(const c of Object.values(g.camps)){
    visible.add(c.product);
    for(const key of Object.keys(c.stock))visible.add(key);
  }
  for(const k of luxuries)if(seen(k)>0)visible.add(k);
  if(g.tech.includes('sheltermaking'))visible.add('shelters');
  if(g.tech.includes('agriculture'))visible.add('publicworks');
  visible.delete('knowledge');
  visible.delete('thinker');
  visible.delete('elder');
  visible.delete('spears');
  visible.delete('gearmaker');
  visible.delete('pointmaker');
  visible.delete('points');
  if (g.tech.includes('animalkeeping')) {
    visible.add('enclosures');
    visible.add('goats');
  }
  if (g.tech.includes('fire')) {
    visible.add('heat');
    visible.add('cooking');
  }
  return visible;
}

export function restartGame(g: Game): Game {
  const fresh = initialState();
  if (g.settings) fresh.settings = { ...fresh.settings, ...g.settings };
  return fresh;
}

export function settlementNeeds(g: Game): { node: string; message: string }[] {
  const visible = visibleConcepts(g);
  const needs: { node: string; message: string }[] = [];
  const add = (node: string, message: string) => {
    if (visible.has(node)) needs.push({ node, message });
  };
  const idle =
    idlePeople(g);
  if (idle > 0)
    add(
      'population',
      `${idle} ${idle === 1 ? 'person is' : 'people are'} unassigned.`,
    );
  if (g.population >= housing(g))
    add(
      visible.has('shelters') ? 'builder' : 'population',
      districtSize(g)&&g.population>=districtSize(g)
        ? 'Expand regional capacity through Public works.'
        : visible.has('shelters')
        ? 'Population capacity reached—prioritise shelters in Builders.'
        : 'Your camp has reached its population capacity.',
    );
  if(g.population<housing(g)&&g.settings?.autoGrowth!==false&&(!g.paused||g.time>0)){
    const deficit=growthShortfall(g);
    if(deficit>1e-9)add('food','Growth needs another '+(Math.ceil(deficit*100)/100)+' food/s before cooking. Assign more food producers.');
  }
  if(g.camps){
    const report=tradeReport(g);
    for(const d of atlas(g)){
      const f=report[d.id];
      if(f?.fed<1)add('food',d.name+' needs food or more porters. Check the World tab.');
      else if(f?.waiting&&f.sent>=f.limit-1e-6)add(f.good,d.name+' is at transport capacity. Check the World tab.');
    }
  }
  if (g.paused) return needs;
  const { blocked } = ratePreview(g);
  for (const job of jobs) {
    if (!visible.has(job.id) || !g.workers[job.id] || !blocked.includes(job.id))
      continue;
    if (waitingForFood(g, job.id)) {
      if (!needs.some((n) => n.node === 'food'))
        add(
          'food',
          'Some workers need positive food production—assign hunters or gatherers.',
        );
      continue;
    }
    if(job.id==='builder'){
      add('builder','Construction needs supplies. Check the Builder priorities.');
      continue;
    }
    if (job.id === 'potter') {
      const heat = heatSupply(g);
      if (heat.potteryUsed + 1e-9 < heat.potteryDemand) {
        add('heat', 'Potters need more heat—check hearth keepers and wood.');
        continue;
      }
    }
    if (job.id === 'animalkeeper') {
      add(
        job.id,
        (g.herd?.enclosures || 0) === 0
          ? 'Animal keepers need an enclosure before establishing a herd.'
          : !headCount(g)&&!stockList(g).some(a=>a.weight)?'Choose a breeding priority in Livestock.'
          : 'Animal keepers need stored food to tend the herd.',
      );
      continue;
    }
    if(methodFor(g,job.id)&&!Object.keys(job.input).length){
      add(job.id, job.name+' · Short on supplies for '+methodFor(g,job.id)!.name+'. Remaining workers use the standard method.');
      continue;
    }
    const materials = Object.keys(jobInputs(g, job.id)).filter((k) =>
      visible.has(k),
    );
    add(
      job.id,
      `${job.name}: short of ${materials.map((k) => resources[k]?.name.toLowerCase() || k).join(' or ') || 'supplies'}.`,
    );
  }
  for(const id of Object.keys(habitats)){
    const env=environment(g,id)!;
    if ((g.workers[id]||0)>env.limit && env.factor<.8)
      add(id, env.name+' at '+Math.round(env.factor*100)+'%. Reduce to '+env.limit+' workers or fewer to recover.');
  }
  if (visible.has('shelters') && !visible.has('hideworker'))
    add('builder','Prepare hides by collecting 10 stone and hunting for 3 hides.');
  if (knows(g,'seeds') && !knows(g,'agriculture'))
    add('gatherer','Keep gathering wild grain to learn cultivation.');
  return needs;
}
