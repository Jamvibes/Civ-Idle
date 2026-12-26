'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import BuilderFocus from '@/components/builder-focus';
import LineArt from '@/components/line-art';
import { separateNodes } from '@/lib/node-layout';
import { Input } from '@/components/ui/input';
import {
  Users,
  Sprout,
  Hammer,
  Pickaxe,
  Hand,
  BookOpen,
  LockKeyhole,
  ArrowRight,
  X,
  Focus,
} from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import {
  atlas, calendarSeconds, policy, built, jobs, luxuries, exportCost, works, builderSpeed, percentChange, builderUpgrades, workFraction,
  resources,
  technologies,
  unlocked,
  idlePeople, visibleConcepts, teamSize, setOrder, methodOptions, chooseMethod, methodFor, populationGrowth,
  waitingForFood,
  assign,
  capacity,
  ration, foodWorkforce, shelterBeds, shelterCapacity,
  heatSupply,
  industryNodes,
  productionDetails,
  environment,
  housing,
  jobInputs,
  crewPreview,
  settlementNeeds,
  herdActivity, crops, fieldMix, headCount, stockList, farmPriority, releaseAnimal,
  type Game,
} from '@/lib/game';

type Concept = { id: string; x: number; y: number };
const defaultPositions: Concept[] = [
  ...industryNodes,
  {id:'gold',x:2360,y:995},{id:'silver',x:2570,y:995},{id:'spices',x:2360,y:1210},
  { id: 'builder', x: 340, y: 995 },
  { id: 'hideworker', x: 570, y: 1370 },
  { id: 'preparedhides', x: 790, y: 1370 },
  { id: 'animalkeeper', x: 100, y: 1170 },
  { id: 'goats', x: 330, y: 1170 },
  { id: 'publicworks', x: 540, y: 1170 },
  { id: 'enclosures', x: 760, y: 1170 },
  { id: 'fibrecollector', x: 1220, y: 130 },
  { id: 'fibres', x: 1450, y: 130 },
  { id: 'cordmaker', x: 1650, y: 300 },
  { id: 'cord', x: 1450, y: 470 },
  { id: 'shelters', x: 950, y: 980 },
  { id: 'fisher', x: 1010, y: 490 },
  { id: 'hearthkeeper', x: 550, y: 340 },
  { id: 'heat', x: 780, y: 340 },
  { id: 'cooking', x: 1000, y: 340 },
  { id: 'gatherer', x: 120, y: 120 },
  { id: 'hunter', x: 330, y: 100 },
  { id: 'food', x: 160, y: 300 },
  { id: 'hides', x: 545, y: 105 },
  { id: 'tanner', x: 750, y: 110 },
  { id: 'clothing', x: 965, y: 150 },
  { id: 'farmer', x: 90, y: 490 },
  { id: 'population', x: 385, y: 315 },
  { id: 'woodcutter', x: 115, y: 700 },
  { id: 'wood', x: 340, y: 580 },
  { id: 'knapper', x: 355, y: 815 },
  { id: 'stone', x: 560, y: 760 },
  { id: 'claydigger', x: 980, y: 830 },
  { id: 'clay', x: 990, y: 625 },
  { id: 'potter', x: 790, y: 775 },
  { id: 'pottery', x: 720, y: 975 },
];
const number = (v: number) =>
  v.toLocaleString('en', { notation:v>=100000?'compact':'standard', maximumFractionDigits: 2 });
export default function ConceptMap({
  stockFocus,
  clearStockFocus,
  game,
  ready,
  blocked,
  onChange,
  showHuntingGuide,
  onDismissGuide,
}: {
  stockFocus: {id:string}|null;
  clearStockFocus: ()=>void;
  showHuntingGuide: boolean;
  onDismissGuide: () => void;
  game: Game;
  ready: boolean;
  blocked: string[];
  onChange: (fn: (g: Game) => Game) => void;
}) {
  const [localSelection, setLocalSelection] = useState<string | null>(null);
  const selected=stockFocus?.id??localSelection;
  function setSelected(id:string|null){
    if(stockFocus)clearStockFocus();
    setLocalSelection(id);
  }
  const needs = ready ? settlementNeeds(game) : [];
  const growth=populationGrowth(game);
  const foodTeam=selected==='population'||selected==='food'?foodWorkforce(game):null;
  const showNeeds = game.settings?.showSettlementNeeds !== false;
  const showSidebar = selected !== null || showHuntingGuide;
  const [zoom, setZoom] = useState(1);
  useEffect(()=>{
    if(window.matchMedia('(max-width: 720px)').matches)setZoom(Math.max(.6,Math.min(.95,(viewport.current?.clientWidth||360)/480)));
  },[]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [moving, setMoving] = useState<Concept | null>(null);
  const [motion, setMotion] = useState<Concept[] | null>(null);
  const motionRef = useRef<Concept[] | null>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const drag = useRef<{
    id: string;
    x: number;
    y: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const positions = defaultPositions.map((n) => {
    const saved = motion?.find(p => p.id === n.id) || game.nodePositions?.[n.id];
    return moving?.id === n.id
      ? moving
      : saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)
        ? {
            id: n.id,
            x: Math.max(70, Math.min(2730, saved.x)),
            y: Math.max(70, Math.min(1430, saved.y)),
          }
        : n;
  });
  const moveNodes = (id: string, x: number, y: number, save = false) => {
    const visibleNow = visibleConcepts(game);
    const start = (motionRef.current || positions).filter(p => visibleNow.has(p.id));
    const target = separateNodes(start.map(p => p.id === id ? { id, x, y } : p), id);
    cancelAnimationFrame(frame.current);
    if (save) onChange(g => ({ ...g, nodePositions: { ...g.nodePositions, ...Object.fromEntries(target.map(p => [p.id, { x: p.x, y: p.y }])) } }));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const began = performance.now();
    const tick = (now: number) => {
      const t = reduced ? 1 : Math.min(1, (now - began) / 220);
      const ease = 1 - Math.pow(1 - t, 3);
      const current = target.map(p => {
        const old = start.find(n => n.id === p.id) || p;
        return p.id === id ? p : { id: p.id, x: old.x + (p.x - old.x) * ease, y: old.y + (p.y - old.y) * ease };
      });
      motionRef.current = current;
      setMotion(current);
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else if (save) { motionRef.current = null; setMotion(null); }
    };
    frame.current = requestAnimationFrame(tick);
  };
  const savePosition = (id: string, x: number, y: number) => moveNodes(id, x, y, true);
  const free =
    idlePeople(game);
  const job = jobs.find((j) => j.id === selected);
  const resource = selected ? resources[selected] : undefined;
  const heat = heatSupply(game);
  const habitat = job && environment(game,job.id);
  const details = job ? productionDetails(game,job.id) : [];
  const precise = (v:number) => v.toLocaleString('en',{maximumFractionDigits:3});
  const animals = herdActivity(game);
  const methodArt:Record<string,string>={tractors:'tractor',steamPlough:'tractor',millFarm:'river',terraces:'Fields',robots:'compute',hydro:'herbs',sawmill:'saw',logging:'saw',rail:'railcar',solar:'energy',drills:'ministry',woven:'clothing',assembly:'circuits',furnace:'steel',press:'tablets',electric:'energy'};
  const artFor=(id:string)=>methodArt[game.methods?.[id]||'']||id;
  const priorities=<><option value={0}>Off</option><option value={1}>Low</option><option value={2}>Normal</option><option value={4}>High</option></>;
  const project=works.find(w=>w.id===game.work);
  const crew=crewPreview(game);
  const concepts: Record<
    string,
    { name: string; description: string; summary: string }
  > = {
    publicworks:{
      name:'Public works',
      description:project?project.name+' · '+project.effect:'Choose a project in Public works above the map. Use Builders to set its priority.',
      summary:project?Math.floor(workFraction(game,project)*100+1e-8)+'% built':'No project',
    },
    goats: {
      name: 'Livestock',
      description: `${number(animals.tended)} animals tended, producing ${number(animals.output)} food/s and consuming ${number(animals.feed)} food/s. Keepers automatically grow the herd toward enclosure capacity. Animals remain safe when food or labour runs out.`,
      summary: `${number(headCount(game))} / ${animals.capacity}`,
    },
    enclosures: {
      name: 'Enclosures',
      description: `Each enclosure holds 8 animals and costs 20 wood plus 10 cord. Builders keep construction progress during shortages. Next enclosure: ${number((game.herd?.enclosureProgress || 0) * 100)}%.`,
      summary: `${game.herd?.enclosures || 0} built · ${number((game.herd?.enclosureProgress || 0) * 100)}% next`,
    },
    shelters: {
      name: 'Shelters',
      description: `${game.shelters || 0} completed shelters provide ${shelterCapacity(game)} extra population spaces. Each shelter houses ${shelterBeds(game)} people, plus two when upgraded. Total capacity is ${housing(game)}. Upgraded dwellings: ${game.upgradedShelters || 0}. Next shelter: ${number((game.shelterProgress || 0) * 100)}%. Upgrade progress: ${number((game.dwellingProgress || 0) * 100)}%. Set priorities in Builders. Each new shelter takes 20 wood and 10 prepared hides. Upgrades take 30 wood, 20 clay and 10 fibres.`,
      summary: `${game.shelters || 0} built · ${number((game.shelterProgress || 0) * 100)}% next`,
    },
    heat: {
      name: 'Heat',
      description: `${number(heat.supply)} heat/s supplied; ${number(heat.cookingUsed)} used by cooking and ${number(heat.potteryUsed)} by pottery out of ${number(heat.demand)} needed. Surplus heat dissipates; it is never stockpiled. Each hearth keeper burns 0.5 wood/s for 4 heat/s.`,
      summary: `${number(heat.supply)} supply / ${number(heat.used)} used`,
    },
    cooking: {
      name: 'Cooking',
      description:
        'Automatic cooking needs 1 heat/s per assigned food worker. Full heat provides +20% food. Shortages reduce the bonus proportionally. Hunting, gathering and farming continue without heat.',
      summary: `${percentChange(heat.bonus)} food`,
    },
  };
  const name = (id: string) =>
    id === 'population'
      ? 'Your people'
      : jobs.find((j) => j.id === id)?.name ||
        resources[id]?.name ||
        concepts[id]?.name ||
        id;
  const visible = visibleConcepts(game);
  const [folded,setFolded]=useState<string[]>([]);
  const groups=Object.entries({
    Fields:['farmer','fisher','animalkeeper','goats','enclosures'],
    Crafts:['fibrecollector','fibres','cordmaker','cord','tanner','hideworker','clothing','preparedhides'],
    Metals:['miner','ore','burner','charcoal','smelter','copper','founder','bronze','tinwasher','tin','smith','iron'],
    Industry:['wright','parts','collier','coal','steelworker','steel','generator','energy'],
    Space:['chemist','fuel','pilot','cargo'],
    Research:['scribe','tablets','scholar','learning','technician','circuits','programmer','compute']
  }).map(([label,ids])=>({label,members:positions.filter(n=>ids.includes(n.id)&&visible.has(n.id))}))
    .filter(group=>group.members.length>=3);
  const toggle=(label:string)=>{
    setSelected(null);
    setFolded(prev=>collapsed.some(g=>g.label===label)?prev.filter(x=>x!==label):[...new Set([...prev,label])]);
  };
  const order=game.orders?.[job?.id||'']||{count:0};
  const product=job?Object.keys(job.output)[0]:'';
  const ingredient=job?Object.keys(jobInputs(game,job.id))[0]:'';
  const choices=job&&details[0]?methodOptions(game,job,details[0]):[];
  const recipe=choices.find(m=>m.selected);
  const availableJobs = jobs.filter((j) => visible.has(j.id));
  const matches = (id: string) =>
    name(id).toLowerCase().includes(query.trim().toLowerCase()) &&
    (category === 'all' ||
      (category === 'resources'
        ? !!resources[id]
        : category === 'people'
          ? id === 'population'
          : jobs.some((j) => j.id === id)));
  const filtering = query.trim() !== '' || category !== 'all';
  let edges = availableJobs.flatMap((j) => [
    ...Object.entries(jobInputs(game, j.id)).map(([k, v]) => ({
      from: k,
      to: j.id,
      label: `${precise(j.id===job?.id?recipe?.costs.find(c=>c.key===k)?.rate??v:v)}/s per worker`,
      kind: 'input',
    })),
    ...Object.entries(j.output).map(([k, v]) => ({
      from: j.id,
      to: k,
      label: j.id===job?.id&&recipe?`${precise(recipe.output)}/s per worker`:`${precise(v)}/s base`,
      kind: 'output',
    })),
  ]);
  const buildEdges=new Map<string,typeof crew>();
  for(const row of crew){
    const output=row.id==='project'?'publicworks':row.id==='upgrades'?'shelters':row.id;
    for(const k of Object.keys(row.cost)){
      if(row.id==='project'&&project&&(game.delivered?.[project.id]?.[k]||0)>=row.cost[k])continue;
      buildEdges.set(k,[...(buildEdges.get(k)||[]),row]);
    }
    buildEdges.set(output,[...(buildEdges.get(output)||[]),row]);
  }
  for(const [id,rows] of buildEdges){
    const input=!!resources[id];
    edges.push({from:input?id:'builder',to:input?'builder':id,kind:'project',
      label:rows.map(r=>r.name+' · '+(input?number(r.cost[id])+' required':number(r.done)+' labour/s')).join(' / ')});
  }
  if (visible.has('heat'))
    edges.push(
      {
        from: 'hearthkeeper',
        to: 'heat',
        label: '4 heat/s per worker with fuel',
        kind: 'output',
      },
      {
        from: 'heat',
        to: 'cooking',
        label: `${number(heat.cookingUsed)} heat/s used`,
        kind: 'input',
      },
      {
        from: 'cooking',
        to: 'food',
        label: `${percentChange(heat.bonus)} food output`,
        kind: 'effect',
      },
    );
  if (visible.has('wood'))
    edges.push({
      from: 'gatherer',
      to: 'wood',
      label: 'Chance find: 1 wood · 6% per worker-second',
      kind: 'output',
    });
  edges.push({
    from: 'food',
    to: 'population',
    label: `${number(game.population * ration(game))} food/s upkeep · ${number(growth.beds)} free beds`,
    kind: 'input',
  });
  if (visible.has('potter'))
    edges.push({
      from: 'heat',
      to: 'potter',
      label: `${number(heat.potteryUsed)} / ${number(heat.potteryDemand)} heat/s`,
      kind: 'input',
    });
  if(animals.wool)edges.push({from:'goats',to:'fibres',kind:'output',label:number(animals.wool)+' wool fibres/s'});
  if(game.fields&&fieldMix(game).flax)edges.push({from:'farmer',to:'fibres',kind:'output',label:number(fieldMix(game).flax*100)+'% flax'});
  for (const j of availableJobs) {
    if (j.id === 'animalkeeper')
      edges.push(
        {
          from: 'food',
          to: 'animalkeeper',
          label: `${number(animals.feed)} food/s feeding`,
          kind: 'input',
        },
        {
          from: 'animalkeeper',
          to: 'goats',
          label: 'Establish and tend herd automatically',
          kind: 'output',
        },
        {
          from: 'enclosures',
          to: 'goats',
          label: `${animals.capacity} spaces`,
          kind: 'output',
        },
        {
          from: 'goats',
          to: 'food',
          label: `${number(animals.output)} food/s`,
          kind: 'output',
        },
      );
    if (j.id!=='builder'&&visible.has('clothing'))
      edges.push({
        from: 'clothing',
        to: j.id,
        label: `${percentChange(Math.min(0.25, game.stock.clothing / 200))} productivity`,
        kind: 'effect',
      });
  }
  edges = edges.filter((e) => visible.has(e.from) && visible.has(e.to));
  if (visible.has('shelters'))
    edges.push({
      from: 'shelters',
      to: 'population',
      label: `+${shelterCapacity(game)} population capacity`,
      kind: 'output',
    });
  const connected = edges.filter(
    (e) => e.from === selected || e.to === selected,
  );
  const neighbors = new Set(connected.flatMap((e) => [e.from, e.to]));
  const inputs = connected.filter((e) => e.to === selected),
    outputs = connected.filter((e) => e.from === selected);
  const isLocked = (id: string) => {
    const j = jobs.find((j) => j.id === id);
    return !!j && !unlocked(game, j.tech);
  };
  // Compute links before folding. Temporarily reveal only groups on this path.
  const collapsed=groups.filter(group=>folded.includes(group.label)&&!query.trim()&&category==='all'&&
    !group.members.some(n=>n.id===selected||neighbors.has(n.id)));
  for(const group of collapsed)for(const node of group.members)visible.delete(node.id);
  edges=edges.filter(e=>visible.has(e.from)&&visible.has(e.to));
  const producers=new Set(inputs.filter(e=>e.kind!=='effect').map(e=>e.from));
  const boosters=new Set(inputs.filter(e=>e.kind==='effect').map(e=>e.from));
  const users=new Set(outputs.filter(e=>e.kind!=='effect').map(e=>e.to));
  const effects=new Set(outputs.filter(e=>e.kind==='effect').map(e=>e.to));
  const outposts=resource&&game.camps?atlas(game).filter(d=>game.camps?.[d.id]?.product===selected):[];
  const shown=positions.filter(n=>visible.has(n.id)||collapsed.some(group=>group.members[0].id===n.id));
  const width=Math.max(480,...shown.map(n=>n.x+92));
  const height=Math.max(420,...shown.map(n=>n.y+92));
  const viewport=useRef<HTMLDivElement>(null);
  function centreNode(id:string){
    const node=document.getElementById('concept-'+id);
    if(!node)return;
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'center',inline:'center'});
  }
  useEffect(()=>{
    if(!stockFocus)return;
    setQuery('');
    setCategory('all');
    const handle=requestAnimationFrame(()=>centreNode(stockFocus.id));
    return ()=>cancelAnimationFrame(handle);
  },[stockFocus]);
  const results=shown.filter(n=>visible.has(n.id)&&matches(n.id));
  function locate(id:string){
    setSelected(id);
    requestAnimationFrame(()=>document.getElementById('concept-'+id)?.scrollIntoView({block:'nearest',inline:'nearest'}));
  }
  function changeZoom(next:number){
    const el=viewport.current;
    if(!el)return;
    const x=(el.scrollLeft+el.clientWidth/2)/zoom,y=(el.scrollTop+el.clientHeight/2)/zoom;
    setZoom(next);
    requestAnimationFrame(()=>el.scrollTo(x*next-el.clientWidth/2,y*next-el.clientHeight/2));
  }
  return (
    <section
      className="concept-explorer"
      aria-label="Settlement concept network"
    >
      <div className="map-toolbar">
        <div>
          <h2>Your living settlement</h2>
          <p>
            Drag circles to arrange them, or use Shift and the arrow keys.
          </p>
        </div>
        <div className="map-zoom">
          <button
            aria-label="Zoom out"
            disabled={zoom <= 0.5}
            onClick={() => changeZoom(Math.max(.5,zoom-.1))}
          >
            −
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            aria-label="Zoom in"
            disabled={zoom >= 1.3}
            onClick={() => changeZoom(Math.min(1.3,zoom+.1))}
          >
            +
          </button>
          <button
            aria-label="Reset map view"
            onClick={() => {
              setZoom(Math.max(.6,Math.min(1,(viewport.current?.clientWidth||480)/480)));
              viewport.current?.scrollTo(0,0);
              setSelected(null);
            }}
          >
            <Focus size={18} />
          </button>
        </div>
      </div>
      {!query.trim()&&category==='all'&&groups.length>0&&<div className="industry-folds">
        {groups.map(({label})=><button key={label} aria-expanded={!collapsed.some(g=>g.label===label)} onClick={()=>toggle(label)}>
          {collapsed.some(g=>g.label===label)?'+':'−'} {label}
        </button>)}
      </div>}
      {shown.length>5&&<div className="map-search-tools">
        <Input
          aria-label="Search discovered nodes"
          placeholder="Search discovered nodes…"
          value={query}
          onKeyDown={e=>{if(e.key==='Enter'&&results.length)locate(results[0].id)}}
          onChange={(e) => setQuery(e.target.value)}
        />
        {['all', 'resources', 'occupations', 'people'].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
        <span role="status">
          {results.length}{' '}
          matches
        </span>
        <button
          onClick={() => {
            setQuery('');
            setCategory('all');
          }}
        >
          Clear filters
        </button>
        <button
          disabled={!ready}
          onClick={() => onChange((g) => ({ ...g, nodePositions: {} }))}
        >
          Reset layout
        </button>
        {query.trim()&&results.slice(0,5).map(n=><button key={n.id} onClick={()=>locate(n.id)}>{name(n.id)}</button>)}
      </div>}
      {resource&&<div className="resource-trace" aria-label={'Connections for '+resource.name}>
        <strong>{resource.name}</strong>
        {[{title:'Produced by',ids:producers,cls:'in-color'},{title:'Used by',ids:users,cls:'out-color'},{title:'Boosted by',ids:boosters,cls:'in-color'}].map(({title,ids,cls})=>
          ids.size>0&&<div key={title} className={cls}>
            <span>{title}</span>
            {[...ids].map(id=><button type="button" key={id} onClick={()=>centreNode(id)}>{name(id)}</button>)}
          </div>)}
        {effects.size>0&&<span>Boosts {effects.size} occupations</span>}
        {outposts.length>0&&<span>Outposts · {outposts.map(d=>d.name).join(', ')}</span>}
        {game.trade&&[game.trade.from,game.trade.to,'freight'].includes(selected||'')&&
          <span>Market · {name(game.trade.from)} → {name(game.trade.to)}</span>}
        {!connected.length&&<span>{luxuries.includes(selected||'')?'Found on expeditions or through outposts':'No local connections discovered yet'}</span>}
        <button className="clear-trace" type="button" onClick={()=>setSelected(null)} aria-label="Clear resource highlights"><X size={16}/></button>
      </div>}
      <div className={`map-body${showSidebar ? '' : ' map-body-expanded'}`}>
        <div
          ref={viewport}
          className="map-scroll"
          tabIndex={0}
          aria-label="Scrollable concept map. Use arrow keys or scroll to explore."
        >
          <div className="chart-frame" style={{width:width*zoom,height:height*zoom}}>
            <div
              className="concept-canvas"
              style={{ transform: `scale(${zoom})` }}
            >
              <svg
                className="concept-lines"
                viewBox="0 0 2800 1500"
                aria-hidden="true"
              >
                <defs>
                  {['in', 'out', 'quiet'].map((c) => (
                    <marker
                      key={c}
                      id={`arrow-${c}`}
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="7"
                      markerHeight="7"
                      orient="auto-start-reverse"
                    >
                      <path
                        d="M 0 0 L 10 5 L 0 10 z"
                        fill={
                          c === 'in'
                            ? '#e0ad7c'
                            : c === 'out'
                              ? '#97cfb1'
                              : '#7996b2'
                        }
                      />
                    </marker>
                  ))}
                </defs>
                {edges
                  .filter(
                    (e) =>
                      e.kind !== 'effect' ||
                      e.from === selected ||
                      e.to === selected,
                  )
                  .map((e, i) => {
                    const a = positions.find((n) => n.id === e.from)!,
                      b = positions.find((n) => n.id === e.to)!;
                    const dx = b.x - a.x,
                      dy = b.y - a.y,
                      len = Math.max(1, Math.hypot(dx, dy)),
                      r = 64;
                    const tasks=e.kind==='project'?buildEdges.get(e.from==='builder'?e.to:e.from):undefined;
                    const flow=tasks?.reduce((sum,r)=>sum+r.done,0)||0;
                    const shortage=tasks?.some(r=>e.from==='builder'?r.short.length>0:r.short.includes(e.from));
                    const focus =
                      e.to === selected
                        ? 'in'
                        : e.from === selected
                          ? 'out'
                          : 'quiet';
                    return (
                      <g key={`${e.from}-${e.to}-${i}`}>
                      <path
                        d={`M ${a.x + (dx / len) * r} ${a.y + (dy / len) * r} L ${b.x - (dx / len) * r} ${b.y - (dy / len) * r}`}
                        className={`connection ${focus} ${e.kind === 'effect' ? 'effect' : ''} ${selected && focus === 'quiet' ? 'faded' : ''}`}
                        style={tasks&&!resource&&!(selected&&focus==='quiet')?{
                          stroke:shortage?'#efb371':flow?'#86d3c1':undefined,
                          opacity:shortage||flow?1:.32,
                          strokeWidth:1.6+2.6*flow/Math.max(1,(game.workers.builder||0)*builderSpeed(game))
                        }:undefined}
                        markerEnd={`url(#arrow-${focus})`}
                      />
                      {len>164 && (focus!=='quiet'||(!selected && visible.size<=10)) &&
                        <path transform={`translate(${(a.x+b.x)/2} ${(a.y+b.y)/2})`}
                          d="M0 -5L1.4 -1.4L5 0L1.4 1.4L0 5L-1.4 1.4L-5 0L-1.4 -1.4Z"
                          fill={focus==='quiet'?'#afd4f1':'#f4d69c'}/>}
                      </g>
                    );
                  })}
              </svg>
              {collapsed.map(({label,members})=>(
                <button key={label} className="concept-node work-node" style={{left:members[0].x,top:members[0].y}}
                  onClick={()=>toggle(label)}>
                  <LineArt id={label}/><strong>+ {label}</strong>
                  <small>{members.reduce((n,m)=>n+(game.workers[m.id]||0),0)} workers</small>
                  <small>{members.filter(m=>blocked.includes(m.id)).length} blocked</small>
                </button>
              ))}
              {positions
                .filter((n) => visible.has(n.id))
                .map((n) => {
                  const j = jobs.find((j) => j.id === n.id),
                    r = resources[n.id],
                    locked = isLocked(n.id),
                    local = environment(game,n.id);
                  return (
                    <button
                      key={n.id}
                      data-flow={resource?(producers.has(n.id)?'source':users.has(n.id)?'use':(effects.has(n.id)||boosters.has(n.id))?'effect':undefined):undefined}
                      id={`concept-${n.id}`}
                      className={`concept-node ${['food', 'shelters', 'goats', 'enclosures'].includes(n.id) ? 'food-node' : ''} ${j ? 'work-node' : 'resource-node'} ${n.id === 'population' ? 'people-node' : ''} ${selected === n.id ? 'selected' : ''} ${selected && !neighbors.has(n.id) && selected !== n.id ? 'dimmed' : ''} ${locked ? 'locked' : ''}`}
                      style={
                        {
                          left: n.x,
                          top: n.y,
                          '--node-color': r?.color || (n.id==='population'?'#ecc481':j?'#8edbce':'#dcb987'),
                        } as CSSProperties
                      }
                      aria-pressed={selected === n.id}
                      aria-label={`${name(n.id)}${resource&&producers.has(n.id)?', produces '+resource.name:resource&&users.has(n.id)?', uses '+resource.name:''}${locked ? ', locked' : ''}. ${j ? `${game.workers[n.id] || 0} workers` : r ? `${number(game.stock[n.id])} stored` : concepts[n.id]?.summary || `${number(game.population)} settlers`}. Show connections`}
                      data-search-match={filtering ? matches(n.id) : undefined}
                      onPointerDown={(e) => {
                        if (!ready || e.button !== 0) return;
                        suppressClick.current = false;
                        drag.current = {
                          id: n.id,
                          x: n.x,
                          y: n.y,
                          startX: e.clientX,
                          startY: e.clientY,
                          moved: false,
                        };
                        e.currentTarget.setPointerCapture(e.pointerId);
                      }}
                      onPointerMove={(e) => {
                        const d = drag.current;
                        if (!d || d.id !== n.id) return;
                        const dx = e.clientX - d.startX,
                          dy = e.clientY - d.startY;
                        if (Math.hypot(dx, dy) > 5) d.moved = true;
                        if (d.moved) {
                          moveNodes(n.id, d.x + dx / zoom, d.y + dy / zoom);
                          setMoving({
                            id: n.id,
                            x: Math.max(70, Math.min(2730, d.x + dx / zoom)),
                            y: Math.max(70, Math.min(1430, d.y + dy / zoom)),
                          });
                        }
                      }}
                      onPointerUp={(e) => {
                        const d = drag.current;
                        if (!d) return;
                        suppressClick.current = d.moved;
                        if (d.moved)
                          savePosition(
                            d.id,
                            d.x + (e.clientX - d.startX) / zoom,
                            d.y + (e.clientY - d.startY) / zoom,
                          );
                        drag.current = null;
                        setMoving(null);
                      }}
                      onPointerCancel={() => {
                        cancelAnimationFrame(frame.current);
                        motionRef.current = null;
                        setMotion(null);
                        drag.current = null;
                        setMoving(null);
                        suppressClick.current = true;
                      }}
                      onKeyDown={(e) => {
                        if (
                          !ready ||
                          !e.shiftKey ||
                          ![
                            'ArrowLeft',
                            'ArrowRight',
                            'ArrowUp',
                            'ArrowDown',
                          ].includes(e.key)
                        )
                          return;
                        e.preventDefault();
                        savePosition(
                          n.id,
                          n.x +
                            (e.key === 'ArrowRight'
                              ? 20
                              : e.key === 'ArrowLeft'
                                ? -20
                                : 0),
                          n.y +
                            (e.key === 'ArrowDown'
                              ? 20
                              : e.key === 'ArrowUp'
                                ? -20
                                : 0),
                        );
                      }}
                      onClick={(e) => {
                        if (e.detail === 0 || !suppressClick.current)
                          setSelected(n.id);
                        suppressClick.current = false;
                      }}
                    >
                      {['goats', 'enclosures'].includes(n.id) && (
                        <span
                          aria-hidden="true"
                          className="food-growth-fill"
                          style={{
                            height: `${100 * (n.id === 'goats' ? (headCount(game) ? Math.min(1, headCount(game) / Math.max(1, animals.capacity)) : game.herd?.establishment || 0) : game.herd?.enclosureProgress || 0)}%`,
                          }}
                        />
                      )}
                      {n.id === 'shelters' && (
                        <span
                          aria-hidden="true"
                          className="food-growth-fill"
                          style={{
                            height: `${(game.shelterProgress || 0) * 100}%`,
                          }}
                        />
                      )}
                      {n.id==='population'&&<svg aria-hidden="true" className="arrival-ring" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="2.6"
                          pathLength="100" strokeDasharray={`${growth.progress*100} 100`} transform="rotate(-90 50 50)"/>
                      </svg>}
                      {n.id === 'food' && (
                        <span
                          aria-hidden="true"
                          className="food-growth-fill"
                          style={{
                            height: `${Math.min(100, (game.stock.food / capacity(game,'food')) * 100)}%`,
                          }}
                        />
                      )}
                      {locked ? <LockKeyhole size={20} /> : <LineArt id={artFor(n.id)} size={38}/>}
                      <strong>{name(n.id)}</strong>
                      <small>
                        {locked
                          ? 'Undiscovered'
                          : j
                            ? `${number(game.workers[n.id] || 0)} ${(n.id==='builder')||waitingForFood(game, n.id) ? 'assigned' : 'working'}`
                            : r
                              ? n.id === 'food'
                                ? `${number(game.stock.food)} / ${number(capacity(game,'food'))}`
                                : number(game.stock[n.id])
                              : concepts[n.id]?.summary ||
                                `${number(game.population)} settlers`}
                      </small>
                      {j && blocked.includes(j.id) && (
                        <span className="node-shortage">
                          {waitingForFood(game, n.id)
                            ? 'Waiting for food'
                            : j.id === 'potter'
                              ? 'Needs clay or heat'
                              : methodFor(game,j.id)&&!Object.keys(j.input).length?'Using standard':'Needs inputs'}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
        {showSidebar && (
          <aside
            key={selected}
            className="concept-detail"
            aria-label="Selected concept details"
          >
            {!selected ? (
              showHuntingGuide ? (
                <div className="map-empty">
                  <button
                    className="dismiss-guide"
                    aria-label="Disable Explore hunting guide"
                    onClick={onDismissGuide}
                  >
                    <X size={16} /> Hide guide
                  </button>
                  <span className="eyebrow">FOLLOW THE CONNECTIONS</span>
                  <h3>Choose a first job.</h3>
                  <p>
                    Assign people with the slider. Hunters bring back hides. Gatherers find grain and wood. Both supply food.
                    {game.settings?.subsistence&&' Start with two hunters and three gatherers to attract your first migrant.'}
                  </p>
                  <button onClick={() => locate('hunter')}>
                    <LineArt id="hunter" size={23}/> Hunter <ArrowRight size={17} />
                  </button>
                  <button onClick={() => locate('gatherer')}>
                    <LineArt id="gatherer" size={23}/> Gatherer <ArrowRight size={17} />
                  </button>
                  <p className="map-hint">
                    Select a circle to trace what it needs and what it produces.
                  </p>
                </div>
              ) : (
                <p className="map-hint">Select a node to view its details.</p>
              )
            ) : (
              <>
                <div className="detail-heading">
                  <span className="eyebrow">
                    {job
                      ? 'WORK & PRODUCTION'
                      : resource
                        ? 'RESOURCE'
                        : 'COMMUNITY'}
                  </span>
                  <button
                    aria-label="Clear selected concept"
                    onClick={() => setSelected(null)}
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="selected-title"><LineArt id={artFor(selected)} size={36}/><h3>{name(selected)}</h3></div>
                <p>
                  {(job?.id === 'animalkeeper' &&
                        game.tech.includes('herdmanagement')
                      ? 'Each keeper now tends up to 6 animals. Food and enclosure requirements still apply.' +
                        (game.tech.includes('breeding')
                          ? ' Breeding experience gives +25% herd growth.'
                          : '')
                      : undefined) ||
                    (job?.id==='farmer'&&built(game,'aqueduct')?'Aqueducts supply 16 extra plots. Extra farmers work at 60% efficiency.':job?.description) ||
                    concepts[selected]?.description ||
                    (resource
                      ? `${number(game.stock[selected])} stored / ${number(capacity(game, selected))} capacity.`
                      : 'Food sustains the village and welcomes new settlers. Assign idle people to the work your village needs.')}
                </p>
                {selected==='population'&&<section className="connection-group">
                  <h4>Population growth</h4>
                  <p>{number(game.population)} of {number(housing(game))} places filled · {number(growth.beds)} free</p>
                  <p><strong>{growth.reason==='disabled'?'Automatic growth is off in Settings.':
                    growth.reason==='housing'?'No free beds. Prioritise shelters or expand regional housing.':
                    growth.reason==='food'?'Produce another '+number(Math.ceil(growth.deficit*100)/100)+' food/s before cooking.':
                    growth.reason==='paused'?'Resume to continue growing.':
                    (growth.migrants?growth.group+(growth.group===1?' migrant':' migrants'):'Natural growth')+' in about '+Math.ceil(growth.eta)+'s'}</strong></p>
                  <div className="growth-rates">
                    <span>Natural growth</span><b>+{number(growth.natural)}/min</b>
                    <span>Migration</span><b>+{number(growth.migration)}/min</b>
                    <span>Total estimate</span><b>+{number(growth.natural+growth.migration)}/min</b>
                  </div>
                  <p>Natural growth starts at 3.2% of population per minute{growth.bonus>0?' ('+percentChange(growth.bonus)+' from shelter and discoveries)':''}. The ring tracks the next arrival.</p>
                  <p>Five seconds of food in storage attracts up to two migrants. Ten seconds attracts up to three. Arrivals need free beds and leave the stockpile intact.</p>
                  <p>Fire, shelters and agriculture attract groups more often. As the settlement grows, migration slows.</p>
                  <p>{game.tech.includes('city')?'Cities keep a buffer of 20% of current upkeep or 1 food/s, whichever is larger.':'Keep 0.15 food/s spare after feeding the next resident, before cooking.'}</p>
                </section>}
                {foodTeam&&<section className="connection-group">
                  <h4>Feeding the settlement</h4>
                  <p>{foodTeam.workers} of {foodTeam.home} people at home work on food ({foodTeam.share}%). Each resident eats {ration(game)} food/s.</p>
                  <p>{number(foodTeam.net+game.population*ration(game))} food/s after other uses · {number(game.population*ration(game))} food/s upkeep</p>
                  <p>{number(Math.abs(foodTeam.net))} food/s {foodTeam.net<0?'shortfall':'surplus'} before cooking.
                    {foodTeam.net<=1e-9?' Assign more food workers to keep other jobs running.':''}</p>
                  {game.settings?.subsistence&&<p>Hand processing uses 55% of extra harvest from manual bonuses. Powered methods keep their full bonus.</p>}
                  {game.settings?.subsistence&&<p>Above 15 residents, longer trips reduce wild food by 1% per additional person, up to 35%. Farm harvests are unaffected.</p>}
                  {game.settings?.subsistence&&game.tech.includes('agriculture')&&<p>Every three residents add one fertile plot.</p>}
                </section>}
                {luxuries.includes(selected)&&<p>Bring this good home from expeditions or outposts. At the market one unit buys {1/exportCost(selected)} imported goods with freight.</p>}
                {selected==='publicworks'&&<button className="open-works" onClick={()=>{
                  const menu=document.querySelector<HTMLDetailsElement>('#public-works');
                  if(menu){menu.open=true;menu.scrollIntoView({block:'start'})}
                }}>Open Public works</button>}
                {job &&
                  (isLocked(job.id) ? (
                    <div className="node-locked-note">
                      <LockKeyhole size={16} /> Discover{' '}
                      {technologies.find((t) => t.id === job.tech)?.name}{' '}
                      through everyday work to unlock this job.
                    </div>
                  ) : (
                    <div className="assignment-control">
                      <label id="worker-label">
                        Assigned workers{' '}
                        <strong>{game.workers[job.id] || 0}</strong>
                      </label>
                      <Slider
                        aria-labelledby="worker-label"
                        min={0}
                        max={Math.max(1, (game.workers[job.id] || 0) + free)}
                        step={1}
                        value={[game.workers[job.id] || 0]}
                        disabled={
                          !ready || (game.workers[job.id] || 0) + free === 0
                        }
                        onValueChange={(value) => {
                          const v = Array.isArray(value) ? value[0] : value;
                          onChange((g) =>
                            assign(g, job.id, v - (g.workers[job.id] || 0)),
                          );
                        }}
                      />
                      <div className="assignment-input">
                        <input
                          aria-label={`Workers assigned to ${job.name}`}
                          type="number"
                          min={0}
                          max={(game.workers[job.id] || 0) + free}
                          value={game.workers[job.id] || 0}
                          disabled={!ready}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            onChange((g) =>
                              assign(g, job.id, v - (g.workers[job.id] || 0)),
                            );
                          }}
                        />
                        <span>{number(free)} people available</span>
                      </div>
                      <button
                        disabled={!game.workers[job.id]}
                        onClick={() =>
                          onChange((g) =>
                            assign(g, job.id, -(g.workers[job.id] || 0)),
                          )
                        }
                      >
                        Release workers
                      </button>
                      {blocked.includes(job.id) && !recipe && (
                        <p className="shortage-note">
                          {waitingForFood(game, job.id)
                            ? 'Waiting for a positive food rate after village upkeep and job inputs. Assign more food producers to activate this job.'
                            : 'Production is limited by missing inputs.'}
                        </p>
                      )}
                    </div>
                  ))}
                {job&&game.population>=40&&<div className="industry-folds">
                  {[.1,.5,1].map(f=><button key={f} disabled={!free} onClick={()=>onChange(g=>assign(g,job.id,Math.ceil(free*f)))}>+{f*100}% idle</button>)}
                </div>}
                {job?.id==='builder'&&<>
                  <BuilderFocus game={game} onChange={onChange} rows={crew}/>
                  <p>{builderSpeed(game)} labour/s per builder · 100 labour per shelter, upgrade or enclosure.</p>
                  {built(game,'pyramids')&&<small>Great pyramids +50%<br/></small>}
                  {game.civic?.focus==='construction'&&<small>Council +50%<br/></small>}
                  {technologies.filter(t=>builderUpgrades[t.id]&&game.tech.includes(t.id)).map(t=>
                    <small key={t.id}>{t.name} {percentChange(builderUpgrades[t.id])}<br/></small>)}
                </>}
                {(selected==='goats'||job?.id==='animalkeeper')&&<section className="husbandry">
                  <h4>Livestock · {number(headCount(game))} / {animals.capacity}</h4>
                  <p>{!animals.capacity?'Enable enclosures in Builders.':!game.workers.animalkeeper?'Assign animal keepers to begin.':animals.next?
                    'Domesticating '+animals.next.name+' · '+number(100*(game.herd?.establishment||0))+'%':
                    animals.capacity-headCount(game)<2?'A new species needs two free spaces. Build more enclosures or release animals.':'Higher priorities receive a larger share of births.'}</p>
                  <p>Off stops breeding. Keepers still feed the animals. Each new pair takes 100 keeper-seconds.</p>
                  {stockList(game).map(a=><div key={a.id} className="farm-row">
                    <strong><LineArt id={a.find} size={24}/>{a.name} · {number(a.count)}</strong>
                    <small>{a.benefit}</small>
                    <small>{number(a.food+(['goats','cattle'].includes(a.id)&&game.tech.includes('milking')?.12:0))} food/s · {number(a.feed*(1-fieldMix(game).feed))} feed/s per tended animal</small>
                    <label>Breeding <select aria-label={a.name+' breeding'} value={a.weight} onChange={e=>{
                      const v=Number(e.target.value);onChange(g=>farmPriority(g,'breeding',a.id,v))
                    }}>{priorities}</select></label>
                    {!!a.count&&a.weight===0&&<button onClick={()=>onChange(g=>releaseAnimal(g,a.id))}>Release {number(Math.min(1,a.count))}</button>}
                  </div>)}
                  <p>{number(animals.tended)} tended · {number(animals.output-animals.feed)} net food/s · {number(animals.wool)} wool fibres/s</p>
                  <small>Hunt or explore grasslands, forests and highlands to find more species.</small>
                </section>}
                {job?.id==='farmer'&&<section className="husbandry">
                  <h4>Crop priorities</h4>
                  {game.tech.includes('astronomy')&&!game.tech.includes('calendar')&&<p>
                    <LineArt id="astronomy" size={20}/> Seasonal observations · {Math.floor(game.activity?.seasonWatch||0)} / {calendarSeconds}s.
                    Keep at least one farmer working to unlock the Seasonal calendar (+20% base harvest).
                  </p>}
                  <p>Divide the harvest between crops. With all priorities off, farmers grow a mixed food crop.</p>
                  {crops.filter(c=>game.discoveries?.includes(c.id)).map(c=><div className="farm-row" key={c.id}>
                    <strong><LineArt id={c.id} size={24}/>{c.name} · {number(fieldMix(game).share(c.id)*100)}%</strong>
                    <small>{c.note} at full allocation</small>
                    <label>Priority <select aria-label={c.name+' priority'} value={game.fields?.[c.id]||0} onChange={e=>{
                      const v=Number(e.target.value);onChange(g=>farmPriority(g,'fields',c.id,v))
                    }}>{priorities}</select></label>
                  </div>)}
                  <p>{percentChange(fieldMix(game).bonus)} base harvest · {number(fieldMix(game).plots)} extra plots · {percentChange(-fieldMix(game).feed)} livestock feed</p>
                  {fieldMix(game).flax>0&&<p>Every two units of harvest allocated to flax yield one fibre. Food estimates include this diversion.</p>}
                  <small>Gather wild plants and survey new lands for seeds.</small>
                </section>}
                {job&&recipe&&<section className="policy method-options" aria-label="Production method">
                  <strong>Production method</strong>
                  {built(game,'ministry')&&<label><input type="checkbox" checked={!!game.civic?.automated?.includes(job.id)}
                    onChange={()=>onChange(g=>{
                      const roles=g.civic?.automated||[];
                      return policy(g,{automated:roles.includes(job.id)?roles.filter(x=>x!==job.id):[...roles,job.id]})
                    })}/> Ministry · choose the fastest method with 30 seconds of supplies. Checks every 5 seconds.</label>}
                  <small>Per worker per second at full supply, including current bonuses.</small>
                  {choices.map(m=><button type="button" key={m.id} aria-pressed={m.selected} disabled={!ready||game.civic?.automated?.includes(job.id)}
                    onClick={()=>onChange(g=>chooseMethod(g,job.id,m.id))}>
                    <span>{m.name}{m.selected?' ✓':''}</span>
                    <span className="out-color">{precise(m.output)} {name(product)}{m.extra?' · '+percentChange(m.extra)+' of base':''}</span>
                    <small>{m.costs.length?'Uses '+m.costs.map(c=>precise(c.rate)+' '+name(c.key)).join(' + '):'No materials needed'}</small>
                  </button>)}
                  {!!game.workers[job.id]&&recipe.costs.length>0&&<>
                    <strong>Crew demand per second</strong>
                    <span>{recipe.costs.map(c=>precise(c.rate*game.workers[job.id])+' '+name(c.key)).join(' + ')}</span>
                    {blocked.includes(job.id)&&<small className="in-color">{waitingForFood(game,job.id)?'Waiting for a food surplus.':
                      Object.keys(job.input).length?'Supply shortage reduces output.':'Supply shortage · remaining work uses Standard.'}</small>}
                  </>}
                  <small>{!Object.keys(job.input).length?'Workers use Standard for any work they cannot supply. ':''}
                    {order.minimum?'Switching resets the input minimum.':''}</small>
                </section>}
                {job && teamSize[job.id] && <p>Team practice · {teamSize[job.id]} or more working together · {Math.floor(game.activity?.[job.id+'Team']||0)} productive seconds</p>}
                {job && game.tech.includes('census') && (
                  <form className="policy" key={job.id+ingredient+(methodFor(game,job.id)?.id||'')} onSubmit={e=>{
                    e.preventDefault();
                    const data=new FormData(e.currentTarget);
                    const count=Number(data.get('count')), percent=data.has('percent');
                    if(percent&&count>100){window.alert('Choose a percentage from 0 to 100.');return}
                    onChange(g=>setOrder(g,job.id,{count,percent,ceiling:Number(data.get('ceiling')),minimum:Number(data.get('minimum'))}));
                  }}>
                    <strong>Staffing · {order.count?order.count+(order.percent?'%':' workers'):'Manual'}</strong>
                    <small>Checks every 5 seconds. Set all values to zero to stop managing this job.</small>
                    <label>Target <input type="number" name="count" min="0" max="100000000000" defaultValue={order.count}/></label>
                    {game.tech.includes('bureaucracy')&&<label><input type="checkbox" name="percent" defaultChecked={order.percent}/> % of population</label>}
                    {game.tech.includes('accounting')&&resources[product]&&<label>Pause at {name(product)} <input type="number" name="ceiling" min="0" max="100000000000" defaultValue={order.ceiling||0}/></label>}
                    {game.tech.includes('computing')&&resources[ingredient]&&<label>Require at least {name(ingredient)} <input type="number" name="minimum" min="0" max="100000000000" defaultValue={order.minimum||0}/></label>}
                    <button type="submit">Apply staffing</button>
                  </form>
                )}
                {job && (habitat || details.length>0) && (
                  <section className="connection-group">
                    <h4 className="in-color">PRACTICE · {number(game.activity?.[job.id] || 0)} worker-seconds</h4>
                    {habitat && <>
                      <strong>{habitat.name} · {number(habitat.factor*100)}%</strong>
                      <progress style={{width:'100%',accentColor:'#98bf91'}} aria-label={habitat.name} max={1} value={habitat.factor}/>
                      <p>{habitat.recovery
                        ? 'Sustains '+habitat.limit+' workers. Fewer workers speed recovery.'
                        : habitat.limit+' plots. Extra farmers work at '+(built(game,'aqueduct')?60:35)+'% efficiency.'}</p>
                    </>}
                    {details.map(d=><div key={d.key}>
                      <h4 className="out-color">{resources[d.key]?.name || d.key} · {precise(d.total)}/s {game.paused?'when resumed':'gross'}</h4>
                      <div>Base per worker · {precise(d.base)}/s</div>
                      {d.bonuses.map(b=><div key={b.name}>{b.name} {percentChange(b.value)} of base</div>)}
                      {(d.clothing>0 || d.cooking>0 || (habitat && habitat.factor<1)) && <small>Applied in sequence</small>}
                      {d.clothing>0 && <div>Clothing {percentChange(d.clothing)}</div>}
                      {d.cooking>0 && <div>Cooking {percentChange(d.cooking)}</div>}
                      {habitat && habitat.factor<1 && <div>{habitat.name} {percentChange(habitat.factor-1)}</div>}
                      <p>Per worker with supplies · {precise(d.perWorker)}/s</p>
                    </div>)}
                  </section>
                )}
                {selected === 'pottery' && (
                  <p>Each stored vessel adds 2 capacity to every resource.</p>
                )}
                {[
                  { title: resource?'PRODUCED BY':'COMING IN', list: resource?inputs.filter(e=>e.kind!=='effect'):inputs, cls: 'in-color' },
                  ...(resource&&boosters.size?[{title:'BOOSTED BY',list:inputs.filter(e=>e.kind==='effect'),cls:'in-color'}]:[]),
                  { title: resource?'USED BY':'GOING OUT', list: resource?outputs.filter(e=>e.kind!=='effect'):outputs, cls: 'out-color' },
                  ...(resource&&effects.size?[{title:'BOOSTS',list:outputs.filter(e=>e.kind==='effect'),cls:'out-color'}]:[]),
                ].map((group) => (
                  <div className="connection-group" key={group.title}>
                    <h4 className={group.cls}>{group.title}</h4>
                    {group.list.length ? (
                      group.list.map((e, i) => (
                        <button
                          key={i}
                          onClick={() =>
                            locate(e.to === selected ? e.from : e.to)
                          }
                        >
                          <span>
                            <LineArt id={e.to===selected?e.from:e.to} size={20}/>{name(e.to === selected ? e.from : e.to)}{' '}
                            <ArrowRight size={14} />
                          </span>
                          <small>
                            {e.label}
                            {e.kind === 'effect'||e.kind==='project' ? '' : ' · base rate'}
                          </small>
                        </button>
                      ))
                    ) : (
                      <p>
                        {job?.id==='builder'
                          ? group.title==='GOING OUT'?'Choose a construction task.':'No outstanding material connections.'
                          :job
                          ? 'No resource inputs. Workers gather directly.'
                          : 'No direct production connections.'}
                      </p>
                    )}
                  </div>
                ))}
                <p className="map-hint">
                  Production rates include inputs and outputs per worker before
                  bonuses. Dashed lines show bonuses, not consumption.
                </p>
              </>
            )}
          </aside>
        )}
      </div>
      {selected&&<div className="map-legend">
        <span>
          <i className="legend-work" /> Work
        </span>
        <span>
          <i className="legend-resource" /> Resources
        </span>
        <span className="in-color">→ Into selected</span>
        <span className="out-color">→ Out of selected</span>
        <span>Dashed → productivity effect</span>
      </div>}
      {ready && showNeeds && !game.paused && needs.length>0 && (
        <section className="settlement-needs" aria-label="Settlement needs">
          <div className="needs-heading">
            <strong>Settlement needs</strong>
            <button
              onClick={() =>
                onChange((g) => ({
                  ...g,
                  settings: {
                    showHuntingGuide: g.settings?.showHuntingGuide ?? true,
                    ...g.settings,
                    showSettlementNeeds: false,
                  },
                }))
              }
            >
              Hide
            </button>
          </div>
          {game.paused && (
            <p>
              Time is paused. Assign workers, then press Play to see production
              needs.
            </p>
          )}
          {needs.length ? (
            <div className="needs-items">
              {needs.map((need, i) => (
                <button
                  key={`${need.node}-${i}`}
                  onClick={() => {
                    setFolded([]); setSelected(need.node);
                    setQuery('');
                    setCategory('all');
                    requestAnimationFrame(() =>
                      document
                        .getElementById(`concept-${need.node}`)
                        ?.scrollIntoView({
                          block: 'nearest',
                          inline: 'nearest',
                        }),
                    );
                  }}
                >
                  {need.message} <ArrowRight size={14} />
                </button>
              ))}
            </div>
          ) : (
            <p>
              {game.paused
                ? 'Your people are assigned.'
                : 'No immediate needs detected.'}
            </p>
          )}
        </section>
      )}
    </section>
  );
}
