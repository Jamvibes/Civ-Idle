'use client';
import LineArt from '@/components/line-art';
import { useState } from 'react';
import {
  ration,type Game,type Investment,type Camp,type District,atlas,knownLand,worldOpen,
  surveyRoutes,sendScouts,expeditions,recallScouts,returnTime,routeNeed,percentChange,localYield,seaLanes,seaAccess,luxuries,exportCost,idlePeople,explorers,regionalPeople,
  policy, built, spendable, localFinds,terrainProfile,regionalPlans,surveySpeed,identity,investment,invest,configureCamp,campRates,tradeReport,specialties,roadNames,beds,stores,
  resources,compendium,campNames
} from '@/lib/game';

const fmt=(n:number)=>n.toLocaleString('en',{maximumFractionDigits:2,notation:n>=100000?'compact':'standard'});
const label=(k:string)=>resources[k]?.name||k;
const style:Record<string,string>={
  bank:'earth',bend:'water',coast:'water',lake:'water',ridge:'rock',peaks:'rock',grass:'grain'
};
const home={id:'home',x:360,y:262,name:'Home'};
type Props={game:Game;onChange:(fn:(g:Game)=>Game)=>void;openHome:()=>void};

export default function WorldMap({game:g,onChange,openHome}:Props){
  const trips=expeditions(g);
  const travelling=(id:string)=>trips.some(t=>t.id===id);
  const [selected,select]=useState(trips[0]?.id||'home');
  const trip=trips.find(t=>t.id===selected);
  const [team,setTeam]=useState(2);
  const [compact,collapse]=useState(false);
  const land=knownLand(g);
  const sea=seaAccess(g);
  const offshore=selected==='harbour'||!!land.find(p=>p.id===selected)?.sea;
  const chart=land.filter(p=>p.sea===offshore);
  const centre=offshore?'harbour':'home';
  const destinations=atlas(g).filter(p=>p.sea===offshore);
  const surveyed=destinations.filter(p=>g.surveyed?.includes(p.id)).length;
  const explored=(id:string)=>!!g.surveyed?.includes(id);
  const open=surveyRoutes(g);
  const d=land.find(p=>p.id===selected);
  const load=g.returns?.[selected];
  const idle=idlePeople(g);
  const c=g.camps?.[selected];
  const flows=tradeReport(g);
  const f=flows[selected];
  const info=d&&c?campRates(c,d,g):null;
  const sites=Object.keys(g.camps||{}).length;
  const title=(p:District)=>explored(p.id)?p.name:travelling(p.id)?'Exploring':!open.some(r=>r.id===p.id)?'Locked':
    ({bend:'Riverbed',grass:'Plains',bank:'Bluffs',reeds:'Marsh',forest:'Forest',grove:'Valley',
      coast:'Estuary',lake:'Streams',ridge:'Ridge',peaks:'Summit',sea0:'Seabirds',sea1:'Current',
      sea2:'Peaks',sea3:'Ocean',sea4:'Winds',sea5:'Swell'} as Record<string,string>)[p.id];
  const update=(patch:Partial<Pick<Camp,'plan'|'people'|'product'|'porters'|'automatic'|'relay'>>)=>onChange(n=>configureCamp(n,selected,patch));
  const color=(id:string)=>{
    const flow=flows[id];
    if(!flow||!g.camps?.[id]?.people)return '';
    if(flow.fed<1||flow.waiting&&flow.sent>=flow.limit-1e-6)return 'congested';
    return flow.waiting||flow.sent>=flow.limit*.85?'busy':'clear';
  };
  function build(p:District,action:Investment){
    const offer=investment(g,p,action);
    const short=Object.entries(offer.cost).some(([k,n])=>spendable(g,k)<n);
    return <div className="atlas-purchase" key={action}>
      <button disabled={!!offer.need||short} onClick={()=>onChange(n=>invest(n,p.id,action))}>{offer.name}</button>
      <small>{Object.entries(offer.cost).map(([k,n])=><span key={k} className={spendable(g,k)<n?'scarce':''}>{fmt(n)} {label(k)} </span>)}</small>
      {offer.need&&<small>{offer.need}</small>}
    </div>
  }

  const visible=chart.filter(p=>!compact||g.camps?.[p.id]||p.id===selected||travelling(p.id));
  return <section className="atlas">
    <header><div><small>THE SURROUNDING LANDS</small><h2>{offshore?'Overseas':'Home region'}</h2></div>
      <span>{surveyed} / {destinations.length} surveyed here · {sites} outposts · {fmt(idle)} idle</span>
      {sea&&<><button aria-pressed={!offshore} onClick={()=>select('home')}>Home region</button>
        <button aria-pressed={offshore} onClick={()=>select('harbour')}><LineArt id="sailing" size={19}/> Overseas</button></>}
      {sites>0&&<button aria-pressed={compact} onClick={()=>collapse(!compact)}>{compact?'Show all':'Routes only'}</button>}
    </header>
    {!!g.civic?.surveys?.length&&<div className="parties">
      <small>Trade office · launches in order when food and people are available</small>
      {g.civic.surveys.map(({id,team},i)=><button key={id} onClick={()=>onChange(n=>policy(n,{surveys:n.civic?.surveys?.filter(x=>x.id!==id)}))}>
        {i+1}. {land.find(x=>x.id===id)?.clue} · {team} scouts · Cancel</button>)}
    </div>}
    {trips.length>0&&<div className="parties">
      {trips.map(t=><button key={t.id} className="atlas-trip" aria-pressed={t.id===selected} onClick={()=>select(t.id)}>
        <LineArt id="compass" size={18}/>{land.find(x=>x.id===t.id)?.clue}
        <small>{t.team??2} explorers · {returnTime(t,g)}s {g.paused?'paused':'left'}</small>
      </button>)}
    </div>}
    <div className="atlas-body">
      <div>
        <div className="atlas-field" aria-label="Regional map">
          <svg viewBox="0 0 720 520" aria-hidden="true">
            {[100,175,255,320].map(n=><circle key={n} cx="360" cy="262" r={n} className="atlas-ring"/>)}
            {visible.map(p=>{
              const parent=visible.find(x=>x.id===p.parent)||home;
              const dest=g.camps?.[p.id]?home:parent;
              return <g key={p.id}>
                <line data-road={g.camps?.[p.id]?.road} data-sea={p.sea} x1={dest.x} y1={dest.y} x2={p.x} y2={p.y} className={color(p.id)||(explored(p.id)?'known':'unknown')}/>
                {(g.camps?.[p.id]?.relay||flows[p.id]?.via>0)&&<line x1={parent.x} y1={parent.y} x2={p.x} y2={p.y} className="relay"/>}
              </g>
            })}
          </svg>
          <button className="atlas-node capital" aria-pressed={selected===centre} onClick={()=>select(centre)}><LineArt id={offshore?'sailing':'home'}/>{offshore?'Harbour':'Home'}{!offshore&&<small>{fmt(g.population-regionalPeople(g)-explorers(g))}</small>}</button>
          {visible.map(p=>{
            const kind=style[p.art]||'forest',known=explored(p.id);
            const local=g.camps?.[p.id];
            return <button key={p.id} style={{left:p.x/7.2+'%',top:p.y/5.2+'%'}}
              className={'atlas-node '+(known?kind:'fog')+' '+color(p.id)}
              aria-label={known?p.name:p.clue} aria-pressed={selected===p.id}
              onClick={()=>select(p.id)}>
              {known?<LineArt id={p.art}/>:travelling(p.id)?<LineArt id="compass"/>:<b>?</b>}
              {title(p)}
              {local&&<small>{local.people} <LineArt id={local.product} size={12}/></small>}
            </button>
          })}
        </div>
        <div className="atlas-key"><span>┄ Frontier</span><span className="clear">● Flowing</span><span className="busy">● Near limit</span><span className="congested">● Constrained</span><span style={{color:"#c2b2ee"}}>┄ Relay</span></div>
      </div>
      <aside>
        <select aria-label="Select territory" value={d?.id||centre} onChange={e=>select(e.target.value)}>
          <option value="home">Home settlement</option>
          {sea&&<option value="harbour">Overseas chart</option>}
          {land.map(p=><option key={p.id} value={p.id}>{explored(p.id)?p.name:p.clue}</option>)}
        </select>
        {!d?<><h3>{worldOpen(g)?'Choose a route':'Beyond the camp'}</h3>
          <div className="heritage">
            <h4>{identity(g).title} civilisation</h4>
            <small>Your strongest tradition follows accumulated work, voyages and deliveries. It can change as you play.</small>
            {identity(g).scores.map(row=><div key={row.name}>
              <strong><LineArt id={row.art} size={18}/>{row.name} · {fmt(row.share*100)}%</strong>
              <progress max={1} value={row.share}/><small>{row.practice}</small>
            </div>)}
          </div>
          {!worldOpen(g)?<p>Discover tracking or reach 100 gatherer worker-seconds to reveal the first paths. Gathering practice · {Math.min(100,Math.floor(g.activity?.gatherer||0))} / 100</p>:<>
            <p>Select a route. Crews return with a find and supplies. Local yields apply only to outposts. Establish one with village traditions and 30 residents.</p>
            {offshore?<p>{g.tech.includes('navigation')?'Survey nearby islands to chart more distant voyages.':'Survey nearby islands first. Engineering, Sailing and 150 lifetime freight unlock Ocean navigation.'}</p>:
              <p>{sea?'Open Overseas to explore from your harbour.':'Survey the reed beds and discover Village traditions to reach the coast. Sailing requires canoes, cordage, writing and 50 lifetime cordage.'}</p>}
            <p>{regionalPeople(g)} residents in outposts · {explorers(g)} exploring</p>
            {land.filter(p=>g.camps?.[p.id]).map(p=><button className="atlas-row" key={p.id} onClick={()=>select(p.id)}>
              <LineArt id={p.art} size={22}/> {p.name} · {label(flows[p.id].good)} <span className={color(p.id)}>{fmt(flows[p.id].sent)}/s</span>
            </button>)}
          </>}
          <button onClick={openHome}>Return to settlement</button>
        </>:!explored(d.id)?<>
          <h3><LineArt id={d.sea?'sailing':'compass'}/> {d.clue}</h3>
          <p>{d.distance} travel stages · {d.sea?'Voyage':'Land survey'}. Survey to identify local goods and their yields. Cargo needs free storage at home.</p>
          {trip?<><progress value={d.seconds-trip.left} max={d.seconds} aria-label="Survey progress"/>
            <p>Select another uncharted region to send another party. Recall ends this trip without returning the food.</p>
            <button onClick={()=>onChange(n=>recallScouts(n,d.id))}>Recall explorers</button></>:!open.some(x=>x.id===d.id)?
            <p>{routeNeed(g,d)}</p>:<>
              {surveySpeed(g,d)>1&&<p>{d.sea?'Navigation':'Mounted scouts'} · {percentChange(surveySpeed(g,d)-1)} travel speed</p>}
              <label>Explorers · {team}<input type="range" min={2} max={6} value={team} onChange={e=>setTeam(+e.target.value)}/></label>
              <p>{fmt(spendable(g,'food'))} food available · {fmt(idle)} idle. A larger party travels faster. Each destination can host one expedition at a time.</p>
              <button disabled={idle<team||spendable(g,'food')<d.food} onClick={()=>onChange(n=>sendScouts(n,d.id,team))}>Send · {d.food} food · {Math.ceil(d.seconds*2/team/surveySpeed(g,d))}s</button>
              {spendable(g,'food')<d.food&&<p>Gather {fmt(d.food-spendable(g,'food'))} more food.</p>}
              {built(g,'office')&&<button disabled={g.civic?.surveys?.some(x=>x.id===d.id)} onClick={()=>onChange(n=>policy(n,{surveys:[...(n.civic?.surveys||[]),{id:d.id,team}]}))}>Schedule departure</button>}
              {idle<team&&<p>Release {team-idle} more from the settlement.</p>}
            </>}
        </>:<>
          <h3><LineArt id={d.art}/> {d.name}</h3>
          <p>{d.terrain} · {d.distance} travel stages</p>
          <p>{compendium.find(x=>x.id===d.find)?.name} recorded
            {load&&(load.amount?' · Returned with '+fmt(load.amount)+' '+label(load.good):' · No room for cargo')}</p>
          {localFinds(d).map(id=><div key={id} className="local-grade"><LineArt id={id} size={22}/>{compendium.find(x=>x.id===id)?.name}</div>)}
          <h4>Regional suitability</h4>
          {Object.entries(terrainProfile(d)).map(([k,v])=><div className="land-rating" key={k}>
            <span>{k}</span><progress max={180} value={v}/><small>{v>=140?'Excellent':v>=110?'Good':v>=90?'Fair':'Limited'}</small>
          </div>)}
          <h4>Local yields vs base</h4>
          {d.goods.filter(k=>specialties(g,d).includes(k)).map(k=>
            <div className="local-grade" key={k}><LineArt id={k} size={20}/>{label(k)} <strong>{percentChange(localYield(d,k)/100-1)}</strong>
              {luxuries.includes(k)&&<small>Market · 1 buys {1/exportCost(k)} imports</small>}</div>)}
          {d.goods.some(k=>!specialties(g,d).includes(k))&&<small>Further deposits await new discoveries.</small>}
          {d.id==='coast'&&<p>{sea?'Your harbour opens the Overseas chart.':'Discover Sailing with canoes, cordage, writing and 50 lifetime cordage.'}</p>}
          {!c?<><p>Move five idle residents here. One starts as a porter. Each resident still eats {ration(g)} food/s.</p>{build(d,'found')}</>:info&&<>
            <h4>{campNames[c.tier]} · {c.people} / {beds[c.tier]} residents</h4>
            <div className="atlas-recruit"><button disabled={!c.people} onClick={()=>update({people:c.people-1})}>−1</button>
              <button disabled={idle<1||c.people>=beds[c.tier]} onClick={()=>update({people:c.people+1})}>+1</button>
              <button disabled={!c.people} onClick={()=>update({people:0})}>Recall all</button></div>
            <label>Specialisation<select value={c.product} onChange={e=>update({product:e.target.value})}>
              {specialties(g,d).map(k=><option key={k} value={k}>{label(k)}{!d.goods.includes(k)?' · local':''}</option>)}
            </select></label>
            <label>Regional focus<select value={c.plan||''} onChange={e=>update({plan:e.currentTarget.value})}>
              {regionalPlans(g,d,c.product).map(p=><option key={p.id} value={p.id}>{p.name}{p.id?' · '+percentChange(p.bonus)+' output':''}</option>)}
            </select></label>
            {info.plan?<p>{!info.ready?(c.product==='fibres'?'Tend sheep at home to supply this pasture.':'Establish a herd of two at home.') :
              'Requests '+fmt(info.demand)+' '+label(info.plan.supply)+'/s from home · '+percentChange(info.premium)+' output at current supply.'} Shortages preserve basic production.</p>:
              <small>Focus options depend on local goods and discoveries. Changing goods resets the focus.</small>}
            <p>{info.transport.name} · {percentChange(info.transport.bonus)} hauling capacity</p>
            <label>Porters · {info.porters} / {c.people}<input type="range" min={0} max={c.people} disabled={!c.people||c.automatic} value={info.porters} onChange={e=>update({porters:+e.target.value})}/></label>
            {g.tech.includes('administration')&&<label><input type="checkbox" checked={c.automatic} onChange={()=>update({automatic:!c.automatic})}/> Auto-assign porters and use spare relay capacity</label>}
            {!d.goods.includes(c.product)&&<p>Local workers produce these goods for export.</p>}
            <p>{c.people-info.porters} producers · {fmt(info.rate)} {label(c.product)} each/s</p>
            <p>{(d.sea?seaLanes:roadNames)[c.road]} · {fmt(f.sent)} / {fmt(f.limit)} shipped/s<br/>Local production · {fmt(f.output)}/s<br/>Food upkeep · {fmt(f.food)}/s</p>
            {c.people===0?<p>Unstaffed. Stored goods are safe.</p>:f.fed<1?<p className="congested">Short of food or inbound capacity. Increase food or add porters.</p>:f.waiting&&<p className="busy">{f.sent>=f.limit-1e-6?'Exports limited. Add porters or upgrade the route.':'Check storage at home.'}</p>}
            {Object.keys({...c.stock,[c.product]:0}).map(k=><div key={k}><small>{label(k)} · {fmt(c.stock[k]||0)} / {stores[c.tier]} stored</small><progress max={stores[c.tier]} value={c.stock[k]||0}/></div>)}
            {g.tech.includes('transport')&&g.camps?.[d.parent]&&<label><input type="checkbox" checked={c.relay||c.automatic} disabled={c.automatic} onChange={()=>update({relay:!c.relay})}/> Relay via {land.find(x=>x.id===d.parent)?.name} · {fmt(f.via)}/s</label>}
            <small>Storage fills when exports lag. Production above the local limit is lost. Villages and towns increase beds, output and storage.</small>
            {c.tier<2&&build(d,'expand')}
            {c.road<2&&build(d,'road')}
            {!d.sea&&d.water&&c.road<3&&build(d,'canal')}
            {c.road<4&&g.tech.includes('steam')&&build(d,'rail')}
          </>}
        </>}
      </aside>
    </div>
  </section>
}
