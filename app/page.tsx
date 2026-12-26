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
import LineArt, {Horizon} from '@/components/line-art';
import {chapterArt} from '@/lib/line-art';
import BuilderFocus from '@/components/builder-focus';
import WorldMap from '@/components/world-map';
import ConceptMap from '@/components/concept-map';
import { Progress } from '@/components/ui/progress';
import {
  type Directive, chronicle, monuments, workName, policy, enqueue, reorder, reserve, canReserve, spendable, tradeReport, identity, localFinds, currentTask, idlePeople, expeditions, returnTime, regionalPeople, surveyRoutes, atlas, surveySummary, luxuries, exportCost, workStatus, builderSpeed, methodUnlocks, percentChange, builderUpgrades, labourCost, workFraction,
  developColony, tasks, type Colony, availableCrew, colonyRates, changeCrew, experimentHint, calendarSeconds, ration, foodBalance, populationGrowth, initialState, built, tradeGoods, chapterTitle, nextGoal, availableWorks, chooseWork, works,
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
  const oldEra=Math.max(0,...technologies.filter(t=>before.tech.includes(t.id)).map(t=>t.era));
  const newEra=Math.max(0,...technologies.filter(t=>after.tech.includes(t.id)).map(t=>t.era));
  if(newEra>oldEra)notes.push('Entered '+eras[newEra]);
  const delta=after.population-before.population;
  const arrivals=(after.activity?.migrants||0)-(before.activity?.migrants||0);
  const births=(after.activity?.naturalGrowth||0)-(before.activity?.naturalGrowth||0);
  if(delta||arrivals||births)notes.push('Population '+(delta>0?'+':'')+fmt(delta)+
    (births||arrivals?' · '+fmt(births)+' natural increase · '+fmt(arrivals)+' from migration':'')+
    (births+arrivals>delta?' · '+fmt(births+arrivals-delta)+' departed':''));

  const stock=Object.keys(resources).map(k=>({k,d:after.stock[k]-(before.stock[k]||0)}))
    .filter(x=>Math.abs(x.d)>=1).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,4);
  if(stock.length)notes.push(stock.map(({k,d})=>resources[k].name+' '+(d>0?'+':'')+fmt(d)).join(' · '));
  const discoveries=after.tech.slice(before.tech.length).map(id=>technologies.find(t=>t.id===id)?.name);
  if(discoveries.length)notes.push('Discovered '+discoveries.join(', '));
  const finds=(after.discoveries||[]).slice(before.discoveries?.length||0).map(id=>compendium.find(e=>e.id===id)?.name);
  if(finds.length)notes.push('Found '+finds.join(', '));
  const completed=(after.completed||[]).slice(before.completed?.length||0);
  for(const id of completed)notes.push('Completed '+works.find(w=>w.id===id)?.name);
  for(const id of after.surveyed||[])if(!before.surveyed?.includes(id))notes.push('Scouts returned · '+surveySummary(after,id));
  const exports=Object.entries(tradeReport(after)).sort((a,b)=>b[1].sent-a[1].sent)[0];
  if(exports?.[1].sent)notes.push('Leading route now · '+atlas(after).find(d=>d.id===exports[0])?.name+' ships '+fmt(exports[1].sent)+' goods/s');
  const shipped=(after.activity?.shipments||0)-(before.activity?.shipments||0);
  if(shipped>=1)notes.push(fmt(shipped)+' goods delivered by outposts');
  if(after.civic?.queue?.length)notes.push(after.civic.queue.length+' projects still queued');
  if(after.civic?.surveys?.length)notes.push('Scheduled expeditions · '+after.civic.surveys.length+' awaiting departure');
  const shortages=ratePreview(after).blocked.filter(id=>id!=='builder').map(id=>jobs.find(j=>j.id===id)?.name).filter(Boolean);
  if(shortages.length)notes.push('Check supplies · '+shortages.slice(0,4).join(', '));
  if(!after.work&&after.civic?.queue?.length)notes.push('Resume the paused queue in Public works.');
  if(foodBalance(after)<=0)notes.push('Food shortage · assign more food producers or reduce consumption.');
  if(after.work){
    const status=workStatus(after);
    if(status){
      notes.push(workName(after.work)+' · '+status.percent+'% built');
      if(status.short.length)notes.push('Construction needs '+status.short.map(k=>resources[k].name+(reserve(after,k)?' above reserve':'')).join(', '));
      else if(status.percent===100)notes.push('Departure needs 100 idle residents.');
      else if(!status.builders)notes.push('Assign builders or enable the project priority.');
    }
  }
  return {time:duration(after.time-before.time),notes};
}

export default function Home() {
  const [game, setGame] = useState<Game>(initialState);
  const [arrival,setArrival]=useState<number|null>(null);
  const lastEra=useRef<number|null>(null);
  const hiddenSave=useRef<Game|null>(null);
  const [historyKind,setHistoryKind]=useState('All');
  const [projectFilter,setProjectFilter]=useState('All');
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
  const [tab,changeTab]=useState('workers');
  const [stockFocus,setStockFocus]=useState<{id:string}|null>(null);
  function setTab(value:string){
    setStockFocus(null);
    changeTab(value);
  }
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
      const elapsed=Math.min(28800,Math.max(0,(now-last)/1000));
      last = now;
      setGame(g=>advance(g,elapsed));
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
  const lastTrips=useRef<string[]>([]);
  useEffect(()=>{
    const returned=atlas(game).filter(r=>lastTrips.current.includes(r.id)&&game.surveyed?.includes(r.id));
    if(returned.length)setNotice('Survey complete · '+returned.map(r=>surveySummary(game,r.id)).join(' / '));
    lastTrips.current=expeditions(game).map(t=>t.id);
  },[game.trip,game.trips,game.surveyed]);
  const gameRef = useRef(game);
  gameRef.current = game;
  useEffect(()=>{
    if(!ready)return;
    const track=()=>{
      if(document.hidden)hiddenSave.current=gameRef.current;
      else if(hiddenSave.current?.paused)hiddenSave.current=null;
    };
    document.addEventListener('visibilitychange',track);
    return ()=>document.removeEventListener('visibilitychange',track);
  },[ready]);
  useEffect(()=>{
    if(!ready||document.hidden||!hiddenSave.current)return;
    const before=hiddenSave.current;
    hiddenSave.current=null;
    if(!before.paused&&game.time-before.time>=60)setReport(awayReport(before,game));
  },[ready,game]);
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
  const trips=expeditions(game);
  const queue=game.civic?.queue||[];
  const revealed=visibleConcepts(game);
  const reserveKeys=Object.keys(resources).filter(k=>canReserve(game,k)&&revealed.has(k));
  const entries=chronicle(game);
  const builders=game.workers.builder||0;
  const progress=workStatus(game);
  const task=currentTask(game);
  const { rates, blocked } = ratePreview(game);
  const growth=populationGrowth(game);
  const growthHint=growth.reason==='disabled'?'Enable automatic growth in Settings':
    growth.reason==='paused'?'Resume to grow':
    growth.reason==='housing'?(game.tech.includes('sheltermaking')?'Prioritise shelters in Builders':'Discover shelter-making'):
    growth.reason==='food'?'Need '+(Math.ceil(growth.deficit*100)/100)+' more food/s before cooking':
    (growth.migrants?growth.group+(growth.group===1?' migrant':' migrants'):'Natural growth')+' in ~'+duration(Math.ceil(growth.eta));
  const hint=experimentHint(game);
  const era = Math.max(
    0,
    ...technologies.filter((t) => game.tech.includes(t.id)).map((t) => t.era),
  );
  useEffect(()=>{
    if(!ready)return;
    if(lastEra.current!==null&&era>lastEra.current)setArrival(era);
    lastEra.current=era;
  },[era,ready]);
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
      hiddenSave.current=null;lastEra.current=null;setArrival(null);
      setReport(null);setHistoryKind('All');setProjectFilter('All');
      setTab('workers');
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
          <LineArt id="emblem" size={39}/>
          <span>
            CIV<span className="brand-light">IDLE</span>
          </span>
          <small>A CIVILISATION IN THE MAKING</small>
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
            className="icon-button clock-toggle"
            aria-label={game.paused ? 'Resume game' : 'Pause game'}
            onClick={() => act((g) => ({ ...g, paused: !g.paused }))}
          >
            {game.paused ? <Play size={18} /> : <Pause size={18} />}<span>{game.paused?"Play":"Pause"}</span>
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
              <label htmlFor="subsistence">Subsistence economy</label>
              <p>Residents eat 0.8 food/s instead of 0.15. Hand processing reduces extra harvests. Switching on may pause other jobs until you assign more food workers.</p>
            </div>
            <Switch id="subsistence" checked={!!game.settings?.subsistence} disabled={!ready}
              onCheckedChange={(subsistence)=>setGame(g=>({...g,settings:{showHuntingGuide:true,...g.settings,subsistence}}))}/>
          </div>
          <div className="guide-setting">
            <div>
              <label htmlFor="auto-growth">Automatic population growth</label>
              <p>
                Allow migration and natural growth when beds and food production are available. Switching off preserves progress.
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
      <div className="era-strip" hidden={!era}>
        {eras.slice(0,era+1).map((e, i) => (
          <div
            key={e}
            className={i === era ? 'era current' : i < era ? 'era past' : 'era'}
          >
            <LineArt id={chapterArt[i]} size={19}/><span>{String(i + 1).padStart(2, '0')}</span>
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
            .filter(([k]) => revealed.has(k))
            .map(([k, r]) => (
              <button className="resource" type="button" key={k}
                title={'Show sources and uses of '+r.name}
                aria-label={r.name+' · '+fmt(game.stock[k]||0)+' stored · '+fmt(rates[k]||0)+' per second. Show sources and uses on the settlement map'}
                aria-pressed={stockFocus?.id===k}
                onClick={()=>{changeTab('workers');setStockFocus({id:k})}}>
                <span className="resource-symbol" style={{ color: r.color }}>
                  <LineArt id={k} size={28}/>
                </span>
                <span className="resource-amount">
                  <strong>{r.name}</strong>
                  <small>
                    {fmt(game.stock[k] || 0)}{' '}
                    <span>/ {fmt(capacity(game, k))}</span>
                  </small>
                  {!!reserve(game,k)&&<small> · {fmt(reserve(game,k))} reserved</small>}
                  <progress aria-label={r.name+" in storage"} max={capacity(game,k)} value={game.stock[k]||0}/>
                </span>
                <span
                  className={`rate ${(rates[k] || 0) < 0 ? 'negative' : ''}`}
                >
                  {rates[k] > 0 ? '+' : ''}
                  {fmt(rates[k] || 0)}
                </span>
              </button>
            ))}
          <div className="stock-note">
            Select a resource to trace its sources and uses on the settlement map.
          </div>
          <div className="section-label">SETTLEMENT RECORD</div>
          <p className="record">
            {Math.floor(game.time / 60)} minutes of history
            <br />
            {game.tech.length} discoveries made<br/>{identity(game).title} civilisation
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
            <Horizon era={era} completed={game.completed}/>
          </div>
          {arrival!==null&&<div className="chapter-arrival" role="status">
            <LineArt id={chapterArt[arrival]} size={46}/>
            <div><small>CHAPTER {String(arrival+1).padStart(2,'0')}</small>
              <strong>{eras[arrival]}</strong>{chapterTitle(arrival)}</div>
            <button onClick={()=>setArrival(null)}>Continue</button>
          </div>}
          <div className="population-panel">
            <div>
              <span className="section-label">YOUR PEOPLE</span>
              <div className="population-number">
                <LineArt id="population" size={28}/>
                <strong title={game.population.toLocaleString("en")}>{fmt(game.population)}</strong>
                <span>/ {fmt(housing(game))} capacity</span>
              </div>
            </div>
            <div className="work-count">
              <strong>{fmt(game.population - idle)}</strong>
              <span>{trips.length||regionalPeople(game)?'assigned incl. expeditions and outposts':'assigned'}</span>
            </div>
            <div className="work-count idle">
              <strong>{fmt(idle)}</strong>
              <span>unassigned</span>
            </div>
            <div className="work-count">
              <strong>
                {growth.reason==='housing'?'At capacity':growth.reason==='food'?'Food needed':
                  growth.reason?'Growth paused':'+'+fmt(growth.natural+growth.migration)+'/min'}
              </strong>
              <span>{growthHint}</span>
            </div>
          </div>
          <div className="notice" role="status">
            <LineArt id="stars" size={19}/>
            {game.paused
              ? game.tech.length?'Time is paused. Resume to continue production.':'Paused. Choose a job on the map, assign workers and press Play.'
              : notice}
          </div>
          <details className="public-works timeline">
            <summary><LineArt id="tablets" size={18}/> Civilisation history · {entries.length} milestones · {duration(game.time)}</summary>
            <div className="civic-row">
              <select aria-label="History filter" value={historyKind} onChange={e=>setHistoryKind(e.target.value)}>
                {['All','Chapter','Discovery','Settlement','Survey','Public work','Monument'].map(kind=><option key={kind}>{kind}</option>)}
              </select>
              <small>Newest first · simulated time since settlement</small>
            </div>
            <ol>{entries.filter(x=>historyKind==='All'||x.kind===historyKind).map((x,i)=>
              <li key={i}><small>{x.at<0?'Earlier save':duration(x.at)}</small><LineArt id={x.art} size={24}/><span>{x.label}<small>{x.kind}</small></span></li>)}
            </ol>
            {historyKind!=='All'&&!entries.some(x=>x.kind===historyKind)&&<p>No milestones of this kind yet.</p>}
          </details>
          {report&&<section className="public-works return-log" aria-label="Offline progress">
            <button onClick={()=>setReport(null)}>Dismiss</button>
            <strong>While you were away · {report.time} simulated</strong>
            {report.notes.length?report.notes.map((line,i)=><p key={i}>{line}</p>):<p>No major changes. Check storage and worker assignments.</p>}
          </section>}
          {tab!=='world'&&(options.length>0||trips.length>0||!!game.surveyed?.length)&&<button className="world-link" onClick={()=>setTab('world')}>
            <span><LineArt id="compass" size={19}/> World · {trips.length?trips.length+' expedition'+(trips.length===1?'':'s')+' · next return in '+duration(Math.min(...trips.map(t=>returnTime(t,game)))):options.length?options.length+' routes to explore':(game.surveyed?.length||0)+' territories surveyed'}</span>
            <span>{regionalPeople(game)?regionalPeople(game)+' regional residents · ':''}Open map →</span>
          </button>}
          {(['mars','stars'] as const).map(world=>{
            const c=game[world];
            if(!c)return null;
            const rate=colonyRates(c,built(game,'swarm'));
            const edit=(change:(old:Colony)=>Colony)=>act(g=>g[world]?{...g,[world]:change(g[world]!)}:g);
            const labels={solar:'Solar power',ice:'Ice extraction',oxygen:'Oxygen',crops:'Greenhouses',construction:'Habitats',science:'Research'};
            return <details className="public-works" key={world}>
              <summary><LineArt id={world==='mars'?'orbit':'stars'} size={20}/> {world==='mars'?'Mars':'New Sun'} · {c.people.toLocaleString('en')} settlers · {rate.independent?'Self-sufficient':c.imports?'Supply route on':'Needs attention'}</summary>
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
              <p>{c.terraformed?'Terraforming active · Water and oxygen upkeep −50%.':c.shielded?'Radiation shielding active · Base power demand −50%.':'Develop the settlement by building habitats and researching.'}</p>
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
            <details id="public-works" className="public-works">
              <summary><LineArt id="builder" size={20}/> Public works · {game.work ? works.find(w=>w.id===game.work)?.name : (game.completed?.length||0)+' built'}{progress?' · '+progress.percent+'% built · '+(progress.percent===100?'Awaiting departure':!builders?'Assign builders':!progress.builders?'Project priority off':!progress.fed?'Need food surplus':progress.eta===null?'Waiting for supplies':'~'+duration(progress.eta)+' left'):''} · {availableWorks(game).length} available{queue.length>0?' · '+queue.length+' queued':''}
                {!!progress?.short.length&&<span className="slow-work"> · Low supply of {progress.short.map(k=>resources[k].name).join(', ')}</span>}
              </summary>
              {game.tech.includes('administration')&&<section className="civic-panel">
                <strong>Construction queue</strong>
                <p>{game.work?'Now building '+workName(game.work)+'.':'Queue paused.'} Add available projects below. Builders move on when the current project finishes.</p>
                {queue.map((id,i)=><div key={id} className="civic-row">
                  <span>{i+1}. {workName(id)}</span>
                  <button disabled={!i} aria-label={'Move up '+workName(id)} onClick={()=>act(g=>reorder(g,id,'up'))}>↑</button>
                  <button disabled={i===queue.length-1} aria-label={'Move down '+workName(id)} onClick={()=>act(g=>reorder(g,id,'down'))}>↓</button>
                  <button onClick={()=>act(g=>reorder(g,id,'remove'))}>Remove</button>
                </div>)}
                {!game.work&&queue.length>0&&<button onClick={()=>act(g=>chooseWork(g,queue[0]))}>Resume queue</button>}
              </section>}
              {game.tech.includes('stewards')&&!game.tech.includes('administration')&&<p>Discover Administration to queue projects.</p>}
              {game.tech.includes('stewards')&&<details className="civic-panel">
                <summary>Institutions &amp; reserves · {Object.values(game.civic?.reserves||{}).filter(Boolean).length} protected</summary>
                {built(game,'council')?<label>Council priority <select value={game.civic?.focus||''} onChange={e=>{
                  const focus=e.target.value as Directive;act(g=>policy(g,{focus:focus||undefined}))
                }}>
                  <option value="">No priority</option><option value="food">Food jobs +20% base</option>
                  <option value="industry">Craft jobs +20% base</option><option value="construction">Builders +50% base</option>
                </select></label>:<p>Build the Council hall to set a settlement priority.</p>}
                {built(game,'library')&&<label>Great library · +50% practice <select value={game.civic?.research||''} onChange={e=>{
                  const research=e.target.value;act(g=>policy(g,{research:research||undefined}))
                }}><option value="">No focus</option>{jobs.filter(j=>unlocked(game,j.tech)&&Object.keys(j.output).length).map(j=>
                  <option value={j.id} key={j.id}>{j.name}</option>)}</select></label>}
                {built(game,'guilds')&&<label><input type="checkbox" checked={!!game.civic?.guilds} onChange={()=>act(g=>policy(g,{guilds:!g.civic?.guilds}))}/> Guildhall · release targeted workers when inputs run out and recall them when supplies return.</label>}
                {built(game,'office')&&<p>Trade office · set a market import target below or schedule expeditions on the World map.</p>}
                {built(game,'ministry')&&<p>Ministry of industry · delegate a profession in its production method panel.</p>}
                <h4>Stockpile reserves</h4>
                <p>{built(game,'treasury')?'Choose how much to keep in storage.':'A granary protects food. Build a Treasury after Accounting to protect other goods.'} Residents and livestock can eat reserved food. Construction, production, expeditions and trade use the surplus.</p>
                {reserveKeys.length>0&&<form className="civic-row" onSubmit={e=>{
                  e.preventDefault();const data=new FormData(e.currentTarget);
                  const key=String(data.get('key')),amount=Number(data.get('amount'));
                  act(g=>policy(g,{reserves:{...g.civic?.reserves,[key]:amount}}))
                }}>
                  <select name="key" aria-label="Resource to protect">{reserveKeys.map(k=><option key={k} value={k}>{resources[k].name}</option>)}</select>
                  <input name="amount" aria-label="Reserve amount" required type="number" min="0" max="100000000000" placeholder="Amount"/>
                  <button>Set reserve</button>
                </form>}
                {Object.entries(game.civic?.reserves||{}).filter(([,n])=>n>0).map(([k,n])=><div key={k} className="civic-row">
                  <span>{resources[k].name} · keep {fmt(n)} · {fmt(spendable(game,k))} available {n>capacity(game,k)?' · above capacity':''}</span>
                  <button onClick={()=>act(g=>policy(g,{reserves:{...g.civic?.reserves,[k]:0}}))}>Clear</button>
                </div>)}
              </details>}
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
                const target=Number(data.get('target'));
                act(g=>({...g,trade:{from,to,reserve},...(built(g,'office')?{civic:{...g.civic,importTarget:target}}:{})}));
              }}>
                <strong>Market · {game.trade?resources[game.trade.from].name+' → '+resources[game.trade.to].name:'No route'}</strong>
                <small>Each import costs 0.1 freight plus the export price shown below. Up to one import per second. Keep a smaller reserve to trade small hauls.</small>
                {(['from','to'] as const).map((key,i)=><label key={key}>{i?'Import':'Export'} <select name={key} defaultValue={game.trade?.[key]||tradeGoods[i]}>
                  {(i?tradeGoods:[...tradeGoods,...luxuries.filter(k=>visibleConcepts(game).has(k)||game.trade?.from===k)]).map(k=><option key={k} value={k}>{resources[k].name}{i?'':' · '+exportCost(k)+' per import'}</option>)}
                </select></label>)}
                <label>Keep in reserve <input type="number" name="reserve" min="0" max="100000000000" defaultValue={game.trade?.reserve??0}/></label>
                {built(game,'office')&&<label>Import until stock reaches <input type="number" name="target" min="0" max="100000000000" defaultValue={game.civic?.importTarget||0}/> (0 for full storage)</label>}
                <button type="submit">Set trade route</button>
                {game.trade&&<button type="button" onClick={()=>act(g=>({...g,trade:undefined}))}>Stop trading</button>}
              </form>}
              <div className="builder-crew">
                <strong>Builders · {fmt(builders)}</strong>
                <button aria-label="Release one builder" disabled={!builders} onClick={()=>act(g=>assign(g,'builder',-1))}>−</button>
                <button aria-label="Assign one builder" disabled={!idle} onClick={()=>act(g=>assign(g,'builder',1))}>+</button>
                <button disabled={!builders} onClick={()=>act(g=>assign(g,'builder',-(g.workers.builder||0)))}>Release all</button>
                <span>{fmt(idle)} idle · {builderSpeed(game)} labour/s per builder</span>
              </div>
              <BuilderFocus game={game} onChange={setGame}/>
              <p>Builders stay assigned when work stops. Switching projects saves progress. Construction uses materials together and needs positive food production.</p>
              <div className="civic-row">{['All','Monuments','Institutions'].map(label=>
                <button key={label} aria-pressed={projectFilter===label} onClick={()=>setProjectFilter(label)}>{label}</button>)}</div>
              {availableWorks(game).filter(w=>w.id===game.work||projectFilter==='All'||(projectFilter==='Monuments'?monuments.includes(w.id):['council','treasury','guilds','office','ministry','granary','archive','market','network','library'].includes(w.id))).sort((a,b)=>Number(b.id===game.work)-Number(a.id===game.work)).map(w=>(
                <section key={w.id}>
                  <LineArt id={w.id} size={32}/> <button onClick={()=>act(g=>chooseWork(g,g.work===w.id?'':w.id))}>
                    {game.work===w.id?'Pause':game.delivered?.[w.id]?'Resume':'Start'} · {w.name}
                  </button>
                  {game.tech.includes('administration')&&game.work!==w.id&&<button disabled={queue.includes(w.id)} onClick={()=>act(g=>enqueue(g,w.id))}>{queue.includes(w.id)?'Queued · '+(queue.indexOf(w.id)+1):game.work||queue.length?'+ Queue':'Start queue'}</button>}
                  <p>{monuments.includes(w.id)&&<strong className="landmark-label">Monument · </strong>}{w.effect}</p>
                  <div><progress aria-label="Labour" value={workFraction(game,w)} max={1}/> Labour {fmt(workFraction(game,w)*labourCost(w))} / {fmt(labourCost(w))}</div>
                  {game.work===w.id&&progress&&<p className="build-rate">
                    {game.paused?'When resumed · ':''}
                    {progress.percent===100?'Fully supplied. Waiting for settlers.':
                     !builders?'Assign builders above or on the settlement map.':
                     !progress.builders?'Set the project priority above to resume work.':
                     !progress.fed?'Increase food production to put builders to work.':
                     fmt(progress.rate)+' labour/s · '+progress.efficiency+'% efficiency · '+
                     (progress.eta===null?'Waiting for supplies':'~'+duration(progress.eta)+' left at this rate')}
                  </p>}
                  {['outpost','ark'].includes(w.id)&&<p>Departure needs 100 idle residents and at least 105 people on Earth. Assigned workers stay home. {fmt(idle)} available.</p>}
                  {Object.entries(w.cost).map(([k,amount])=>{
                    const paid=game.delivered?.[w.id]?.[k]||0;
                    return <div key={k}><progress value={paid} max={amount} aria-label={resources[k].name}/> {resources[k].name} {fmt(paid)} / {fmt(amount)}
                      {w.id===game.work&&progress&&paid<amount&&<small> · {Number((progress.used[k]||0).toFixed(3))}/s</small>}
                      {w.id===game.work&&progress?.short.includes(k)&&<small className="slow-work"> · {reserve(game,k)?'At reserve':'Short supply'}{jobs.some(j=>j.output[k])?' · Check '+jobs.find(j=>j.output[k])?.name:''}</small>}
                    </div>
                  })}
                </section>
              ))}
              <details className="civic-panel"><summary>Completed works · {game.completed?.length||0}</summary>
                {built(game,'circle')&&!game.tech.includes('calendar')&&<div className="policy">
                  <strong>Seasonal calendar · {Math.floor(game.activity?.seasonWatch||0)} / {calendarSeconds}s</strong>
                  <progress aria-label="Seasonal observations" max={calendarSeconds} value={game.activity?.seasonWatch||0}/>
                  <small>{game.paused?'Resume to continue observing the sky.':game.workers.farmer?'Farmers are recording the sunrise between the stones.':'Assign a farmer to record the growing season.'}</small>
                </div>}
                {works.filter(w=>game.completed?.includes(w.id)).map(w=><p key={w.id}><LineArt id={w.id} size={20}/> {w.name} · {w.effect}</p>)}
              </details>
            </details>
          )}
          {help && (
            <div className="help">
              <strong>Build a civilization, one connection at a time.</strong>
              <p>
                Assign gatherers and hunters for food. Every resident eats {ration(game)} food/s.
                Free beds and reliable food production let your settlement grow. Stored food attracts
                larger groups of migrants and stays in your stockpile when they arrive. Natural growth
                increases with population. Select Your people for rates and the next arrival.
                New residents wait for assignments unless you choose a profession. Add woodcutters, stone
                collectors and hide workers to develop your village. Discoveries
                emerge automatically from lifetime production, without spending
                resources. Jobs continuously consume their listed inputs. Empty
                inputs slow that job. A low stockpile attracts smaller groups.
                Non-food jobs wait until food production exceeds village upkeep
                and assigned job inputs. Food producers always work. Tool discoveries permanently improve specific jobs.
                Find territories on the World tab. Scouts temporarily leave the workforce. Outpost residents share the population total and consume food once. Rest crowded hunting, gathering, fishing and forestry areas to restore yields.
                Gather wild grains and find fresh water to learn cultivation. Saves and up to 8 hours of
                offline progress stay in this browser.
              </p>
              <button onClick={() => setHelp(false)}>Got it</button>
            </div>
          )}
          <Tabs value={tab} onValueChange={value=>setTab(String(value))}>
            <TabsList variant="line" className="main-tabs">
              <TabsTrigger value="workers">
                <LineArt id="stars" size={19}/> Settlement map
              </TabsTrigger>
              <TabsTrigger value="world"><LineArt id="compass" size={19}/> World</TabsTrigger>
              <TabsTrigger value="research">
                <LineArt id="chemist" size={19}/> Discoveries{' '}
                <span className="tab-count">{game.tech.length}</span>
              </TabsTrigger>
              <TabsTrigger value="compendium">
                <LineArt id="learning" size={19}/> Compendium
              </TabsTrigger>
            </TabsList>
            <TabsContent value="workers">
              <ConceptMap
                stockFocus={stockFocus}
                clearStockFocus={()=>setStockFocus(null)}
                key={mapSession}
                game={game}
                ready={ready}
                blocked={blocked}
                onChange={setGame}
                showHuntingGuide={ready && showHuntingGuide}
                onDismissGuide={() => setHuntingGuide(false)}
              />
            </TabsContent>
            <TabsContent value="world">
              <WorldMap key={mapSession} game={game} onChange={setGame} openHome={()=>setTab('workers')}/>
            </TabsContent>
            <TabsContent value="compendium">
              <header className="journal-title">
                <LineArt id="learning" size={36}/>
                <div>
                  <span>Discoveries from exploration</span>
                  <h2>Your compendium</h2>
                </div>
                <svg viewBox="0 0 144 44" aria-hidden="true" className="journal-stars">
                  <path d="M5 30L31 13L58 26L84 8L107 32L136 20M58 26L75 39L107 32" fill="none" stroke="#56748e"/>
                  {[[5,30],[31,13],[58,26],[107,32],[136,20],[75,39]].map(([x,y])=>
                    <circle key={x} cx={x} cy={y} r={x===58?3:2} fill="currentColor"/>)}
                  <path d="M84 1L85.5 6.5L91 8L85.5 9.5L84 15L82.5 9.5L77 8L82.5 6.5Z" fill="currentColor"/>
                </svg>
              </header>
              {!game.discoveries?.length && (
                <p className="help">
                  Your compendium is empty. Gatherers explore plant life, and
                  hunters explore the surrounding landscape.
                </p>
              )}
              {[
                ['Plants','herbs'], ['Animals','deer'],
                ['Water sources','lake'], ['Materials','bank'],
              ].map(([category,art]) => {
                const entries = compendium.filter(
                  (e) =>
                    e.category === category && game.discoveries?.includes(e.id),
                );
                if (!entries.length) return null;
                return (
                  <section key={category} className="journal-section" data-artwork={art}>
                    <div className="journal-category">
                      <span className="journal-seal"><LineArt id={art} size={27}/></span>
                      <h3>{category}</h3>
                      <span className="journal-rule" aria-hidden="true"/>
                      <span className="journal-count">{entries.length} found</span>
                    </div>
                    {[...new Set(entries.map((e) => e.group))].map((group) => (
                      <div key={group}>
                        <h4 className="journal-group">{group}</h4>
                        <div className="research-grid">
                          {entries
                            .filter((e) => e.group === group)
                            .map((e) => (
                              <article
                                className="tech-card complete"
                                key={e.id}
                              >
                                <LineArt id={e.id} size={40}/><h5>{e.name}</h5>
                                <p>{e.description}</p>
                                <small>
                                  Found by{' '}
                                  {e.job==='survey'?'scouts':e.job === 'hunter' ? 'hunters' : 'gatherers'}{e.job!=='survey'&&atlas(game).some(r=>r.find===e.id||localFinds(r).includes(e.id))?' or scouts':''}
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
                        <LineArt id={t.id} size={40}/><span className="eyebrow">{eras[t.era]}{game.milestones?.[t.id]!==undefined?' · '+duration(game.milestones[t.id]):''}</span>
                        <h3>
                          {t.name}
                          {done && ' ✓'}
                        </h3>
                        <p>{t.description}{builderUpgrades[t.id]?' Builder speed '+percentChange(builderUpgrades[t.id])+' of base.':''}</p>
                        {methodUnlocks(t.id).map(label=><p key={label}>New method · {label}</p>)}
                        <small>
                          {[
                            ...t.requires.map(id=>technologies.find(x=>x.id===id)?.name),
                            ...(t.project?[workName(t.project)]:[]),
                            ...(t.find||[]).map(id=>compendium.find(x=>x.id===id)?.name),
                            recipe(t.milestones),
                            ...Object.entries(t.activity||{}).map(([id,v])=>
                              id==='seasonWatch'?v+' seconds farming after Early astronomy':
                              id==='surplusTime'?v+' seconds with food reserves':
                              id==='powerTime'?v+' seconds with stored power':
                              id==='independence'?v+' seconds of self-sufficiency':
                              id==='shelterbuilder' ? 'Shelter construction · '+v+' seconds of practice' :
                              id==='dairyCare'?v+' seconds tending goats or cattle':
                              id==='sheepCare'?v+' seconds tending sheep':
                              id==='horseCare'?v+' seconds tending horses':
                              id==='goatgrowth' ? v+' animals raised' :
                              ((jobs.find(j=>j.id===id.replace(/Team$/,''))?.name||'Livestock care')+(id.endsWith('Team')?' team':''))+' · '+v+' seconds of practice')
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
        <span>Constellation update · Local autosave · 8h offline progress</span>
      </footer>
    </div>
  );
}
