import {useId} from 'react';
import {counterColors} from '@/shared/cabinetHandoff';
import type { HomePickerFinish } from '@/components/approved/HomeDoorPicker';
import type { DrawnDoorStyle } from '@/shared/doorVisualizerModel';

export type Look={slug:string;profile:DrawnDoorStyle;hardware:string;handle:string;counter:string;island:string;interior:string;tone?:string;open?:string};
export const inside=[
  ['standard','Standard shelving','/images/projects/modern-shaker-kitchen/detail-pantry-640.webp','Leave space above taller pantry items.'],
  ['coffee','Coffee station','/p5-studio/assets/coffee.webp','Allow enough room to lift the lid of your coffee maker.'],
  ['drawer','Drawer organizer','/p5-studio/assets/drawer.webp','Dividers keep utensils in reach when the drawer opens.'],
  ['pantry','Pull-out pantry','/images/catalog/accessories/pull-out-pantry-640.webp','Sliding shelves bring items at the back into reach.']
];
export const handles=[['bar','Bar pulls'],['knob','Knobs'],['cup','Cup pulls']];
export const swatch:Record<string,string>={Brass:'#bb9147',Nickel:'#b3b4b1',Black:'#302e2c',Quartz:'#eeeae4',Granite:'#575758','Butcher block':'#b58553',Laminate:'#bfb8ab'};

// Front elevations match the cabinetry in the site's 1200 × 628 kitchen photograph.
// Reuse the actual catalog texture on the room, door detail and saved designs.
export function StudioPreview({look,wall,island,zoom=false,paired=false}:{look:Look;wall:HomePickerFinish;island:HomePickerFinish;zoom?:boolean;paired?:boolean}){
 const id='k'+useId().replace(/[^a-zA-Z0-9]/g,'');
 const paint=(name:string)=>'url(#'+id+name+')';
 const inset=({'slab':0,'three-piece':.15,'thin-shaker':.075,'modern-shaker':.176,'alpha-shaker':.195,'beta-shaker':.18})[look.profile];
 const open=look.open||'';
 const metal=open.includes('m')?'#a29f94':swatch[look.hardware];
 const wood=look.counter==='Butcher block';
 const surface=open.includes('c')?'#dedbd5':counterColors[look.counter][look.tone||''] || swatch[look.counter];
 // Measurements are local to each door or drawer, before the SVG is scaled.
 // The ends of the pull and its mounting posts must both fit inside the face.
 function pull(w:number,h:number,side:number,base:boolean){
  if(open.includes('h'))return null;
  const door=side!==0;
  const knob=look.handle==='knob'||(door&&look.handle==='cup');
  const cup=!door&&look.handle==='cup';
  const large=zoom&&door;
  const fridge=door&&!zoom&&h===197;
  const lower=side>2;
  const stile=w*(inset?inset/2:.092);
  const x=door?(side%2?w-stile:stile):w/2;
  const size=door?(large?1.85:w/134):Math.min(w/220,h/32);
  const radius=Math.min(6.4*size,door?stile*.77:h*.22);
  const half=knob?radius:cup?20*size:fridge?65:Math.min(28*size,(door?h:w)*.31);
  const gap=Math.min(h*.18,w*.148);
  const offset=knob?gap:gap+half;
  const y=door?(fridge?h/2:lower?offset:h-offset):!base?h*.21:h/2;
  const thick=size*4.6;
  return <g data-fitting={knob?'knob':cup?'cup':'bar'} transform={`translate(${x} ${y}) rotate(${door&&!knob?90:0})`}>
    {!knob&&!cup&&[-1,1].map(end=><rect key={end} x={end*half*.76-thick*.43} y={-thick*.25} width={thick*.86} height={thick*1.06} fill="#403830"/>)}
    {[true,false].map(shadow=><g key={String(shadow)} transform={shadow?`translate(${size} ${size*1.55})`:undefined} fill={shadow?'#21181055':paint('metal')} stroke={shadow?'none':'#36291999'} strokeWidth={size*.44}>
     {knob?<circle r={radius}/>:cup?<path transform={`scale(${size})`} d="M-20 5Q-20 -8 0 -8T20 5Z"/>:<rect x={-half} y={-thick/2} width={2*half} height={thick} rx={size*1.1}/>}
    </g>)}
  </g>
 }
 function face(x:number,y:number,w:number,h:number,base:boolean,side=0){
   const d=Math.min(w,h)*inset,dy=look.profile==='three-piece'?0:d,rx=look.profile==='beta-shaker'?d*.36:0;
   return <g key={x+'-'+y} data-front={side?'door':'drawer'} transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} fill={paint(base?'island':'wall')} stroke="#292116" strokeWidth="1.1"/>
    <rect width={w} height={h} fill={paint('shade')}/>
    {d>0&&<>
      <rect x={d} y={dy} width={w-2*d} height={h-2*dy} rx={rx} fill={look.profile==='three-piece'?paint(base?'crossIsland':'crossWall'):'#21190e0a'} stroke="#22150c75" strokeWidth={Math.max(.72,d*.055)}/>
      <path d={`M${d},${h-dy}V${dy}H${w-d}`} fill="none" stroke="#2c1d1145" strokeWidth={Math.max(.9,d*.14)}/>
      <path d={`M${d},${h-dy}H${w-d}V${dy}`} fill="none" stroke="#fff9e878" strokeWidth={Math.max(.8,d*.095)}/>
      {look.profile==='beta-shaker'&&<rect x={d*.75} y={d*.75} width={w-1.5*d} height={h-1.5*d} fill="none" stroke="#392a1c88" strokeWidth={Math.max(.8,d*.055)}/>}
      {look.profile.endsWith('a-shaker')&&<path d={`M0 0L${d} ${d}M${w} 0l-${d} ${d}M0 ${h}l${d} -${d}M${w} ${h}l-${d} -${d}`} stroke="#25180950" strokeWidth={Math.max(.7,d*.04)}/>}
    </>}
    {pull(w,h,side,base)}
   </g>
 }
 return <svg className="ks-room" viewBox={zoom?(paired?'0 0 1020 600':'0 0 750 600'):'0 0 1200 628'} role="img" aria-label={[(zoom?'Door':'Kitchen'),!open.includes('f')&&wall.name,!open.includes('d')&&look.profile,(!zoom||paired)&&!open.includes('i')&&island.name+' island',!open.includes('h')&&[!open.includes('m')&&look.hardware,look.handle==='cup'?'drawer cups with door knobs':look.handle==='bar'?'bar pulls':'knobs'].filter(Boolean).join(' '),(!zoom||paired)&&!open.includes('c')&&[look.tone,look.counter,'countertop'].filter(Boolean).join(' ')].filter(Boolean).join(', ')}>
  <defs>
   {[wall,island,wall,island].map((sample,k)=><pattern key={k} id={id+['wall','island','crossWall','crossIsland'][k]} width="580" height="580" overflow="hidden" patternUnits="userSpaceOnUse" patternTransform={k>1?'rotate(90)':undefined}>
     <image href={sample.imageUrl} x="-190" y="-190" width="960" height="960" preserveAspectRatio="none"/>
   </pattern>)}
   <linearGradient id={id+'shade'} x1="0" x2="0.92" y2="0.52"><stop stopColor="#321804" stopOpacity=".16"/><stop offset=".35" stopColor="#fffbed" stopOpacity=".12"/><stop offset="1" stopColor="#452608" stopOpacity=".12"/></linearGradient>
   <linearGradient id={id+'metal'} x2="0" y2="1"><stop stopColor={metal}/><stop offset=".25" stopColor={look.hardware==='Black'?'#63615f':'#fff8e2'}/><stop offset=".55" stopColor={metal}/><stop offset="1" stopColor="#28201b"/></linearGradient>
   <linearGradient id={id+'depth'} x2="0" y2="1"><stop stopColor="#29170a" stopOpacity=".29"/><stop offset=".18" stopColor="#29170a" stopOpacity=".06"/><stop offset="1" stopColor="#29170a" stopOpacity=".04"/></linearGradient>
   <pattern id={id+'stone'} width="120" height="18" patternUnits="userSpaceOnUse">
     <rect width="120" height="18" fill={surface}/>
     {wood?<path d="M0 0H120M0 9H120M30 0V9M85 9V18" stroke="#512d1573" strokeWidth=".9"/>:look.counter==='Granite'?Array.from({length:42},(_,n)=><circle key={n} cx={n*71%120} cy={n*31%18} r={n%4*.3+.4} fill={n%2?'#e1ddd475':'#16131677'}/>):look.counter==='Quartz'&&!open.includes('c')?<path d="M-5 3L22 11L44 9L61 16M36 10L49 2M79 0L93 8L125 4" stroke="#797570" opacity=".22" strokeWidth=".8" fill="none"/>:null}
   </pattern>
   <clipPath id={id+'left'}><path d="M205 100H431V179Q405 183 402 212L446 214V395H300L235 415L239 497H205Z M433 100H445V179H433Z"/></clipPath>
   <clipPath id={id+'right'}><path d="M770 98H946V411L883 394H765V214L799 211Q796 184 770 178Z"/></clipPath>
  </defs>
  {zoom&&paired?<g>
   <rect width="1020" height="600" fill="#e9e1d7"/>
   {face(58,42,345,516,false,1)}
   <rect x="433" y="42" width="542" height="47" fill={paint('stone')}/>
   <rect x="433" y="66" width="542" height="23" fill={paint('depth')}/>
   {face(446,90,516,126,true)}{face(446,216,516,153,true)}{face(446,369,516,189,true)}
  </g>:zoom?<><rect width="750" height="600" fill="#e9e1d7"/><ellipse cx="380" cy="564" rx="180" ry="12" fill="#30221722"/>{face(202,38,345,516,false,1)}</>:<>
   <image href="/p5-studio/assets/materials.webp" width="1200" height="628"/>
   <g clipPath={paint('left')}>
    <rect x="205" y="100" width="248" height="400" fill={paint('wall')}/>
    {[205,265,325,385].map((x,j)=>face(x,101,60,282,false,j%2?2:1))}
    {[205,265,325,385].map((x,j)=>face(x,383,60,114,false,j%2?4:3))}
    <rect x="205" y="100" width="245" height="400" fill={paint('depth')}/>
   </g>
   <g clipPath={paint('right')}>
    {face(765,98,91,78,false,1)}{face(856,98,90,78,false,2)}
    {face(765,176,91,197,false,1)}{face(856,176,90,197,false,2)}{face(765,373,181,50,false)}
    <rect x="765" y="98" width="181" height="320" fill={paint('depth')}/>
   </g>
   <path d="M446 370H566V379H446Z M688 370H765V379H688Z M455 379H566L557 382H455Z M687 379H755V382H697Z" fill={paint('stone')}/>
   <path d="M446 375H566V379H446Z M688 375H765V379H688Z" fill={paint('depth')}/>
   <path data-counter={surface} d="M235 414L306 394H882L974 415V426H235Z" fill={paint('stone')} opacity={look.tone?1:.96}/>
   <path d="M235 414H974V426H235Z" fill={paint('depth')}/>
   <path d="M236 414H973" stroke="#ffffff65" strokeWidth="1.6"/>
   <path d="M240 426H968V627H950L939 611H264L253 627H240Z" fill={paint('island')}/>
   <path d="M255 426H951V627L938 612H266L255 627Z" fill="#30231655"/>
   {[267,488,708].map((x,j)=>[426,470,524].map((y,r)=>face(x,y,[221,220,230][j],[44,54,69][r],true)))}
   <rect x="240" y="426" width="728" height="185" fill={paint('depth')}/>
  </>}
 </svg>
}
