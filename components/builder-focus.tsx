import LineArt from '@/components/line-art';
import {
  builderSpeed, shelterBeds, crewPreview, resources, setBuildRule, type BuildRule, type Game,
} from '@/lib/game';

const levels = [[0,'Off'],[1,'Low'],[2,'Normal'],[4,'High']] as const;
const fmt = (n:number)=>n.toLocaleString('en',{maximumFractionDigits:2});

export default function BuilderFocus({game,onChange,rows=crewPreview(game)}:{
  game:Game;
  onChange:(fn:(g:Game)=>Game)=>void;
  rows?:ReturnType<typeof crewPreview>;
}){
  const speed=builderSpeed(game);
  const auto=game.tech.includes('administration');
  return <div className="build-focus">
    <div className="build-caption">Construction priorities</div>
    <p>{rows.length>1?'Labour relative to Normal · Low −50% · High +100%. ':''}
      {auto?'Unused labour goes to other enabled tasks.':'Blocked tasks hold their share. Switch them off to redirect labour.'}</p>
    <div className="build-grid">
      {rows.map(r=>{
        const {id,rule,name}=r;
        const change=(next:BuildRule)=>onChange(g=>setBuildRule(g,id,next));
        const project=id==='project';
        const waiting=project&&!game.work;
        const icon=project?game.work||'publicworks':id==='upgrades'?'home':id;
        const percent=Math.floor(r.fraction*100+1e-8);
        const status=waiting?'Select a public project':!rule.weight?'Off':
          !r.limit?project?'Waiting for settlers':id==='upgrades'&&r.count===(game.shelters||0)?'All shelters upgraded':'Target met':
          !game.workers.builder?'No builders assigned':
          r.short.length?fmt(r.share)+' assigned · Needs '+r.short.map(k=>resources[k].name).join(', '):
          !r.done?'Needs a food surplus':
          fmt(r.done/speed)+' builders · '+fmt(r.done)+' labour/s';
        return <div key={id} className="build-task">
          <div className="build-label"><LineArt id={icon} size={22}/><strong>{name}</strong>
            <span>{project?percent+'%':fmt(r.count)+' built'}</span>
          </div>
          {id==='shelters'&&<small>+{shelterBeds(game)} places per shelter</small>}
          {id==='upgrades'&&<small>+2 places per upgrade</small>}
          {!waiting&&<progress aria-label={name+' progress'} value={r.fraction} max={1}/>}
          <div role="group" aria-label={name+' priority'} className="build-priorities">
            {levels.map(([weight,label])=><button key={label} aria-pressed={rule.weight===weight}
              onClick={()=>change({...rule,weight})}>{label}</button>)}
          </div>
          <small className={r.short.length?'build-warning':''}>{status}</small>
          {!project&&<small>{percent}% next · {Object.entries(r.cost).map(([k,n])=>n+' '+resources[k].name.toLowerCase()).join(' + ')}</small>}
          {!project&&game.tech.includes('stewards')&&<div className="build-goal">
            <select aria-label={name+' target type'} value={rule.mode||''} onChange={e=>{
              const mode=e.target.value;
              if(mode==='total')change({weight:rule.weight,mode,target:r.count+1});
              else if(mode==='spare')change({weight:rule.weight,mode,target:id==='shelters'?5:10});
              else change({weight:rule.weight});
            }}>
              <option value="">{id==='upgrades'?'Upgrade all':'Continuous'}</option>
              <option value="total">Stop at total</option>
              {id!=='upgrades'&&<option value="spare">{id==='shelters'?'Extra beds':'Spare livestock spaces'}</option>}
            </select>
            {rule.mode&&<input type="number" aria-label={name+' target'} min={0} max={10000000000}
              value={rule.target}
              onChange={e=>{if(e.target.validity.valid)change({...rule,target:Number(e.target.value)})}}
              onFocus={e=>e.target.select()}/>}
          </div>}
        </div>
      })}
    </div>
    {game.paused&&<small>Rates shown for when play resumes.</small>}
  </div>;
}
