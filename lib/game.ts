export type Game = {
  completed?:string[];
  work?:string;
  delivered?:Record<string,Record<string,number>>;
  preferred?:string;
  abundance?: Record<string,number>;
  legacyStorage?: number;
  upgradedShelters?: number;
  dwellingProgress?: number;
  activity?: Record<string, number>;
  herd?: {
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
    "id": "enclosurebuilder",
    "name": "Enclosure builder",
    "description": "Build enclosures automatically from 20 wood and 10 cord over 100 worker-seconds. Each enclosure holds 8 goats.",
    "group": "craft",
    "tech": "animalkeeping",
    "input": {
      "wood": 0.2,
      "cord": 0.1
    },
    "output": {
      "enclosures": 0.01
    }
  },
  {
    "id": "animalkeeper",
    "name": "Animal keeper",
    "description": "Establish a goat herd over 100 worker-seconds, using 0.2 food/s per keeper. Each keeper then tends up to 4 goats. Tended goats browse locally and produce more food than their supplemental feeding costs. Shortages pause growth and production without killing animals.",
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
    "id": "shelterbuilder",
    "name": "Shelter builder",
    "description": "Automatically build wood-and-hide shelters. Each shelter takes 100 worker-seconds, 20 wood and 10 prepared hides, and adds room for 2 people. Construction pauses without materials or a positive food supply.",
    "group": "craft",
    "tech": "sheltermaking",
    "input": {
      "wood": 0.2,
      "preparedhides": 0.1
    },
    "output": {
      "shelters": 0.01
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
    "description": "Wild boar add 10% to hunting food."
  },
  {
    "id": "deer",
    "name": "Deer",
    "category": "Animals",
    "group": "Wildlife",
    "job": "hunter",
    "description": "Deer increase hide yields by 20%."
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
    "description": "Wetland rice improves gathering by 5% and adds two plots after irrigation."
  },
  {
    "id": "wheat",
    "name": "Wild wheat",
    "category": "Plants",
    "group": "Wild grains",
    "job": "gatherer",
    "description": "Wheat adds 5% to gathering and 10% to harvests."
  },
  {
    "id": "barley",
    "name": "Wild barley",
    "category": "Plants",
    "group": "Wild grains",
    "job": "gatherer",
    "description": "Barley adds 5% to gathering and opens two dryland plots."
  },
  {
    "id": "berries",
    "name": "Berry bushes",
    "category": "Plants",
    "group": "Other plants",
    "job": "gatherer",
    "description": "Berry bushes add 15% to gathered food."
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
  g.exploration[job] += amount;
  const random = () => {
    g.randomSeed = ((g.randomSeed ?? 123456789) * 1664525 + 1013904223) >>> 0;
    return g.randomSeed / 4294967296;
  };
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
    "description": "Stone axes increase timber yield by 50%."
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
    "description": "Baskets add 25% to gathering and 100 spaces to each stockpile."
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
    "description": "Collected wood and hunting hides reveal shelter-making. Hide workers must prepare the hides before construction. Assign shelter builders to construct automatically; each completed shelter adds 2 population spaces."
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
    "description": "Construction practice reveals stronger dwellings. Builders upgrade shelters using 30 wood, 20 clay and 10 fibres over 100 worker-seconds. Each upgrade adds 2 population spaces; builders fall back to basic shelters when upgrade materials are unavailable."
  },
  {
    "id": "woodworking",
    "name": "Sharpened sticks",
    "era": 0,
    "requires": [],
    "milestones": {
      "wood": 20
    },
    "description": "Sharpened sticks increase hunting food by 20%.",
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
    "description": "Stone-tipped spears add 40% to hunting food."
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
    "description": "Fishing nets increase catches by 75%."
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
    "description": "Assign hearth keepers to burn wood for heat. Cooking uses 1 heat/s per food worker and improves food output by up to 20%. Without fuel, ordinary food production continues."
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
    "description": "Practice preparing hides reveals how to make durable clothing. Warm clothes improve all work by up to 25%."
  },
  {
    "id": "knives",
    "name": "Stone knives",
    "description": "Stone blades recover 30% more hides from each hunt.",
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
    "description": "Recognising tracks increases hunting food by 15%.",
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
    "description": "Group tactics give parties of three or more hunters 20% more food.",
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
    "description": "Flexible wood and fibres increase hunting food by 25%.",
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
    "description": "Sharing food with wolves increases hunting food by 15%.",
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
    "description": "Bone hooks improve catches by 30%.",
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
    "description": "Smoking catches adds 15% to fishing food while the hearth is lit.",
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
    "description": "Roasting adds 15% to hunting food while the hearth is lit.",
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
    "description": "Wild goats, farming and a sheltered settlement reveal animal keeping. Build an enclosure from wood and cord, then assign keepers to establish and grow a herd automatically."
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
    "description": "Successful care teaches more efficient herd management. Each animal keeper can now tend 6 goats instead of 4."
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
    "description": "Experience growing a healthy herd improves breeding. Tended goats reproduce 25% faster, within enclosure capacity."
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
    "description": "Become a lasting community. Add 5 population capacity."
  },
  {
    "id": "selection",
    "name": "Seed selection",
    "description": "Saving the best grain adds 50% of base harvest.",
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
    "description": "Stone sickles add 40% of base harvest.",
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
    "description": "A managed herd and timber ploughs add 100% of base harvest.",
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
    "description": "Experienced farmers cultivate six more plots and gain 50% of base harvest.",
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
    "description": "Grinding grain adds 20% of base harvest.",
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
    "description": "Plant remedies improve hide preparation by 25%.",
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
    "description": "Combining flax with prepared hides increases clothing output by 35%.",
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
    "description": "Groups of five or more hunters recover 50% extra hides.",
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
       description:'Better cutting edges increase stone collection by 40%.'},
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
      {id:'tinwashing',name:'Tin-bearing sands',requires:['chisels','irrigation'],activity:{miner:1200},
       milestones:{copper:100},description:'Tin washers recover heavy minerals from the river. Combine tin with copper to explore alloys.'},
      {id:'casting',name:'Bronze casting',requires:['tinwashing'],milestones:{tin:25,copper:120},
       description:'Cast bronze from tin and copper with charcoal. Bronze is needed for civic construction.'},
      {id:'bronzeBlades',name:'Bronze blades',requires:['casting'],milestones:{bronze:40},
       description:'Bronze blades improve timber yield by 35% and farm harvests by 30% of base.'},
      {id:'writing',name:'Writing',requires:['casting','preservation'],milestones:{pottery:120,bronze:20},
       description:'Scribes use clay tablets to record harvests and labour. Build a hall of records to organise new arrivals.'},
      {id:'stewards',name:'Village stewards',requires:['writing'],project:'archive',minPeople:25,milestones:{tablets:60},
       description:'Choose a profession for future arrivals under Public works. Existing workers stay in their jobs.'},
      {id:'city',name:'City charter',requires:['stewards','bronzeBlades'],project:'square',minPeople:40,milestones:{},
       description:'Your first city has a civic square, public records and a permanent workforce. Housing rises by 25.'},
    ],
  },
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
export const chapterTitle=(era:number)=>chapters[era].title;
type Work={id:string;name:string;requires:string;after?:string;cost:Record<string,number>;effect:string};
export const works:Work[]=[
  {id:'granary',name:'Village granary',requires:'agriculture',cost:{wood:120,stone:80},
   effect:'Adds 800 storage to each stockpile.'},
  {id:'kiln',name:'Shaft furnace',requires:'smelting',cost:{stone:250,clay:120,copper:30},
   effect:'Smelters produce 50% more copper from the same inputs.'},
  {id:'archive',name:'Hall of records',requires:'writing',cost:{wood:200,stone:300,tablets:60},
   effect:'At 25 residents, unlock a preferred job for new arrivals.'},
  {id:'square',name:'Civic square',requires:'stewards',after:'granary',cost:{stone:600,wood:350,bronze:120,tablets:100},
   effect:'At 40 residents, earn your city charter and 25 housing.'},
];
export const built=(g:Game,id:string)=>!!g.completed?.includes(id);
export function availableWorks(g:Game) {
  return works.filter(w=>g.tech.includes(w.requires)&&(!w.after||built(g,w.after))&&!built(g,w.id));
}
export function chooseWork(g:Game,id:string) {
  if(id && !availableWorks(g).some(w=>w.id===id))return g;
  return {...g,work:id};
}
// Deliver each material independently over at least three minutes.
// Switching projects preserves all prior deliveries.
function deliver(g:Game,dt:number) {
  if(!g.work)return;
  const work=works.find(w=>w.id===g.work);
  if(!work)return;
  g.delivered??={};
  const paid=g.delivered[work.id]??={};
  let complete=true;
  for(const [k,total] of Object.entries(work.cost)){
    const prior=paid[k]||0;
    const amount=Math.min(g.stock[k],total-prior,total*dt/180);
    g.stock[k]-=amount;
    paid[k]=Math.min(total,prior+amount);
    if(paid[k]<total-1e-7)complete=false;
  }
  if(complete){
    (g.completed??=[]).push(work.id);
    g.work='';
  }
}
export function nextGoal(g:Game){
  const has=(id:string)=>g.tech.includes(id);
  if(has('city'))return 'Your city charter is complete. You can keep growing the city.';
  if(has('stewards'))return !built(g,'granary')?'Build the granary to supply your civic square.':'Complete the civic square and reach 40 residents. Expand pottery storage if growth stalls.';
  if(has('writing'))return 'Assign scribes, complete the hall of records and reach 25 residents.';
  if(has('casting'))return 'Produce 20 bronze and 120 pottery. Practise farming and preserve grain in jars.';
  if(has('tinwashing'))return 'Collect 25 tin and smelt 120 copper to learn bronze casting.';
  if(has('smelting'))return 'Smelt 100 copper and practise mining for 1,200 worker-seconds. Farmers need river clay and seed selection for irrigation.';
  if(has('pits'))return 'Produce 60 ore and 30 charcoal. Share timber between hearths and charcoal pits.';
  if(has('prospecting'))return 'Gather 250 wood and run a fully fuelled hearth for 240 worker-seconds.';
  if(has('community'))return 'Learn stone axes, collect 400 stone and practise stone collection for 600 worker-seconds.';
  if(has('agriculture'))return 'Produce 35 pottery and 25 clothing to establish village traditions.';
  if(has('seeds'))return 'Reach 600 gatherer worker-seconds to cultivate the first fields.';
  return 'Hunt to find fresh water and gather wild grain. Experience belongs to the whole village.';
}

export const initialState = (): Game => ({
  version: 1,
  discoveries: [],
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
    g.version === 1 &&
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
    (g.herd === undefined ||
      (!!g.herd &&
        count(g.herd.goats) &&
        count(g.herd.establishment) &&
        g.herd.establishment <= 1 &&
        count(g.herd.enclosures) &&
        Number.isInteger(g.herd.enclosures) &&
        count(g.herd.enclosureProgress) &&
        g.herd.enclosureProgress < 1 &&
        g.herd.goats <= g.herd.enclosures * 8)) &&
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
        typeof g.settings.showHuntingGuide === 'boolean')) &&
    (g.produced === undefined ||
      (!!g.produced &&
        typeof g.produced === 'object' &&
        Object.values(g.produced).every(count))) &&
    count(g.population) &&
    Number.isInteger(g.population) &&
    g.population >= 5 &&
    g.population <= 10000 &&
    typeof g.paused === 'boolean' &&
    count(g.time) &&
    count(g.savedAt) &&
    !!g.stock &&
    Object.keys(resources).every(
      (k) =>
        ([
          'preparedhides',
          ...industryNodes.map(n=>n.id),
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
    new Set(g.tech).size === g.tech.length &&
    (g.work===undefined || g.work==='' || availableWorks(g).some(w=>w.id===g.work)) &&
    (g.preferred===undefined || g.preferred==='' || (g.tech.includes('stewards') &&
       jobs.some(j=>j.id===g.preferred && unlocked(g,j.tech)))) &&
    !!g.workers &&
    Object.entries(g.workers).every(
      ([id, n]) =>
        count(n) &&
        Number.isInteger(n) &&
        (retiredJobs.has(id) || jobs.some((j) => j.id === id && unlocked(g, j.tech))),
    ) &&
    Object.values(g.workers).reduce((a, b) => a + b, 0) <= g.population
  );
}
export const unlocked = (g: Game, t?: string) =>
  !t ||
  g.tech.includes(t) ||
  (t === 'clayworking' && g.tech.includes('pottery'));
export const housing = (g: Game) =>
  10 + (knows(g,'city')?25:0) + (found(g,'spring') ? 2 : 0) +
  (g.shelters || 0) * 2 +
  (g.upgradedShelters || 0) * 2 +
  g.buildings.home * 5 +
  (g.tech.includes('community') ? 5 : 0);
export const capacity = (g: Game, _k: string) =>
  500 + (built(g,'granary')?800:0) +
  g.buildings.warehouse * 500 +
  Math.floor(g.stock.pottery || 0) * 2 +
  (g.legacyStorage || 0) +
  (knows(g,'basketry') ? 100 : 0) + (knows(g,'preservation') ? 300 : 0);
export const workerCost = (g: Game) =>
  Math.ceil(30 * Math.pow(1.12, g.population - 5));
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
  if (!Object.entries(c).every(([k, v]) => (g.stock[k] || 0) >= v))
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
    g.population - Object.values(g.workers).reduce((a, b) => a + b, 0);
  if (n + delta < 0 || delta > free) return g;
  return { ...g, workers: { ...g.workers, [id]: n + delta } };
}
export function recruit(g: Game) {
  const n = structuredClone(g);
  if (n.population >= housing(n) || !pay(n, { food: workerCost(n) })) return g;
  n.population++;
  return n;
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
        (!!g.discoveries?.includes('wildgoats') && (g.shelters || 0) > 0)) &&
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
      g.tech.push(t.id);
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
    const plots = 4 + (found(g,'barley') ? 2 : 0) +
      (knows(g,'irrigation') ? 6 + (found(g,'rice') ? 2 : 0) : 0) +
      (knows(g,'surplus') ? 6 : 0);
    return {name:'Fertile plots', limit:plots, recovery:0,
      factor:workers > plots ? 0.35 + 0.65 * plots / workers : 1};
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
  const add = (key:string, amount:number, condition=true) => {
    if (condition && knows(g,key)) entries.push([key,amount]);
  };
  const find = (key:string, amount:number) => {
    if (found(g,key)) entries.push([key,amount]);
  };
  if (id==='hunter' && resource==='food') {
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
    find('wheat',.1); add('selection',.5); add('sickles',.4);
    add('plough',1); add('surplus',.5); add('grinding',.2);
  }
  if (id==='hideworker') add('medicine',.25);
  if (id==='tanner') add('linen',.35);
  if (id==='knapper') add('chisels',.4);
  if (id==='woodcutter') add('bronzeBlades',.35);
  if (id==='farmer') add('bronzeBlades',.3);
  if (id==='smelter' && built(g,'kiln')) entries.push(['Shaft furnace',.5]);
  return entries;
}
const bonusSum = (entries:[string,number][]) =>
  entries.reduce((sum,[,v])=>sum+v,0);
const clothingBonus = (g:Game) => Math.min(.25,(g.stock.clothing||0)/200);
function yieldScale(g:Game,id:string,k:string,cooking:number) {
  return (1+bonusSum(modifiers(g,id,k,cooking))) * (environment(g,id)?.factor ?? 1);
}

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
    const parts=modifiers(g,id,key,cooking);
    const perWorker=base*(1+bonusSum(parts))*(1+clothing)*(1+cooking)*(env?.factor??1);
    const bonuses=parts.map(([key,value])=>({
      name: technologies.find(t=>t.id===key)?.name || compendium.find(e=>e.id===key)?.name || key,
      value,
    }));
    return {key,base,bonuses,perWorker,clothing,cooking,
      total:actual[id+'/'+key]||0};
  });
}

export function heatSupply(g: Game, dt = 1) {
  const cookingDemand = jobs
    .filter((j) => j.group === 'food' && unlocked(g, j.tech))
    .reduce((sum, j) => sum + (g.workers[j.id] || 0), 0);
  const keepers =
    g.tech.includes('fire') && !g.paused && foodBalance(g, false) > 1e-9
      ? g.workers.hearthkeeper || 0
      : 0;
  const wood = Math.min(g.stock.wood || 0, keepers * 0.5 * dt);
  const productivity =
    1 + clothingBonus(g);
  const potteryWork =
    !g.paused && g.tech.includes('pottery') && foodBalance(g, false) > 1e-9
      ? Math.min(
          (g.workers.potter || 0) * productivity,
          (g.stock.clay || 0) / (0.5 * dt),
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
export function upgradingShelter(g: Game) {
  return (
    g.tech.includes('dwellings') &&
    (g.upgradedShelters || 0) < (g.shelters || 0) &&
    ['wood', 'clay', 'fibres'].every((k) => (g.stock[k] || 0) > 0)
  );
}
export function jobInputs(g: Game, id: string): Record<string, number> {
  return id === 'shelterbuilder' && upgradingShelter(g)
    ? { wood: 0.3, clay: 0.2, fibres: 0.1 }
    : jobs.find((j) => j.id === id)?.input || {};
}
export function herdActivity(g: Game, dt = 1) {
  const herd = g.herd;
  const keepers =
    g.tech.includes('animalkeeping') && !g.paused
      ? g.workers.animalkeeper || 0
      : 0;
  const capacity = (herd?.enclosures || 0) * 8;
  const goats = herd?.goats || 0;
  const tended = Math.min(
    goats,
    keepers * (g.tech.includes('herdmanagement') ? 6 : 4),
  );
  const establishing = goats === 0 && capacity >= 2;
  const feed = establishing ? keepers * 0.2 : tended * 0.1;
  const fraction =
    feed > 0 ? Math.min(1, (g.stock.food || 0) / (feed * dt)) : 0;
  return {
    capacity,
    tended: tended * fraction,
    feed: feed * fraction,
    output: tended * fraction * 0.5,
    effort: establishing ? keepers * fraction : 0,
  };
}
export function foodBalance(g: Game, cooking = true) {
  const cookingBonus = cooking ? heatSupply(g).bonus : 0;
  const bonus = 1 + clothingBonus(g);
  const herd = herdActivity(g);
  let rate = -g.population * 0.15 + herd.output - herd.feed;
  for (const j of jobs)
    if (unlocked(g, j.tech)) {
      const amount =
        (g.workers[j.id] || 0) *
        bonus *
        (j.group === 'food' ? 1 + cookingBonus : 1);
      rate +=
        amount *
        ((j.output.food ? j.output.food * yieldScale(g,j.id,'food',cookingBonus) : 0) -
          (j.input.food || 0));
    }
  return rate;
}
export function waitingForFood(g: Game, id: string) {
  return (
    jobs.find((j) => j.id === id)?.group !== 'food' && foodBalance(g) <= 1e-9
  );
}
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
    const upgrading = j.id === 'shelterbuilder' && upgradingShelter(g);
    const inputs = jobInputs(g, j.id);
    if (upgrading)
      amount = Math.min(amount, (1 - (g.dwellingProgress || 0)) * 100);
    if (j.id === 'potter') {
      if (heat.potteryWork < workers * bonus - 1e-9) blocked?.push(j.id);
      amount = heat.potteryWork * dt;
    }
    if (amount <= 0) continue;
    let fraction = 1;
    for (const [k, v] of Object.entries(inputs))
      fraction = Math.min(fraction, (g.stock[k] || 0) / (v * amount));
    if (fraction < 0.999) blocked?.push(j.id);
    amount *= Math.max(0, fraction);
    const activeWorkerTime =
      amount / (bonus * (j.group === 'food' ? 1 + heat.bonus : 1));
    g.activity ??= {};
    g.activity[j.id] = (g.activity[j.id] || 0) + activeWorkerTime;
    for (const [k, v] of Object.entries(inputs))
      g.stock[k] = Math.max(0, g.stock[k] - v * amount);
    for (const [k, v] of Object.entries(j.output)) {
      const output =
        v *
        amount *
        yieldScale(g, j.id, k, heat.bonus);
      if (outputLog) outputLog[j.id+'/'+k]=output/dt;
      if (k === 'enclosures') {
        g.herd ??= {
          goats: 0,
          establishment: 0,
          enclosures: 0,
          enclosureProgress: 0,
        };
        const progress = g.herd.enclosureProgress + output;
        const completed = Math.floor(progress + 1e-9);
        g.herd.enclosures += completed;
        g.herd.enclosureProgress = Math.max(0, progress - completed);
        continue;
      }
      if (k === 'shelters') {
        if (upgrading) {
          const progress = (g.dwellingProgress || 0) + output;
          const completed = Math.floor(progress + 1e-9);
          g.upgradedShelters = (g.upgradedShelters || 0) + completed;
          g.dwellingProgress = Math.max(0, progress - completed);
          continue;
        }
        const progress = (g.shelterProgress || 0) + output;
        const completed = Math.floor(progress + 1e-9);
        g.shelters = (g.shelters || 0) + completed;
        g.shelterProgress = Math.max(0, progress - completed);
        continue;
      }
      g.stock[k] = Math.min(capacity(g, k), (g.stock[k] || 0) + output);
      if (g.produced) g.produced[k] = (g.produced[k] || 0) + output;
    }
  }
  g.stock.food = Math.max(0, g.stock.food - g.population * 0.15 * dt);
  regenerate(g,dt,!!foodReady);
  // New finds affect the next tick, not workers later in this tick.
  for (const id of ['gatherer','hunter']) explore(g,id,(g.workers[id]||0)*dt);
  if (heat.supply>0) {
    g.activity ??= {};
    g.activity.hearthkeeper=(g.activity.hearthkeeper||0)+heat.supply*dt/4;
  }
  if (g.herd) {
    g.activity ??= {};
    g.activity.goatcare = (g.activity.goatcare || 0) + animals.tended * dt;
    g.stock.food = Math.min(
      capacity(g, 'food'),
      g.stock.food + animals.output * dt,
    );
    if (g.produced)
      g.produced.food = (g.produced.food || 0) + animals.output * dt;
    if (g.herd.goats === 0) {
      g.herd.establishment = Math.min(
        1,
        g.herd.establishment + (animals.effort * dt) / 100,
      );
      if (g.herd.establishment >= 1 - 1e-9 && animals.capacity >= 2) {
        g.herd.establishment = 1;
        g.herd.goats = 2;
      }
    } else {
      const previousGoats = g.herd.goats;
      g.herd.goats = Math.min(
        animals.capacity,
        g.herd.goats +
          ((animals.tended * dt) / 600) *
            (g.tech.includes('breeding') ? 1.25 : 1),
      );
      g.activity.goatgrowth =
        (g.activity.goatgrowth || 0) +
        Math.max(0, g.herd.goats - previousGoats);
    }
  }
  deliver(g,dt);
  g.time += dt;
  discover(g);
}
export function advance(g: Game, seconds: number) {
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
  let remaining = Math.min(seconds, 28800);
  while (remaining > 0) {
    const dt = Math.min(1, remaining);
    step(n, dt);
    if (n.settings?.autoGrowth !== false)
      while (n.population < housing(n) && n.stock.food >= workerCost(n)) {
        n.stock.food -= workerCost(n);
        n.population++;
        if(n.preferred && knows(n,'stewards')){
          n.workers[n.preferred]=(n.workers[n.preferred]||0)+1;
        }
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
  if (g.settings) fresh.settings = { ...g.settings };
  return fresh;
}

export function settlementNeeds(g: Game): { node: string; message: string }[] {
  const visible = visibleConcepts(g);
  const needs: { node: string; message: string }[] = [];
  const add = (node: string, message: string) => {
    if (visible.has(node)) needs.push({ node, message });
  };
  const idle =
    g.population - Object.values(g.workers).reduce((a, b) => a + b, 0);
  if (idle > 0)
    add(
      'population',
      `${idle} ${idle === 1 ? 'person is' : 'people are'} unassigned.`,
    );
  if (g.population >= housing(g))
    add(
      visible.has('shelterbuilder') ? 'shelterbuilder' : 'population',
      visible.has('shelterbuilder')
        ? 'Population capacity reached—assign shelter builders.'
        : 'Your camp has reached its population capacity.',
    );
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
          : 'Animal keepers need stored food to tend the herd.',
      );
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
  if (visible.has('shelterbuilder') && !visible.has('hideworker'))
    add('shelterbuilder','Prepare hides by collecting 10 stone and hunting for 3 hides.');
  if (knows(g,'seeds') && !knows(g,'agriculture'))
    add('gatherer','Keep gathering wild grain to learn cultivation.');
  return needs;
}
