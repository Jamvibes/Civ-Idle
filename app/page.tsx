'use client';
import { useEffect, useState, useRef } from 'react';
import {
  Users,
  Sprout,
  Pickaxe,
  Hammer,
  FlaskConical,
  ArrowRight,
  Minus,
  Plus,
  Landmark,
  Network,
  BookOpen,
  CircleHelp,
  Settings,
  Pause,
  Play,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { createSaveStore } from '@/lib/save-store.mjs';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import DiscoveryCelebrations from '@/components/discovery-celebrations';
import ConceptMap from '@/components/concept-map';
import { Progress } from '@/components/ui/progress';
import {
  currentTask, idlePeople, surveyRoutes, routes, sendScouts, workStatus, prioritize,
  developColony, tasks, type Colony, availableCrew, colonyRates, changeCrew, experimentHint, foodBalance, growthBatch, initialState, built, tradeGoods, chapterTitle, nextGoal, availableWorks, chooseWork, works,
  compendium,
  restartGame,
  jobs,
  technologies,
  resources,
  eras,
  advance,
  assign,
  visibleConcepts,
  ratePreview,
  workerCost,
  housing,
  capacity,
  unlocked,
  validSave,
  type Game,
} from '@/lib/game';
const fmt = (n: number) =>
  n >= 10000
    ? n.toLocaleString('en',{notation:'compact',maximumFractionDigits:2})
    : n.toLocaleString('en', { maximumFractionDigits: 1 });
const recipe = (r: Record<string, number>) =>
  Object.entries(r)
    .map(([k, v]) => `${fmt(v)} ${resources[k]?.name || k}`)
    .join(' + ');
const duration=(seconds:number)=>{
  const n=Math.floor(seconds);
  return [n>=3600?Math.floor(n/3600)+'h':'',n>=60?Math.floor(n/60)%60+'m':'',n%60+'s'].filter(Boolean).join(' ');
};
function awayReport(before:Game,after:Game){
  const notes:string[]=[];
  const delta=after.population-before.population;
  if(delta)notes.push('Population '+(delta>0?'+':'')+fmt(delta));
  const stock=Object.keys(resources).map(k=>({k,d:after.stock[k]-(before.stock[k]||0)}))
    .filter(x=>Math.abs(x.d)>=1).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,4);
  if(stock.length)notes.push(stock.map(({k,d})=>resources[k].name+' '+(d>0?'+':'')+fmt(d)).join(' · '));
  const discoveries=after.tech.slice(before.tech.length).map(id=>technologies.find(t=>t.id===id)?.name);
  if(discoveries.length)notes.push('Discovered '+discoveries.join(', '));
  const finds=(after.discoveries||[]).slice(before.discoveries?.length||0).map(id=>compendium.find(e=>e.id===id)?.name);
  if(finds.length)notes.push('Found '+finds.join(', '));
  const completed=(after.completed||[]).slice(before.completed?.length||0);
  for(const id of completed)notes.push('Completed '+works.find(w=>w.id===id)?.name);
  if(before.trip&&!after.trip)notes.push('Scouts returned · '+routes.find(r=>r.id===before.trip?.id)?.name);
  if(after.work){
    const status=workStatus(after);
    if(status)notes.push(works.find(w=>w.id===after.work)?.name+' · '+status.percent+'% delivered');
  }
  return {time:duration(after.time-before.time),notes};
}

export default function Home() {
  const [game, setGame] = useState<Game>(initialState);
  const [report,setReport]=useState<ReturnType<typeof awayReport>|null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState(
    'Assign your people to begin. Gather food and explore the world around your village.',
  );
  const [help, setHelp] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [restartOpen, setRestartOpen] = useState(false);
  const [restarting, setRestarting] = useState(false);
  const [restartError, setRestartError] = useState('');
  const [mapSession, setMapSession] = useState(0);
  const showHuntingGuide = game.settings?.showHuntingGuide ?? true;
  const setHuntingGuide = (show: boolean) =>
    setGame((g) => ({
      ...g,
      settings: { ...g.settings, showHuntingGuide: show },
    }));
  const [saveLabel, setSaveLabel] = useState('Loading settlement');
  const [saveBlocked, setSaveBlocked] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const store = createSaveStore(window);
    (async () => {
      try {
        const raw = await store.load();
        if (cancelled) return;
        if (raw) {
          const g = JSON.parse(raw);
          if (!validSave(g)) throw new Error('Unsupported or damaged save');
          const elapsed = Math.min(
            28800,
            Math.max(0, (Date.now() - g.savedAt) / 1000),
          );
          const resumed=advance(g,elapsed);
          setGame(resumed);
          if(elapsed>60&&!g.paused)setReport(awayReport(g,resumed));
          if (elapsed > 60)
            setNotice(
              g.paused
                ? 'Welcome back. Time remained paused.'
                : 'Welcome back. Your village continued working while you were away.',
            );
        }
        setSaveLabel(store.label);
        setReady(true);
      } catch {
        if (!cancelled) {
          setSaveBlocked(true);
          setSaveLabel('Save needs attention');
          setNotice(
            'Your existing save could not be loaded. It has been preserved; reload after resolving the save issue.',
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      setGame((g) => advance(g, Math.min(28800, (now - last) / 1000)));
      last = now;
    }, 1000);
    return () => clearInterval(timer);
  }, [ready]);
  useEffect(() => {
    if (!ready || saveBlocked) return;
    let cancelled = false;
    const store = createSaveStore(window);
    store
      .save({ ...game, savedAt: Date.now() })
      .then(() => {
        if (!cancelled) setSaveLabel(store.label);
      })
      .catch(() => {
        if (!cancelled) {
          setSaveLabel('Saving unavailable');
          setNotice(
            'Progress could not be saved. Keep the game open while resolving the storage issue.',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [game, ready, saveBlocked]);
  const previousDiscoveries = useRef<string[] | null>(null);
  useEffect(() => {
    if (!ready) return;
    const previous = previousDiscoveries.current;
    if (previous) {
      const added = game.tech.filter((id) => !previous.includes(id));
      if (added.length)
        setNotice(
          'Your people discovered ' +
            added
              .map((id) => technologies.find((t) => t.id === id)?.name)
              .join(', ') +
            '. New possibilities have opened up.',
        );
    }
    previousDiscoveries.current = game.tech;
  }, [game.tech, ready]);
  const previousFinds = useRef<string[] | null>(null);
  useEffect(() => {
    if (!ready) return;
    const found = game.discoveries || [];
    if (previousFinds.current) {
      const added = found.filter((id) => !previousFinds.current!.includes(id));
      if (added.length)
        setNotice(
          'Discovered ' +
            added
              .map((id) => compendium.find((e) => e.id === id)?.name)
              .join(', ') +
            '. View your compendium.',
        );
    }
    previousFinds.current = found;
  }, [game.discoveries, ready]);
  const lastTrip=useRef<string|undefined>(undefined);
  useEffect(()=>{
    const id=lastTrip.current;
    if(id&&!game.trip&&game.surveyed?.includes(id)){
      const r=routes.find(route=>route.id===id)!;
      setNotice('Survey complete · '+r.name+'. '+jobs.find(j=>j.id===r.role)?.name+' base output increased by '+r.bonus*100+'%.');
    }
    lastTrip.current=game.trip?.id;
  },[game.trip,game.surveyed]);
  const gameRef = useRef(game);
  gameRef.current = game;
  useEffect(() => {
    const context = (
      document as unknown as {
        modelContext?: {
          registerTool: (
            tool: unknown,
            options: unknown,
          ) => void | Promise<void>;
        };
      }
    ).modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    try {
      Promise.resolve(
        context.registerTool(
          {
            name: 'read_settlement',
            description:
              'Read current village resources, worker assignments and discoveries.',
            inputSchema: {
              type: 'object',
              properties: {},
              additionalProperties: false,
            },
            annotations: { readOnlyHint: true },
            execute: (input: unknown) => {
              if (
                !input ||
                typeof input !== 'object' ||
                Object.keys(input).length
              )
                throw new Error('Expected an empty object');
              return structuredClone(gameRef.current);
            },
          },
          { signal: lifecycle.signal },
        ),
      ).catch(() => {});
    } catch {}
    return () => lifecycle.abort();
  }, []);
  const idle=idlePeople(game);
  const options=surveyRoutes(game);
  const currentRoute=routes.find(r=>r.id===game.trip?.id);
  const progress=workStatus(game);
  const task=currentTask(game);
  const { rates, blocked } = ratePreview(game);
  const batch=growthBatch(game);
  const growthHeld=game.tech.includes('city')&&foodBalance(game,false)<batch*.15+Math.max(1,game.population*.03);
  const hint=experimentHint(game);
  const era = Math.max(
    0,
    ...technologies.filter((t) => game.tech.includes(t.id)).map((t) => t.era),
  );
  const act = (fn: (g: Game) => Game, msg?: string) => {
    setGame(fn);
    if (msg) setNotice(msg);
  };
  const confirmRestart = async () => {
    if (restarting) return;
    setRestarting(true);
    setRestartError('');
    setReady(false);
    const fresh = restartGame(game);
    try {
      await createSaveStore(window).save(fresh);
      previousDiscoveries.current = [];
      setGame(fresh);
      setReport(null);
      setMapSession((n) => n + 1);
      setHelp(false);
      setNotice(
        'A new beginning. Assign your five settlers to grow your village.',
      );
      setRestartOpen(false);
      setSettingsOpen(false);
    } catch {
      setRestartError(
        'Could not save the restart. Your current village is still active. Please try again.',
      );
    } finally {
      setReady(true);
      setRestarting(false);
    }
  };
  return (
    <div className="game-shell network-layout">
      <DiscoveryCelebrations key={mapSession} game={game} ready={ready} />
      <header className="topbar">
        <a href="./" className="brand">
          <Landmark size={28} />
          <span>
            CIV<span className="brand-light">IDLE</span>
          </span>
          <small>A CIVILIZATION IN THE MAKING</small>
        </a>
        <div className="top-actions">
          <button
            className="icon-button"
            aria-label="Settings"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings size={19} />
          </button>
          <span className="save-dot" />
          {saveLabel}
          <button
            className="icon-button"
            aria-label={game.paused ? 'Resume game' : 'Pause game'}
            onClick={() => act((g) => ({ ...g, paused: !g.paused }))}
          >
            {game.paused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button
            className="icon-button"
            aria-label="How to play"
            onClick={() => setHelp(!help)}
          >
            <CircleHelp size={19} />
          </button>
        </div>
      </header>
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="game-settings">
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Choose which guidance appears while you play.
          </DialogDescription>
          <div className="guide-setting">
            <div>
              <label htmlFor="hunting-guide">Explore hunting guide</label>
              <p>Show the introductory guide when no map node is selected.</p>
            </div>
            <Switch
              id="hunting-guide"
              checked={showHuntingGuide}
              disabled={!ready}
              onCheckedChange={setHuntingGuide}
            />
          </div>
          <div className="guide-setting">
            <div>
              <label htmlFor="auto-growth">Automatic population growth</label>
              <p>
                Spend the food threshold to welcome a new person. Excess food is
                kept.
              </p>
            </div>
            <Switch
              id="auto-growth"
              checked={game.settings?.autoGrowth !== false}
              disabled={!ready}
              onCheckedChange={(enabled) =>
                setGame((g) => ({
                  ...g,
                  settings: {
                    showHuntingGuide: g.settings?.showHuntingGuide ?? true,
                    ...g.settings,
                    autoGrowth: enabled,
                  },
                }))
              }
            />
          </div>
          <div className="restart-setting">
            <div className="guide-setting">
              <div>
                <label htmlFor="settlement-needs">Settlement needs</label>
                <p>
                  Show useful prompts for workers, capacity, supplies and
                  equipment.
                </p>
              </div>
              <Switch
                id="settlement-needs"
                disabled={!ready}
                checked={game.settings?.showSettlementNeeds !== false}
                onCheckedChange={(show) =>
                  setGame((g) => ({
                    ...g,
                    settings: {
                      showHuntingGuide: g.settings?.showHuntingGuide ?? true,
                      ...g.settings,
                      showSettlementNeeds: show,
                    },
                  }))
                }
              />
            </div>
            <h3>Start over</h3>
            <p>Begin again with five settlers and an undiscovered world.</p>
            <button
              className="restart-button"
              disabled={!ready}
              onClick={() => {
                setRestartError('');
                setRestartOpen(true);
              }}
            >
              Restart game
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={restartOpen}
        onOpenChange={(open) => {
          if (!restarting) setRestartOpen(open);
        }}
      >
        <AlertDialogContent className="game-settings">
          <AlertDialogTitle>Restart your village?</AlertDialogTitle>
          <AlertDialogDescription>
            This replaces your saved village and resets all resources, workers,
            buildings, discoveries and progress. Your guide preference stays
            unchanged. This cannot be undone.
          </AlertDialogDescription>
          {restartError && <p role="alert">{restartError}</p>}
          <div className="restart-actions">
            <AlertDialogCancel disabled={restarting}>
              Keep playing
            </AlertDialogCancel>
            <button
              className="restart-button"
              disabled={restarting}
              onClick={confirmRestart}
            >
              {restarting ? 'Restarting…' : 'Restart from the beginning'}
            </button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
      <div className="era-strip">
        {eras.slice(0,era+1).map((e, i) => (
          <div
            key={e}
            className={i === era ? 'era current' : i < era ? 'era past' : 'era'}
          >
            <span>{String(i + 1).padStart(2, '0')}</span>
            {e}
            {i < era && <ArrowRight size={13} />}
          </div>
        ))}
      </div>
      <main className="layout">
        <aside className="stockpile">
          <div className="section-label">
            THE STOCKPILE <span>PER SECOND</span>
          </div>
          {Object.entries(resources)
            .filter(([k]) => visibleConcepts(game).has(k))
            .map(([k, r]) => (
              <div className="resource" key={k}>
                <span className="resource-symbol" style={{ color: r.color }}>
                  {r.symbol}
                </span>
                <div>
                  <strong>{r.name}</strong>
                  <small>
                    {fmt(game.stock[k] || 0)}{' '}
                    <span>/ {fmt(capacity(game, k))}</span>
                  </small>
                </div>
                <span
                  className={`rate ${(rates[k] || 0) < 0 ? 'negative' : ''}`}
                >
                  {rates[k] > 0 ? '+' : ''}
                  {fmt(rates[k] || 0)}
                </span>
              </div>
            ))}
          <div className="stock-note">
            Resources flow between jobs. Keep raw materials coming to feed your
            workshops.
          </div>
          <div className="section-label">SETTLEMENT RECORD</div>
          <p className="record">
            {Math.floor(game.time / 60)} minutes of history
            <br />
            {game.tech.length} discoveries made
          </p>
        </aside>
        <section className="workspace">
          <div className="heading">
            <div>
              <div className="eyebrow">
                {eras[era]} · CHAPTER {String(era + 1).padStart(2, '0')}
              </div>
              <h1>
                {era===3&&game.tech.includes('city') ? 'Your first city.' : chapterTitle(era)}
              </h1>
              <p>{task?.text||nextGoal(game)}</p>
              {task&&game.time>0&&<div className="goal-steps" aria-label="Current goal">
                {task.goals.map(item=><span key={item.label} data-done={item.value>=item.target}>
                  {item.value>=item.target?'✓ ':''}{item.label}{item.target>1?' '+item.value+' / '+item.target:''}
                </span>)}
              </div>}
              {hint&&<p className="experiment">✦ {hint}</p>}
            </div>
            <span className="era-seal">
              <Landmark size={31} />
            </span>
          </div>
          <div className="population-panel">
            <div>
              <span className="section-label">YOUR PEOPLE</span>
              <div className="population-number">
                <Users size={25} />
                <strong title={game.population.toLocaleString("en")}>{fmt(game.population)}</strong>
                <span>/ {fmt(housing(game))} capacity</span>
              </div>
            </div>
            <div className="work-count">
              <strong>{fmt(game.population - idle)}</strong>
              <span>{game.trip?'assigned incl. 2 scouts':'assigned'}</span>
            </div>
            <div className="work-count idle">
              <strong>{fmt(idle)}</strong>
              <span>unassigned</span>
            </div>
            <div className="work-count">
              <strong>
                {game.population >= housing(game)
                  ? 'At capacity'
                  : `${fmt(game.stock.food)} / ${fmt(workerCost(game))} food`}
              </strong>
              <span>
                {game.settings?.autoGrowth === false
                  ? 'growth paused'
                  : growthHeld&&game.population<housing(game)?'Grow more food for a 20% buffer':batch>1?'Next '+fmt(batch)+' people':'next person · automatic'}
              </span>
            </div>
          </div>
          <div className="notice" role="status">
            <span>✦</span>
            {game.paused
              ? game.tech.length?'Time is paused. Resume to continue production.':'Time is paused. Assign people to Hunter or Gatherer, then press the play button above to begin.'
              : notice}
          </div>
          {report&&<section className="public-works return-log" aria-label="Offline progress">
            <button onClick={()=>setReport(null)}>Dismiss</button>
            <strong>While you were away · {report.time} simulated</strong>
            {report.notes.length?report.notes.map((line,i)=><p key={i}>{line}</p>):<p>No major changes. Check storage and worker assignments.</p>}
          </section>}
          {(options.length>0||game.trip||!!game.surveyed?.length)&&<details className="public-works">
            <summary>Scouting · {game.trip?currentRoute?.name+' · '+duration(Math.ceil(game.trip.left))+' left':options.length?options.length+' routes available':'All routes surveyed'}</summary>
            {game.trip&&currentRoute?<section>
              <progress aria-label="Scouting progress" value={currentRoute.seconds-game.trip.left} max={currentRoute.seconds}/>
              Two scouts away{game.paused?' · paused':''}
              <p>Scouts return to the unassigned workforce. Recalling them ends this trip and spends the provisions.</p>
              <button onClick={()=>act(g=>({...g,trip:undefined}))}>Recall scouts</button>
            </section>:options.length>0&&<>
              <p>Send two unassigned residents. Each trip guarantees a find and a permanent bonus, even if you already found it. Time passes while the game runs.</p>
              {idle<2&&<p>Release {2-idle} more {idle===1?'worker':'workers'} to scout.</p>}
              <div className="survey-options">{options.map(route=><article key={route.id}>
                <strong>{route.name}</strong>
                <small>{compendium.find(e=>e.id===route.find)?.name}{game.discoveries?.includes(route.find)?' ✓':''}</small>
                <small>+{route.bonus*100}% base output · {jobs.find(j=>j.id===route.role)?.name}</small>
                <button disabled={idle<2||game.stock.food<route.food||!ready} onClick={()=>act(g=>sendScouts(g,route.id))}>
                  Send · {route.food} food · {duration(route.seconds)}
                </button>
              </article>)}</div>
            </>}
            {game.surveyed?.map(id=>{
              const r=routes.find(route=>route.id===id)!;
              return <p key={id}>✓ {r.name} · {jobs.find(j=>j.id===r.role)?.name} +{r.bonus*100}%</p>
            })}
          </details>}
          {(['mars','stars'] as const).map(world=>{
            const c=game[world];
            if(!c)return null;
            const rate=colonyRates(c);
            const edit=(change:(old:Colony)=>Colony)=>act(g=>g[world]?{...g,[world]:change(g[world]!)}:g);
            const labels={solar:'Solar power',ice:'Ice extraction',oxygen:'Oxygen',crops:'Greenhouses',construction:'Habitats',science:'Research'};
            return <details className="public-works" key={world}>
              <summary>{world==='mars'?'Mars':'New Sun'} · {c.people.toLocaleString('en')} settlers · {rate.independent?'Self-sufficient':c.imports?'Supply route on':'Needs attention'}</summary>
              <p>Earth continues working. Supply power first, then extract ice for oxygen and crops. Empty reserves pause construction and research. Reassign settlers to recover.</p>
              <div className="colony-stats">
                <div><strong>Power</strong> {fmt(rate.power*100)}%<progress max={1} value={rate.power}/></div>
                {(['water','air','food'] as const).map(k=><div key={k}><strong>{k}</strong> {fmt(c[k])} · {rate[k]>=0?'+':''}{rate[k].toFixed(2)}/s
                  <progress max={10*c.people} value={c[k]}/></div>)}
              </div>
              <p>Local rates exclude imports. {availableCrew(c)} unassigned · {Math.floor(c.habitats)} habitats · {fmt(c.research)} research</p>
              <div className="colony-crew">{tasks.map(k=><label key={k}>
                {labels[k]} <input type="number" min={0} max={availableCrew(c)+c.crew[k]} value={c.crew[k]}
                  onChange={e=>{const n=Number(e.currentTarget.value);edit(old=>changeCrew(old,k,n))}}/>
              </label>)}</div>
              <p>Each habitat houses five more settlers. A balanced colony can grow every 20 seconds. Every 1,000 research adds 100% of base computation on Earth, up to 400%.</p>
              <p>{c.terraformed?'Terraforming active · Half the water and oxygen upkeep.':c.shielded?'Radiation shielding active · Base power demand halved.':'Develop the settlement by building habitats and researching.'}</p>
              {!c.terraformed&&<button disabled={developColony(c)===c} onClick={()=>edit(developColony)}>
                {c.shielded?'Terraform · 10 habitats and 250 research':'Build radiation shields · 3 habitats and 50 research'}
              </button>}
              {world==='mars'&&<>
                <label><input type="checkbox" checked={c.imports} onChange={()=>edit(old=>({...old,imports:!old.imports}))}/> Import supplies · up to 0.08 orbital cargo/s for 2 water, air and food per second</label>
                <p>Self-sufficiency · {Math.min(300,Math.floor(game.activity?.independence||0))} / 300 seconds. Switch off imports and maintain full power and non-negative local rates.</p>
              </>}
            </details>
          })}
          {game.tech.includes('agriculture') && (
            <details className="public-works">
              <summary>Public works · {game.work ? works.find(w=>w.id===game.work)?.name : (game.completed?.length||0)+' built'}{progress?' · '+progress.percent+'% delivered':''} · {availableWorks(game).length} available
                {!!progress?.short.length&&<span className="slow-work"> · Low supply of {progress.short.map(k=>resources[k].name).join(', ')}</span>}
              </summary>
              {game.tech.includes('stewards') && (
                <label>New arrivals{' '}
                  <select value={game.preferred||''} onChange={e=>{
                    const preferred=e.currentTarget.value;
                    act(g=>({...g,preferred}));
                  }}>
                    <option value="">Leave unassigned</option>
                    {jobs.filter(j=>visibleConcepts(game).has(j.id)).map(j=><option key={j.id} value={j.id}>{j.name}</option>)}
                  </select>
                </label>
              )}
              {game.tech.includes('administration')&&<label>Temporary work for idle people{' '}
                <select value={game.fallback||''} onChange={e=>{
                  const fallback=e.currentTarget.value;
                  act(g=>({...g,workers:g.fallback&&g.loan?{...g.workers,[g.fallback]:Math.max(0,(g.workers[g.fallback]||0)-g.loan)}:g.workers,fallback,loan:0}));
                }}>
                  <option value="">None</option>
                  {jobs.filter(j=>visibleConcepts(game).has(j.id)).map(j=><option key={j.id} value={j.id}>{j.name}</option>)}
                </select>
              </label>}
              {game.tech.includes('ai')&&<label><input type="checkbox" checked={!!game.planning} onChange={()=>act(g=>({...g,planning:!g.planning}))}/> Assign idle workers to project supplies</label>}
              {built(game,'market')&&<form className="policy" onSubmit={e=>{
                e.preventDefault();
                const data=new FormData(e.currentTarget);
                const from=String(data.get('from')),to=String(data.get('to')),reserve=Number(data.get('reserve'));
                if(from===to){window.alert('Choose two different goods.');return}
                act(g=>({...g,trade:{from,to,reserve}}));
              }}>
                <strong>Market · {game.trade?game.trade.from+' → '+game.trade.to:'No route'}</strong>
                <small>Spend 3 exports and 0.1 freight per import, up to one import each second.</small>
                {(['from','to'] as const).map((key,i)=><label key={key}>{i?'Import':'Export'} <select name={key} defaultValue={game.trade?.[key]||tradeGoods[i]}>
                  {tradeGoods.map(k=><option key={k} value={k}>{resources[k].name}</option>)}
                </select></label>)}
                <label>Keep in reserve <input type="number" name="reserve" min="0" max="100000000000" defaultValue={game.trade?.reserve??100}/></label>
                <button type="submit">Set trade route</button>
                {game.trade&&<button type="button" onClick={()=>act(g=>({...g,trade:undefined}))}>Stop trading</button>}
              </form>}
              <p>One project at a time. Materials flow in over at least three minutes. Switching projects keeps deliveries.</p>
              {availableWorks(game).sort((a,b)=>Number(b.id===game.work)-Number(a.id===game.work)).map(w=>(
                <section key={w.id}>
                  <button onClick={()=>act(g=>chooseWork(g,g.work===w.id?'':w.id))}>
                    {game.work===w.id?'Pause':game.delivered?.[w.id]?'Resume':'Start'} · {w.name}
                  </button>
                  <p>{w.effect}</p>
                  {game.work===w.id&&<>
                    <label>Reserve for construction{' '}
                      <select value={game.priority||''} onChange={e=>{
                        const key=e.currentTarget.value;
                        act(g=>prioritize(g,key));
                      }}>
                        <option value="">Use surplus only</option>
                        {Object.keys(w.cost).filter(k=>k!=='food').map(k=><option key={k} value={k}>{resources[k].name}</option>)}
                      </select>
                    </label>
                    <p>Choose one material to deliver before other jobs use it. Workshops may slow down. Switching projects clears the reservation.</p>
                  </>}
                  {['outpost','ark'].includes(w.id)&&<p>Departure needs 100 idle residents and at least 105 people on Earth. Assigned workers stay home. {fmt(idle)} available.</p>}
                  {Object.entries(w.cost).map(([k,amount])=>{
                    const paid=game.delivered?.[w.id]?.[k]||0;
                    return <div key={k}><progress value={paid} max={amount} aria-label={resources[k].name}/> {resources[k].name} {fmt(paid)} / {fmt(amount)}
                      {w.id===game.work&&progress?.short.includes(k)&&<small className="slow-work"> · Below {Number((amount/180).toFixed(3))}/s{jobs.some(j=>j.output[k])?' · Check '+jobs.find(j=>j.output[k])?.name:''}</small>}
                    </div>
                  })}
                </section>
              ))}
              {works.filter(w=>game.completed?.includes(w.id)).map(w=><p key={w.id}>✓ {w.name} · {w.effect}</p>)}
            </details>
          )}
          {help && (
            <div className="help">
              <strong>Build a civilization, one connection at a time.</strong>
              <p>
                Assign gatherers and hunters for food. Each food threshold
                adds a settler, unassigned unless you have chosen a profession and keeps any excess
                food. Every person eats 0.15 food/s. Add woodcutters, stone
                collectors and hide workers to develop your village. Discoveries
                emerge automatically from lifetime production, without spending
                resources. Jobs continuously consume their listed inputs. Empty
                inputs slow that job. An empty food stockpile has no penalty.
                Non-food jobs wait until food production exceeds village upkeep
                and assigned job inputs. Food producers always work. Tool discoveries permanently improve specific jobs.
                Rest crowded hunting, gathering, fishing and forestry areas to restore yields.
                Gather wild grains and find fresh water to learn cultivation. Saves and up to 8 hours of
                offline progress stay in this browser.
              </p>
              <button onClick={() => setHelp(false)}>Got it</button>
            </div>
          )}
          <Tabs defaultValue="workers">
            <TabsList variant="line" className="main-tabs">
              <TabsTrigger value="workers">
                <Network /> Settlement map
              </TabsTrigger>
              <TabsTrigger value="research">
                <FlaskConical /> Discoveries{' '}
                <span className="tab-count">{game.tech.length}</span>
              </TabsTrigger>
              <TabsTrigger value="compendium">
                <BookOpen /> Compendium
              </TabsTrigger>
            </TabsList>
            <TabsContent value="workers">
              <ConceptMap
                key={mapSession}
                game={game}
                ready={ready}
                blocked={blocked}
                onChange={setGame}
                showHuntingGuide={ready && showHuntingGuide}
                onDismissGuide={() => setHuntingGuide(false)}
              />
            </TabsContent>
            <TabsContent value="compendium">
              <div className="list-heading">
                <h2>Your compendium</h2>
                <span>Discoveries from exploration</span>
              </div>
              {!game.discoveries?.length && (
                <p className="help">
                  Your compendium is empty. Gatherers explore plant life, and
                  hunters explore the surrounding landscape.
                </p>
              )}
              {['Plants', 'Animals', 'Water sources', 'Materials'].map((category) => {
                const entries = compendium.filter(
                  (e) =>
                    e.category === category && game.discoveries?.includes(e.id),
                );
                if (!entries.length) return null;
                return (
                  <section key={category}>
                    <h2>{category}</h2>
                    {[...new Set(entries.map((e) => e.group))].map((group) => (
                      <div key={group}>
                        <h3>{group}</h3>
                        <div className="research-grid">
                          {entries
                            .filter((e) => e.group === group)
                            .map((e) => (
                              <article
                                className="tech-card complete"
                                key={e.id}
                              >
                                <h3>{e.name}</h3>
                                <p>{e.description}</p>
                                <small>
                                  Discovered by{' '}
                                  {e.job === 'hunter' ? 'hunters' : 'gatherers'}
                                </small>
                              </article>
                            ))}
                        </div>
                      </div>
                    ))}
                  </section>
                );
              })}
            </TabsContent>
            <TabsContent value="research">
              <div className="list-heading">
                <h2>Ideas that change everything</h2>
                <span>Newest first · time since settlement began</span>
              </div>
              {game.tech.length === 0 && (
                <p className="help">
                  Your village has not made any discoveries yet. Keep your
                  people working and new ideas will emerge naturally.
                </p>
              )}
              <div className="research-grid">
                {game.tech.slice().reverse().map(id=>technologies.find(t=>t.id===id)!)
                  .map((t) => {
                    const done = game.tech.includes(t.id),
                      available = t.requires.every((r) =>
                        game.tech.includes(r),
                      );
                    return (
                      <article
                        className={`tech-card ${done ? 'complete' : ''}`}
                        key={t.id}
                      >
                        <span className="eyebrow">{eras[t.era]}{game.milestones?.[t.id]!==undefined?' · '+duration(game.milestones[t.id]):''}</span>
                        <h3>
                          {t.name}
                          {done && ' ✓'}
                        </h3>
                        <p>{t.description}</p>
                        <small>
                          {[
                            ...t.requires.map(id=>technologies.find(x=>x.id===id)?.name),
                            ...(t.find||[]).map(id=>compendium.find(x=>x.id===id)?.name),
                            recipe(t.milestones),
                            ...Object.entries(t.activity||{}).map(([id,v])=>
                              id==='surplusTime'?v+' seconds with food reserves':
                              id==='powerTime'?v+' seconds with stored power':
                              id==='independence'?v+' seconds of self-sufficiency':
                              id==='goatgrowth' ? v+' goats raised' :
                              ((jobs.find(j=>j.id===id.replace(/Team$/,''))?.name||'Goat care')+(id.endsWith('Team')?' team':''))+' · '+v+' seconds of practice')
                          ].filter(Boolean).join(' · ') || 'Discovered through exploration'}
                        </small>
                        <span className="discovery-status">
                          {done
                            ? 'Discovered through village life'
                            : available
                              ? 'Emerging through everyday work'
                              : 'Earlier discoveries needed'}
                        </span>
                      </article>
                    );
                  })}
              </div>
            </TabsContent>
          </Tabs>
        </section>
      </main>
      <footer>
        CIV IDLE <span>From camp to the stars.</span>
        <span>Scouting update · Local autosave · 8h offline progress</span>
      </footer>
    </div>
  );
}
