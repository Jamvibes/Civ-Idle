import { drawing } from '@/lib/line-art';

export default function LineArt({id,size=32}:{id:string;size?:number}){
  const [path,x,y,u,v]=drawing(id);
  return <svg className="line-art" data-art={id} aria-hidden="true" focusable="false"
    width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor"
    strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
    <path d={path}/>
    <g stroke="none" fill="currentColor"><circle cx={x} cy={y} r="1.9"/><circle cx={u} cy={v} r="1.9"/></g>
  </svg>;
}

export function Horizon({era,completed=[]}:{era:number;completed?:string[]}){
  const landmarks=completed.filter(id=>['circle','pyramids','aqueduct','grandCanal','library','cathedral','dam','railway','elevator','swarm'].includes(id));
  return <svg aria-hidden="true" className="horizon" viewBox="0 0 310 92" fill="none" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
    <g stroke="#577587">
      <path d="M2 73L52 48L64 52L109 19L143 46L175 31L222 63L250 50L308 75M85 37L99 34L108 39L113 31L129 35M110 19L115 26L105 49"/>
      <path d="M9 79L72 63L93 65L142 49L165 59L202 55L266 75L305 78" fill="#101e31"/>
      <path d="M33 24L49 16L65 21L78 8M237 19L254 12L278 27L294 20" stroke="#486073"/>
    </g>
    <g fill="#efcf91">{[[33,24],[49,16],[65,21],[78,8],[237,19],[254,12],[278,27],[294,20],[142,13],[163,21],[86,49],[252,39]].map(([x,y])=><circle key={x} cx={x} cy={y} r={x===49||x===278?2:1.2}/>)}</g>
    <path d="M201 8A16 16 0 1 0 221 29A17 17 0 0 1 201 8Z" fill="#e6c384"/>
    <g stroke="#83bcb9" fill="#0e1d2e">
      <path d="M34 81L60 77L73 72L98 77L117 73L171 77L221 70L248 77L281 81M45 85H269M95 89H213"/>
      {[62,78,229,246].map((x,i)=><path key={x} transform={'translate('+x+' '+(i%2?51:44)+') scale('+(i%2 ? .75 : 1)+')'} d="M0 0L-7 13H-3L-11 24H-2V31H2V24H11L3 13H7Z"/>)}
    </g>
    <g stroke="#e8c886" fill="#122031">
      {era<2?<path d="M112 78L135 46L159 78ZM135 46L156 52L180 75L159 78M126 78L135 59L143 78M131 42L139 51M138 42L130 52M185 77L201 72M185 72L201 77M193 69Q184 67 193 56Q203 66 193 69ZM189 51L194 48L190 44"/>:era<7?<path d="M99 78V61L110 53L121 61V78ZM132 74V48H178V74M125 48L155 29L185 48ZM141 52V72M150 52V72M160 52V72M169 52V72M126 75H185M122 79H190M190 74V56L202 45L214 56V74Z"/>:era<10?<path d="M98 78V52H113V78H127V33H145V78H152V22H168V78H178V46H192V78H200V59H215V78ZM160 22V10M134 41V64M160 30V60M185 52V65"/>:<path d="M110 77L125 61H196L208 77ZM135 61L151 42L165 61M151 42V27M166 34Q143 51 130 24ZM132 24L152 16L166 34M151 16L158 10M178 61V43H190V61"/>}
    </g>
    <g stroke="#f2cd8a" fill="#102033" strokeWidth="1.6" strokeLinejoin="round">
      {landmarks.slice(-4).map((id,i)=><path key={id} transform={'translate('+[4,269,42,233][i]+' '+(id==='swarm'||id==='elevator'?1:46)+') scale(1.05)'} d={drawing(id)[0]}/>)}
    </g>
  </svg>
}
