'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { VisualizerStyle } from '@/shared/doorVisualizerModel';
import type { HomePickerFinish } from '@/components/approved/HomeDoorPicker';
import { encodeDoors, doorLink, pulls, surfaces, counterColors, validColor, openFields, storageKeys, storageOrder, storageLabel, fittings } from '@/shared/cabinetHandoff';
import { StudioPreview, type Look, handles, inside, swatch } from './StudioPreview';

import { Expand, X, Undo2, RotateCcw, Check } from 'lucide-react';

const iconPaths=[
 'M5 2h14v20H5z M8 5h8v14H8z M17.5 13v3',
 'M3 3h6v15a3 3 0 1 1-6 0z M3 8h6 M3 13h6 M9 10l6-6 4 4-10 10 M14 14h7v7H6',
 'M2 7h20v3H2z M4 10v10h16V10 M7 10v10 M17 10v10 M10 13h4 M10 16.5h4',
 'M3 6h18v3H3z M6 9v3 M18 9v3 M8 19a4 4 0 0 1 8 0z',
 'M2 12l5-6h15l-4 6z M2 12v4h16l4-6V6 M18 12v4',
 'M3 3h18v18H3z M3 12h18 M10 7h4 M10 16h4',
];
const shortNames=['Doors','Finish','Island','Hardware','Counter','Storage'];
const savedKey='cabinet-comparisons-v1', draftKey='boise-design-v1';
const groups=['Door style','Finish','Island','Hardware','Countertop','Storage'];
const views=['Full kitchen','Door close-up','Interior details'];
const lengths=[['','Choose in estimate'],['small','About 14 ft'],['medium','About 20 ft'],['large','About 26 ft']];
const initial:Look={slug:'matte-snow-white',profile:'modern-shaker',hardware:'Black',counter:'Quartz',island:'woodgrain-canyon-oak',handle:'bar',interior:'standard',open:'s'};
const one=(x:Look)=>encodeDoors([x]);
const chosen=(x:Look,field:string)=>!x.open?.includes(field);
const handleLabel=(x:Look)=>{
 const label=fittings[x.handle][2];
 return chosen(x,'m')?x.hardware+' '+label.toLowerCase():label;
};

export function CabinetStudio({finishes,styles}:{finishes:readonly HomePickerFinish[];styles:readonly VisualizerStyle[]}){
 const enlarged=useRef<HTMLDialogElement>(null);
 const [large,showLarge]=useState(false);
 const [magnified,magnify]=useState(false);
 const lens=useRef<HTMLDivElement>(null);
 const [look,set]=useState(initial),[undo,historyOf]=useState<Look[]>([]),[saved,keep]=useState<Look[]>([]);
 const [tab,panel]=useState(0),[view,see]=useState(0),[query,search]=useState(''),[family,filter]=useState(''),[limit,more]=useState(24);
 const [run,size]=useState(''),[message,note]=useState(''),[link,showLink]=useState(''),[ready,enable]=useState(false);
 const [manual,showManual]=useState(''),[compare,show]=useState(false);
 const swipe=useRef<number|null>(null),stage=useRef<HTMLDivElement>(null),board=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const frame=lens.current;
  if(!large||!frame)return;
  const id=requestAnimationFrame(()=>{
    frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;
    frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2;
  });
  return ()=>cancelAnimationFrame(id);
 },[large,magnified,view]);
 const bySlug=(slug:string)=>finishes.find(f=>f.slug===slug)!;
 function sampleName(f:HomePickerFinish){
  const matches=finishes.filter(a=>a.family===f.family&&a.name===f.name);
  return matches.length>1?f.name+' ('+(matches.indexOf(f)+1)+' of '+matches.length+')':f.name;
 }
 const island=(x:Look)=>bySlug(x.island==='match'?x.slug:x.island);
 const style=(x:Look)=>styles.find(s=>s.slug===x.profile)!.name;
 const [previewKey,showFeature]=useState('');
 const storage=chosen(look,'s')?storageKeys(look.interior):[];
 const focus=storage.find(k=>k===previewKey)??storage.at(-1)??'standard';
 const detail=inside.find(a=>a[0]===focus)!;
 const hardware=chosen(look,'h')?fittings[look.handle]:['',''];
 function toggleFeature(key:string){
  const remove=storage.some(k=>k===key);
  const next=storageOrder.filter(k=>k===key?!remove:storage.includes(k));
  showFeature(remove?(next.at(-1)??''):key);
  if(!next.length)return clear('s');
  see(2);
  change({interior:next.join('.'),open:flags('','s')});
 }
 function fit(area:number,value:string){
  const pair=hardware.slice(0,2);
  pair[area]=pair[area]===value?'':value;
  if(!pair.some(Boolean))return clear('h');
  const handle=Object.keys(fittings).find(k=>pair[0]===fittings[k][0]&&pair[1]===fittings[k][1]);
  if(handle)change({handle,open:flags('','h')});
 }
 const describe=(x:Look)=>[
  chosen(x,'d')&&style(x),
  chosen(x,'f')&&sampleName(bySlug(x.slug))+' ('+bySlug(x.slug).family+')',
  chosen(x,'i')&&(x.island==='match'?'matching island':sampleName(island(x))+' island ('+island(x).family+')'),
  chosen(x,'h')?handleLabel(x):chosen(x,'m')&&x.hardware+' finish',
  chosen(x,'c')&&[x.tone,x.counter,'counter'].filter(Boolean).join(' '),
  chosen(x,'s')&&storageLabel(x.interior), x.open&&'Remaining details undecided'
 ].filter(Boolean).join(' · ');
 const selected=(field:string)=>chosen(look,field);
 function flags(add:string,remove=''){
   return [...openFields].filter(k=>!remove.includes(k)&&(add.includes(k)||!selected(k))).join('');
 }
 function clear(field:string){
   const reset:Partial<Look>=field==='d'?{profile:'slab'}:
    field==='f'?{slug:look.profile==='three-piece'?finishes.find(f=>f.styles.includes('three-piece'))!.slug:initial.slug}:
    field==='i'?{island:'match'}:field==='h'?{handle:'bar'}:
    field==='m'?{hardware:'Nickel'}:field==='c'?{counter:initial.counter,tone:undefined}:{interior:'standard'};
   change({...reset,open:flags(field)},'Selection cleared.');
   if(field==='s')see(0);
 }
 function pick(field:string,active:boolean,patch:Partial<Look>){
  if(active && selected(field))clear(field);
  else change({...patch,open:flags('',field)});
 }
 const current=bySlug(look.slug),other=island(look);
 const target=tab===2?other:current,code=one(look);
 const summary=describe(look)+(run?' · '+lengths.find(a=>a[0]===run)![1]+' base cabinets':'');
 const displayed=finishes.filter(f=>f.styles.includes(look.profile)&&(!family||family===f.family)&&f.name.toLowerCase().includes(query.trim().toLowerCase()));
 function resetFilter(){search('');filter('');more(24)}
 function focusPreview(){requestAnimationFrame(()=>stage.current?.scrollIntoView({block:'start',behavior:'instant'}))}
 function choose(i:number){
  panel(i);
  const tabs=stage.current?.querySelector('.ks-tabs');
  if(tabs && tabs.scrollWidth>tabs.clientWidth){
    const button=tabs.children[i] as HTMLElement;
    tabs.scrollLeft+=button.getBoundingClientRect().left-tabs.getBoundingClientRect().left-(tabs.clientWidth-button.offsetWidth)/2;
  }
  resetFilter();note('');showManual('');showLink('');
  if(i===5)see(2);
  else if(i===3)see(1);
  else if(view===2||i===2||i===4)see(0);
 }
 function change(data:Partial<Look>,notice=''){
  const updated={...look,...data};
  if(!one(updated)){note('Choose a compatible finish to continue.');return}
  if(one(updated)!==code){historyOf(old=>[look,...old].slice(0,30));set(updated)}
  note(notice);showLink('');showManual('');
 }
 function profile(s:VisualizerStyle){
  if(s.slug===look.profile&&selected('d'))return clear('d');
  const valid=finishes.find(f=>f.styles.includes(s.slug))!;
  const patch:Partial<Look>={profile:s.slug,open:flags('','d')};
  if(!current.styles.includes(s.slug))patch.slug=other.styles.includes(s.slug)?other.slug:valid.slug;
  if(look.island!=='match'&&!other.styles.includes(s.slug))patch.island='match';
  change(patch,patch.slug||patch.island?'3 Piece is available in woodgrain. A compatible finish is shown. Undo restores your previous design.':'');
 }
 useEffect(()=>{
  function normalize(x:Partial<Look>):Look|null{
   if(x?.open!=null&&typeof x.open!=='string')return null;
   const next={slug:x?.slug,profile:x?.profile,hardware:x?.hardware||'Brass',counter:x?.counter||'Quartz',handle:x?.handle||'bar',island:x?.island||'match',interior:x?.interior||'standard',tone:x?.tone||undefined,open:x?.open||''} as Look;
   return bySlug(next.slug)?.styles.includes(next.profile)&&island(next)?.styles.includes(next.profile)&&one(next)?next:null;
  }
  function restore(){
   try{
    const list=JSON.parse(localStorage.getItem(savedKey)||'[]');
    if(Array.isArray(list))keep(list.slice(0,3).map(normalize).filter((a):a is Look=>!!a));
   }catch{/* The studio also works without device storage. */}
  }
  function incoming(){
   const hash=location.hash,params=new URLSearchParams(hash.slice(1)),shared=params.get('studio');
   if(shared){
    const [slug,profile,hardware,counter,island,handle,interior,tone,open]=shared.split('~');
    let next=normalize({slug,profile:profile as Look['profile'],hardware,counter,island,handle,interior,tone,open});
    const backColor=params.get('tone');
    if(next&&params.has('catalog')&&validColor(next.counter,backColor))next={...next,tone:backColor};
    let length='';
    if(next && params.has('catalog') && shared.split('~').length===4){
     try{
      const draft=JSON.parse(sessionStorage.getItem(draftKey)||'{}'),old=normalize(draft.look);
      if(old){
       const backTone=params.get('tone');
       const keepTone=old.counter===next.counter&&!params.has('tone')?old.tone:undefined;
       const restored={tone:validColor(next.counter,backTone)?backTone:keepTone,open:old.open?.split('').filter(k=>
        (k==='d'?old.profile===next?.profile:k==='f'?old.slug===next?.slug:k==='c'?old.counter===next?.counter&&!next?.tone:k==='h'||k==='m'?old.hardware===next?.hardware:true)).join('')};
       next=normalize({...next,...restored,island:old.island,handle:old.handle,interior:old.interior})||
        normalize({...next,...restored,island:'match',handle:old.handle,interior:old.interior});
      }
      if(lengths.some(a=>a[0]===draft.run))length=draft.run;
     }catch{}
    }
    if(next && (one(next)===shared||shared.split('~').length===4)){
     set(next);showFeature('');size(length);historyOf([]);panel(0);see(0);show(false);showLink('');note(params.has('catalog')?'Catalog selection applied.':'Shared design opened.');focusPreview();
    }else note('This design link is unavailable. Choose a finish below.');
   }else if(['#door-preview','#finishes','#planning','#project-planner','#studio'].includes(hash)){
    if(hash==='#finishes'){choose(1);see(0)}
    if(hash==='#door-preview'){choose(0);see(1)}
    focusPreview();
   }
  }
  try{
   const draft=JSON.parse(sessionStorage.getItem(draftKey)||'{}');
   const design=normalize(draft.look);
   if(design)set(design);
   if(lengths.some(a=>a[0]===draft.run))size(draft.run);
  }catch{/* No draft. */}
  restore();incoming();enable(true);
  window.addEventListener('hashchange',incoming);window.addEventListener('pageshow',restore);
  return ()=>{window.removeEventListener('hashchange',incoming);window.removeEventListener('pageshow',restore)};
 },[finishes]);
 useEffect(()=>{
  if(!ready)return;
  window.dispatchEvent(new Event('cabinet:updated'));
  try{sessionStorage.setItem(draftKey,JSON.stringify({look,run}))}catch{}
  if(location.hash.startsWith('#studio=')&&new URLSearchParams(location.hash.slice(1)).get('studio')!==code)
    window.history.replaceState(window.history.state,'',location.pathname+location.search+'#studio');
 },[code,look,run,ready]);
 function persist(list:Look[]){
  keep(list);
  try{localStorage.setItem(savedKey,JSON.stringify(list));note(list.length===1?'Design saved. Change a detail and save again to compare.':list.length?list.length+' designs saved.':'Saved designs cleared.')}
  catch{note('Device storage is unavailable. Copy a link to keep this design.')}
  if(!list.length)show(false);
 }
 function reveal(){show(true);requestAnimationFrame(()=>{board.current?.focus({preventScroll:true});board.current?.scrollIntoView({block:'start'})})}
 function save(){
  if(saved.some(s=>one(s)===code)){note('Already saved.');reveal();return}
  if(saved.length===3){note('Remove a design to save another.');reveal();return}
  persist([...saved,look]);
  if(saved.length)reveal();
 }
 async function share(){
  const url=location.origin+'/#studio='+encodeURIComponent(code);
  try{await navigator.clipboard.writeText(url);note('Design link copied.')}catch{showLink(url);note('Copy this link to share your design.')}
 }
 function samples(e:MouseEvent,items:Look[]){
  const line='Please confirm physical sample availability for '+items.map(x=>describe(x)).join(' / ')+'.';
  try{
   const key='brc_estimate_quote_v1',draft=JSON.parse(sessionStorage.getItem(key)||'{}');
   const text=String(draft.project||'');
   const project=text.includes(line)?text:[text,line].filter(Boolean).join(' ');
   if(project.length>1000)throw Error();
   sessionStorage.setItem(key,JSON.stringify({...draft,project}));
  }catch{e.preventDefault();showManual(line);note('Copy these details into your sample request.')}
 }
 const savedPlan=doorLink(saved,'plan')+(run?'&option='+encodeURIComponent(JSON.stringify({project:'kitchen-cabinets',answers:{size:run},tier:'mid'})):'');
 const estimate=doorLink([look],'estimate')+(run?'&run='+run:'');
 const catalog='/catalog/door-visualizer?finish='+look.slug+'&style='+look.profile+'&pulls='+look.hardware+'&counter='+encodeURIComponent(look.counter)+(look.tone?'&tone='+look.tone:'')+'#door-board';
 const labels=[selected('d')?style(look):'Choose a door',selected('f')?sampleName(current):'Choose a finish',
  !selected('i')?'Choose an island finish':look.island==='match'?'Matches cabinets':sampleName(other),
  selected('m')?look.hardware+' finish':selected('h')?'Choose a finish':'Choose hardware',selected('c')?[look.tone,look.counter].filter(Boolean).join(' '):'Choose a material',storage.length?storage.length+' selected':'Select all that apply'];
 const preview=()=>view===2?<img src={detail[2]} alt={detail[1]+' interior example'}/>:
  <StudioPreview wall={current} island={other} look={look} zoom={view===1} paired={tab===3||tab===4}/>;
 function viewBar(full:boolean){
  return <div className="ks-views" role="group" aria-label="Preview">
   {views.map((s,i)=><button key={s} type="button" aria-label={s} aria-pressed={view===i} onClick={()=>{
     if(i===2)choose(5);else if(tab===5)choose(0);
     see(i);
    }}>{['Kitchen','Close-up','Interior'][i]}</button>)}
   <button type="button" aria-label={full?'Close preview':'Enlarge preview'} onClick={()=>{
    if(full)enlarged.current?.close();else{magnify(viewportSmall());showLarge(true);enlarged.current?.showModal()}
   }}>{full?<X size={20}/>:<Expand size={19}/>}</button>
  </div>
 }
 return <section id="planning" className="ks" aria-labelledby="ks-title" data-cabinet-design={code} data-cabinet-label={summary} data-run={run}>
  <div id="project-planner"><div id="finishes"><div id="door-preview"/></div></div>
  <header className="ks-heading">
   <h2 id="ks-title">Cabinet <em>Design Studio</em></h2>
   <p>Choose a detail to change it. Tap a selected option again to clear it. Save up to three designs to compare.</p>
  </header>
  {/* Keep the mobile action bar on the hero. Only the interactive area takes over the bottom edge. */}
  <div data-family-bar-yield="" data-suppress-sticky-cta="">
  <div className="ks-grid" id="studio" ref={stage}>
   <div className="ks-visual">
    {viewBar(false)}
    <div className="ks-photo" data-view={view}>{preview()}</div>
    <p className="ks-caption">{view===2?detail[1]+' · '+detail[3]:tab===3?'Choose hardware for doors and drawers separately.':tab===4?'Counter colors are illustrative. Confirm the finish with a physical sample.':'Colors vary by screen and lighting. Confirm finishes with physical samples.'}</p>
    <dialog ref={enlarged} className="ks-enlarged" aria-label="Enlarged design" onClose={()=>showLarge(false)}>
     {large&&<>{viewBar(true)}
      <div className="ks-lens" ref={lens} tabIndex={0} role="region" aria-label="Design preview" data-zoom={magnified}>
       <div className="ks-photo" data-view={view}>{preview()}</div>
      </div>
      <div className="ks-zoom">
       <button type="button" onClick={()=>magnify(v=>!v)}>{magnified?'Fit to screen':'Zoom in 2×'}</button>
       {magnified&&<span>Scroll to see more</span>}
      </div>
      <p>{summary}</p></>}
    </dialog>
   </div>
   <div className="ks-controls">
    <div className="ks-tabs" onTouchStart={e=>{swipe.current=e.touches[0].clientX}} onTouchEnd={e=>{
     const dx=e.changedTouches[0].clientX-(swipe.current??e.changedTouches[0].clientX);
     if(Math.abs(dx)>55&&e.currentTarget.scrollWidth<=e.currentTarget.clientWidth)choose(Math.max(0,Math.min(groups.length-1,tab+(dx<0?1:-1))));
     swipe.current=null;
    }} role="group" aria-label="Design options">
     {groups.map((s,i)=><button type="button" key={s} aria-label={s} aria-pressed={tab===i} onClick={()=>choose(i)}>
       <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[i]}/></svg>
       <span>{shortNames[i]}</span></button>)}
    </div>
    <div className="ks-tools">
     <strong aria-live="polite">{labels[tab]}</strong>
     <button type="button" disabled={!undo.length} onClick={()=>{set(undo[0]);showFeature('');if(tab===5)see(chosen(undo[0],'s')?2:0);historyOf(undo.slice(1));resetFilter();note('');showLink('');showManual('')}}><Undo2 size={16} aria-hidden="true"/>Undo</button>
     <button type="button" onClick={()=>{choose(0);see(0);showFeature('');change({...initial,tone:undefined},'Original look restored. Measurements and saved designs are unchanged.')}}><RotateCcw size={15} aria-hidden="true"/>Reset</button>
    </div>
    <div className="ks-options" data-choice={tab} key={tab} role="group" aria-label={groups[tab]}>
    {tab===0&&<div className="ks-styles">{styles.map(s=><button key={s.slug} type="button" aria-pressed={selected('d')&&s.slug===look.profile} onClick={()=>profile(s)}>
     <span aria-hidden="true"><StudioPreview zoom look={{...look,profile:s.slug}} wall={current.styles.includes(s.slug)?current:finishes.find(f=>f.styles.includes(s.slug))!} island={other}/></span>{s.name}
    </button>)}</div>}
    {(tab===1||tab===2)&&<>
     {tab===2&&<button className="ks-match" type="button" aria-pressed={selected('i')&&look.island==='match'} onClick={()=>pick('i',look.island==='match',{island:'match'})}>Match cabinets</button>}
     <div className="ks-find">
      <input type="search" value={query} onChange={e=>{search(e.target.value);more(24)}} aria-label="Find a finish" placeholder={'Search '+finishes.filter(f=>f.styles.includes(look.profile)).length+' finishes'}/>
      <select value={family} aria-label="Finish type" onChange={e=>{filter(e.target.value);more(24)}}><option value="">All</option>{['Matte','Gloss','Woodgrain'].map(t=><option key={t} value={t.toLowerCase()} disabled={look.profile==='three-piece'&&t!=='Woodgrain'}>{t}</option>)}</select>
     </div>
     <div className="ks-chips">{displayed.slice(0,limit).map(f=><button key={f.slug} title={sampleName(f)} aria-label={sampleName(f)+' '+f.family} type="button" aria-pressed={selected(tab===1?'f':'i')&&target.slug===f.slug&&(tab!==2||look.island!=='match')} onClick={()=>{pick(tab===1?'f':'i',target.slug===f.slug&&(tab===1||look.island!=='match'),tab===1?{slug:f.slug}:{island:f.slug});if(viewportSmall()){(document.activeElement as HTMLElement|null)?.blur();focusPreview()}}}>
      <img loading="lazy" src={f.chipUrl} alt="" width="64" height="64"/><span>{sampleName(f)}</span>
     </button>)}</div>
     {displayed.length>limit&&<button type="button" onClick={()=>more(limit+24)}>Show more finishes</button>}
     {!displayed.length&&<button type="button" onClick={resetFilter}>No matches. Clear filters</button>}
    </>}
    {tab===3&&<>
     {['Doors','Drawers'].map((part,area)=><div key={part} className="ks-fittings" role="group" aria-label={part+' hardware'}>
      <span>{part}</span>
      {handles.slice(0,area?3:2).map(([value,label])=>
       <button key={value} type="button" aria-pressed={hardware[area]===value} onClick={()=>fit(area,value)}>
        <svg viewBox="0 0 72 24" width="44" height="16" aria-hidden="true" fill={selected('m')?swatch[look.hardware]:'#a29f94'} stroke="#241f1b80" strokeWidth=".9">
         {value==='knob'?<circle cx="36" cy="12" r="8"/>:value==='cup'?<path d="M13 18Q13 4 36 4T59 18Z"/>:<path d="M14 13v4h5v-4h34v4h5v-4h6V8H8v5z"/>}
        </svg>{label}
       </button>)}
     </div>)}
     <div className="ks-row ks-metal" role="group" aria-label="Hardware finish">{pulls.map(s=><button type="button" key={s} aria-pressed={selected('m')&&look.hardware===s} onClick={()=>pick('m',look.hardware===s,{hardware:s})}><i style={{backgroundColor:swatch[s]}}>{selected('m')&&look.hardware===s&&<Check size={16} aria-hidden="true"/>}</i>{s}</button>)}</div></>}
    {tab===4&&<>
     <div className="ks-material" role="group" aria-label="Countertop material">{surfaces.map(s=>
      <button key={s} type="button" aria-pressed={selected('c')&&look.counter===s} onClick={()=>pick('c',look.counter===s,{counter:s,tone:undefined})}>{s}</button>)}</div>
     {selected('c')?<div className="ks-tones" role="group" aria-label="Countertop color">{Object.entries(counterColors[look.counter]).map(([name,color])=>
      <button type="button" key={name} aria-pressed={look.tone===name} onClick={()=>change({tone:look.tone===name?undefined:name})}>
       <i data-material={look.counter} style={{backgroundColor:color}}>{look.tone===name&&<Check size={15} strokeWidth={3} aria-hidden="true"/>}</i>{name}
      </button>)}</div>:<p>Choose a material to see its colors.</p>}
    </>}
    {tab===5&&<div className="ks-row ks-storage">{inside.map(([key,label,src])=>
      <button key={key} type="button" aria-pressed={storage.some(k=>k===key)} onClick={()=>toggleFeature(key)}>
       <img alt="" loading="lazy" src={src}/><span aria-hidden="true"><Check size={16} strokeWidth={3}/></span>{label}
      </button>)}</div>}
    </div>
    <div className="ks-actions">
     <a className="ks-estimate" href={estimate}>Get my instant estimate</a>
     <button type="button" onClick={save}>Save design</button>
    </div>
    <div className="ks-links">
     {!!saved.length&&<button type="button" onClick={compare?()=>show(false):reveal} aria-expanded={compare}>{compare?'Hide designs':'Compare ('+saved.length+')'}</button>}
     <button type="button" onClick={share}>Copy link</button>
     <a href="/estimate#estimate-request" onClick={e=>samples(e,[look])}>Request samples</a>
    </div>
    <div role="status" className="ks-note">{message}</div>
    {link&&<input aria-label="Design link" readOnly value={link} onFocus={e=>e.target.select()}/>}
    {manual&&<><textarea aria-label="Sample request details" readOnly value={manual} onFocus={e=>e.target.select()}/><a href="/estimate#estimate-request">Open request form</a></>}
   </div>
  </div>
  {compare&&<div className="ks-board" ref={board} tabIndex={-1} aria-label="Saved designs">
   <h3>Your saved designs</h3>
   <div className="ks-columns">{saved.map((x,i)=><article key={one(x)}>
    <StudioPreview look={x} wall={bySlug(x.slug)} island={island(x)}/>
    <p>{describe(x)}</p>
    <button type="button" onClick={()=>{choose(0);see(0);showFeature('');change({...x,tone:x.tone,open:x.open});focusPreview()}}>Edit design {i+1}</button>
    <button type="button" aria-label={'Remove design '+(i+1)} onClick={()=>persist(saved.filter((_,n)=>n!==i))}>Remove</button>
   </article>)}</div>
   <div className="ks-links">
    <a href={doorLink(saved,'estimate')+(run?'&run='+run:'')}>Estimate with saved designs</a>
    <a href={savedPlan}>Save to My Project</a>
    <a href="/estimate#estimate-request" onClick={e=>samples(e,saved)}>Request saved samples</a>
   </div>
  </div>}
  <details className="ks-plan">
   <summary>Review design and add measurements</summary>
   <p>{summary}</p>
   <label>Base cabinets, excluding appliances<select id="run-size" value={run} onChange={e=>size(e.target.value)}>{lengths.map(([k,name])=><option key={k} value={k}>{name}</option>)}</select></label>
   <p>Measurements help set your preliminary range. Style and material preferences go to your designer. Confirm the scope in your estimate.</p>
   <div className="ks-links">
    <button type="button" onClick={()=>window.dispatchEvent(new Event('cabinet:plan'))}>View my project plan</button>
    <a href={estimate}>Estimate this design</a>
    <button type="button" onClick={()=>window.dispatchEvent(new Event('cabinet:consult'))}>Use design in consultation</button>
    <a href="/cabinets/kitchen#measure">How to measure</a>
    <a href={catalog}>Open in door catalog</a>
    <a href="/instant-estimate">All cabinet projects</a>
   </div>
  </details>
  </div>
 </section>
}
function viewportSmall(){return window.matchMedia('(max-width: 850px)').matches}
