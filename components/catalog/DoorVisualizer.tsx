"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Check, Link2, Search } from "lucide-react";
import { encodeDoors, doorLink, pulls, surfaces, counterColors, validColor, fittings, storageLabel } from "@/shared/cabinetHandoff";
import { DoorFront } from "@/components/catalog/DoorFront";
import { familyButtonClass } from "@/components/family/Button";
import { localAlt } from "@/shared/localAlt";
import {
  DOOR_VISUALIZER_PATH,
  VISUALIZER_FAMILIES,
  visualizerHref,
  visualizerQuoteLine,
  type DrawnDoorStyle,
  type VisualizerFamily,
  type VisualizerFinish,
  type VisualizerSelection,
  type VisualizerStyle,
} from "@/shared/doorVisualizerModel";

/** The /estimate form's draft (KitchenCabinetsQuoteForm, sessionStorage, this tab only). */
const QUOTE_DRAFT_KEY = "brc_estimate_quote_v1";

/** How many chips a family shows before "Show all". */
const CHIP_PAGE = 60;

/** A finish as the page hands it over: the catalog entry plus the URLs to load (already versioned). */
export type VisualizerFinishView = VisualizerFinish & { imageUrl: string; chipUrl: string };

const familyLabel = (family: VisualizerFamily) => VISUALIZER_FAMILIES.find((item) => item.id === family)?.label ?? family;

/**
 * The door visualizer: every catalog finish on every catalog door style, as a
 * cabinet door front drawn in CSS whose surface is the finish's own catalog
 * sample (components/catalog/DoorFront.tsx).
 *
 * The page renders the door a URL names on the server, so a shared link shows
 * its door before and without JavaScript; the controls are one GET form of
 * native radios and plain links. Here a choice only swaps state and rewrites
 * the address, so nothing reloads. One family's chips are on the page at a
 * time, at 160px and lazily loaded; only the chosen sample loads at full size.
 */
export function DoorVisualizer({
  finishes,
  styles,
  initial,
}: {
  finishes: readonly VisualizerFinishView[];
  styles: readonly VisualizerStyle[];
  initial: VisualizerSelection & { all?: boolean };
}) {
  const [finishSlug, setFinishSlug] = useState(initial.finish);
  const [style, setStyle] = useState<DrawnDoorStyle>(initial.style);
  const [family, setFamily] = useState<VisualizerFamily>(initial.family);
  const [query, setQuery] = useState(initial.q);
  const [showAll, setShowAll] = useState(Boolean(initial.all));
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finish = finishes.find((item) => item.slug === finishSlug) ?? finishes[0];
  const activeStyle = styles.find((item) => item.slug === style) ?? styles[0];
  const counts = useMemo(() => {
    const result: Record<VisualizerFamily, number> = { matte: 0, gloss: 0, woodgrain: 0 };
    for (const item of finishes) result[item.family] += 1;
    return result;
  }, [finishes]);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return finishes.filter((item) => item.family === family && (!needle || item.name.toLowerCase().includes(needle)));
  }, [finishes, family, query]);
  // One page of chips at a time: a family's first sixty (and the chosen finish),
  // or everything that matches a search. "Show all" brings the rest.
  const paged = !showAll && !query.trim() && visible.length > CHIP_PAGE;
  const shown = paged
    ? [...visible.slice(0, CHIP_PAGE), ...visible.slice(CHIP_PAGE).filter((item) => item.slug === finish.slug)]
    : visible;
  const selectedIsVisible = shown.some((item) => item.slug === finish.slug);

  type Favorite = {slug:string;profile:DrawnDoorStyle;hardware:string;counter:string;island?:string;handle?:string;interior?:string;tone?:string;open?:string};
  const [picks,setPicks]=useState<Favorite[]>([]);
  const [tone,chooseTone]=useState("");
  const [hardware,H]=useState("Brass"),[counter,C]=useState("Quartz"),[notice,N]=useState("");
  const [manualSamples,setManualSamples]=useState(false);
  const [showSaved,setShowSaved]=useState(false);
  const comparing = picks.length === 3 || (showSaved && picks.length > 0);
  const boardRef = useRef<HTMLDetailsElement>(null);
  function showBoard(saved: boolean) {
    setShowSaved(saved);
    N("");
    requestAnimationFrame(() => {
      const board = boardRef.current;
      board?.querySelector("summary")?.focus({preventScroll:true});
      board?.scrollIntoView({block:"start",behavior:"instant"});
    });
  }
  const accents="&pulls="+encodeURIComponent(hardware)+"&counter="+encodeURIComponent(counter)+(tone?"&tone="+tone:"");
  const shareHref=visualizerHref({finish:finish.slug,style})+accents+"#door-board";

  useEffect(() => setMounted(true), []);
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  // The address always names the door on screen, so it can be copied or reloaded.
  useEffect(() => {
    if (!mounted) return;
    const href = visualizerHref({ finish: finish.slug, style, family: family === finish.family ? undefined : family }) + accents + (location.hash==="#door-board" ? "#door-board" : "");
    // Coalesce rapid swatch taps to stay within mobile browser history limits.
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` === href) return;
    const timer = window.setTimeout(() => {
      window.history.replaceState(null, "", href);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [mounted, finish.slug, finish.family, style, family, accents]);

  function chooseFinish(next: VisualizerFinishView) {
    setFinishSlug(next.slug);
    // A style the catalog does not offer on this finish falls back to the shaker every finish has.
    if (!next.styles.includes(style)) setStyle("modern-shaker");
  }

  const item={slug:finish.slug,profile:style,hardware,counter,...(tone?{tone,island:"match",handle:"bar",interior:"standard",open:"is"}:{})};
  const designs=picks.length ? picks : [item];
  const favoriteKey="cabinet-comparisons-v1";
  useEffect(()=>{
    try{
      const incoming=new URLSearchParams(location.search);
      const pull=incoming.get("pulls"),surface=incoming.get("counter");
      if(pull && pulls.includes(pull))H(pull);
      if(surface && surfaces.includes(surface)){
        C(surface);
        const color=incoming.get("tone");
        if(validColor(surface,color))chooseTone(color);
      }
      const saved=JSON.parse(localStorage.getItem(favoriteKey)||"[]");
      if(Array.isArray(saved))setPicks(saved.filter((v:Favorite)=>finishes.some(f=>f.slug===v?.slug&&f.styles.includes(v.profile))&&pulls.includes(v.hardware)&&surfaces.includes(v.counter)&&encodeDoors([v])).slice(0,3));
    }catch{ /* Session-only is fine. */ }
  },[finishes]);
  useEffect(() => {
    const reveal = () => {
      if (window.location.hash !== "#door-board") return;
      const board = document.getElementById("door-board");
      if (board instanceof HTMLDetailsElement) {
        board.open = true;
        board.scrollIntoView({block:"start", behavior:"instant"});
      }
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  function keep(items:Favorite[]){
    setPicks(items);N("");setManualSamples(false);
    try{localStorage.setItem(favoriteKey,JSON.stringify(items))}catch{N("Saved in this tab only.")}
  }
  function samples(e:React.MouseEvent){
    try{
      const draft=JSON.parse(sessionStorage.getItem(QUOTE_DRAFT_KEY)||"{}");
      const line="Please confirm sample availability for "+picks.map(p=>[
        !p.open?.includes("f")&&finishes.find(f=>f.slug===p.slug)?.name,
        !p.open?.includes("d")&&p.profile,
        p.open?.includes("h")?(!p.open?.includes("m")&&p.hardware+" finish"):[!p.open?.includes("m")&&p.hardware,p.handle?fittings[p.handle][2]:"pulls"].filter(Boolean).join(" "),
        !p.open?.includes("c")&&[p.tone,p.counter].filter(Boolean).join(" "),
        !p.open?.includes("s")&&p.interior&&storageLabel(p.interior),
        !p.open?.includes("i")&&p.island&&p.island!=="match"&&"island in "+p.island
      ].filter(Boolean).join(", ")).join(" / ")+".";
      const text=String(draft.project||"");
      const project=text.includes(line)?text:[text,line].filter(Boolean).join(" ");
      if(project.length>1000)throw Error();
      sessionStorage.setItem(QUOTE_DRAFT_KEY,JSON.stringify({...draft,project}));
    }catch{e.preventDefault();setManualSamples(true)}
  }
  function carryIntoQuote() {
    try {
      const line = visualizerQuoteLine(finish, activeStyle) + " " + hardware + " pulls, " + (tone?tone+" ":"") + counter + " counter.";
      const raw = sessionStorage.getItem(QUOTE_DRAFT_KEY);
      const draft = (raw ? JSON.parse(raw) : {}) as { project?: string };
      const kept = (draft.project ?? "").replace(/Door style: [^.]+\. Finish: [^.]+\.(?: (?:Brass|Nickel|Black) pulls, (?:[A-Za-z]{1,10} )?(?:Quartz|Granite|Butcher block|Laminate) counter\.)?\s*/g, "").trim();
      sessionStorage.setItem(QUOTE_DRAFT_KEY, JSON.stringify({ ...draft, project: kept ? `${line} ${kept}` : line }));
    } catch {
      /* storage unavailable: the form simply opens empty */
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${shareHref}`);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  const unavailable = styles.filter((item) => !finish.styles.includes(item.slug));

  return (
    <div className="dv" data-family-bar-yield="">
      <div className="dv-stage">
        <figure className={`dv-figure${finish.family === "gloss" ? " fp-gloss" : ""}`}>
          <DoorFront profile={style} style={{ "--fp-tex": `url("${finish.imageUrl}")` } as CSSProperties} />
          <figcaption aria-live="polite" aria-atomic="true">
            <b>{finish.name}</b>
            <span>{familyLabel(finish.family)} finish, {activeStyle.name} door</span>
          </figcaption>
        </figure>
      </div>

      <div className="dv-side">
        <form className="dv-controls" method="get" action={DOOR_VISUALIZER_PATH} onSubmit={(event) => event.preventDefault()}>
          <fieldset className="dv-fieldset">
            <legend className="dv-legend">Door style</legend>
            <div className="dv-styles">
              {styles.map((item) => {
                const offered = finish.styles.includes(item.slug);
                return (
                  <label key={item.slug} className={`dv-style${offered ? "" : " is-unavailable"}`}>
                    <input
                      type="radio"
                      name="style"
                      value={item.slug}
                      checked={style === item.slug}
                      disabled={!offered}
                      onChange={() => setStyle(item.slug)}
                      data-clarity-mask="True"
                    />
                    <span>{item.name}</span>
                  </label>
                );
              })}
            </div>
            {/* The line's place is kept, so choosing a woodgrain moves nothing below it. */}
            <div className="dv-notes">
              {unavailable.map((item) => (
                <p className="dv-note" key={item.slug}>
                  {item.name} is offered in {item.families.map((id) => familyLabel(id).toLowerCase()).join(" and ")} finishes.
                </p>
              ))}
            </div>
          </fieldset>

          <fieldset className="dv-fieldset">
            <legend className="dv-legend">Finish</legend>
            <nav className="dv-families" aria-label="Finish family">
              {VISUALIZER_FAMILIES.map((item) => (
                <a
                  key={item.id}
                  href={visualizerHref({ finish: finish.slug, style, family: item.id })}
                  aria-current={family === item.id ? "true" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    setFamily(item.id);
                    setQuery("");
                  }}
                >
                  {item.label} <span>{counts[item.id]}</span>
                </a>
              ))}
            </nav>
            <input type="hidden" name="family" value={family} data-clarity-mask="True" />
            <label className="dv-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search {familyLabel(family).toLowerCase()} finishes by name</span>
              <input
                type="search"
                name="q"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${counts[family]} ${familyLabel(family).toLowerCase()} finishes`}
                autoComplete="off"
                maxLength={60}
                data-clarity-mask="True"
              />
            </label>
            <p className="dv-count" role="status">
              {paged
                ? `Showing ${CHIP_PAGE} of ${counts[family]} ${familyLabel(family).toLowerCase()} finishes`
                : visible.length === counts[family]
                  ? `${counts[family]} ${familyLabel(family).toLowerCase()} finishes`
                  : `${visible.length} of ${counts[family]} ${familyLabel(family).toLowerCase()} finishes`}
            </p>
            <div className="dv-chips" role="radiogroup" aria-label={`${familyLabel(family)} finishes`}>
              {shown.map((item) => (
                <label key={item.slug} className={`dv-chip${item.family === "gloss" ? " dv-chip-gloss" : ""}`} title={item.name}>
                  <input
                    type="radio"
                    name="finish"
                    value={item.slug}
                    checked={finish.slug === item.slug}
                    onChange={() => chooseFinish(item)}
                    data-clarity-mask="True"
                  />
                  <span className="dv-chip-face">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.chipUrl}
                      alt={localAlt(`${item.name} ${familyLabel(item.family).toLowerCase()} cabinet finish sample`)}
                      width={160}
                      height={160}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="sr-only">{item.name}</span>
                </label>
              ))}
              {visible.length === 0 ? <p className="dv-empty">No {familyLabel(family).toLowerCase()} finish has that name.</p> : null}
            </div>
            {/* The row keeps its place, so switching family moves nothing below it. */}
            <div className="dv-more-row">
              {paged ? (
                <a
                  className="dv-link dv-more"
                  href={`${visualizerHref({ finish: finish.slug, style, family })}&all=1`}
                  onClick={(event) => {
                    event.preventDefault();
                    setShowAll(true);
                  }}
                >
                  Show all {visible.length} {familyLabel(family).toLowerCase()} finishes
                </a>
              ) : null}
            </div>
            {showAll ? <input type="hidden" name="all" value="1" data-clarity-mask="True" /> : null}
            {/* Keeps the door on screen when the form is sent without picking a chip. */}
            {selectedIsVisible ? null : <input type="hidden" name="finish" value={finish.slug} data-clarity-mask="True" />}
          </fieldset>
          <noscript>
            <button type="submit" className={familyButtonClass({ variant: "secondary", size: "md" })}>Show this door</button>
          </noscript>
        </form>

        <div className="dv-result">
          <p className="dv-name">
            <b>{finish.name}</b>
            <span>{familyLabel(finish.family)} finish, {activeStyle.name} door</span>
          </p>
          <div className="dv-actions">
            <a className="dv-link" href={"/#studio="+encodeURIComponent(encodeDoors([{slug:finish.slug,profile:style,hardware,counter}]))+"&catalog=1&tone="+tone}>View in a full kitchen</a>
            <a
              className={familyButtonClass({ variant: "primary", size: "lg" })}
              href="/estimate#estimate-request"
              onClick={carryIntoQuote}
            >
              Request a quote with this finish
            </a>
            <a className="dv-link" href={`/search?q=${encodeURIComponent(finish.name)}&finish=${finish.family}`}>
              See cabinets in this finish <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            {mounted ? (
              <button type="button" className="dv-link dv-copy" onClick={copyLink}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
                <span aria-live="polite">{copied ? "Link copied" : "Copy a link to this door"}</span>
              </button>
            ) : null}
          </div>
          <details className="door-board" id="door-board" ref={boardRef} onToggle={e=>{
            if(e.currentTarget.open) e.currentTarget.scrollIntoView({block:"start",behavior:"instant"});
          }}>
            <summary>My design board ({picks.length}/3)</summary>
            {!comparing && <div className="door-setup">
              <p><strong>{finish.name} · {activeStyle.name}</strong><br/>Choose your hardware and counter. Save up to three designs.</p>
              <div className="door-fields">
                <label>Pulls<select value={hardware} onChange={e=>{H(e.target.value);N("")}}>{pulls.map(v=><option key={v}>{v}</option>)}</select></label>
                <label>Counter<select value={counter} onChange={e=>{C(e.target.value);chooseTone("");N("")}}>{surfaces.map(v=><option key={v}>{v}</option>)}</select></label>
                <label>Counter color<select value={tone} onChange={e=>{chooseTone(e.target.value);N("")}}><option value="">Undecided</option>{Object.keys(counterColors[counter]).map(v=><option key={v}>{v}</option>)}</select></label>
              </div>
              <div className="door-links">
                <button type="button" className="dv-link door-primary" onClick={()=>{
                  if(picks.some(p=>p.slug===item.slug && p.profile===item.profile && p.hardware===hardware && p.counter===counter && (p.tone||"")===tone && !p.open?.includes("c")))return N("Already saved.");
                  if (picks.length===2) showBoard(true);
                  keep([...picks,item]);
                }}>Save this look</button>
                {!!picks.length && <button type="button" className="dv-link" onClick={()=>showBoard(true)}>Compare saved ({picks.length})</button>}
              </div>
            </div>}
            {!comparing && <p role="status">{notice}</p>}
            {comparing && <>
            <div className="door-picks">{picks.map((p,i)=>{
              const f=finishes.find(f=>f.slug===p.slug);if(!f)return null;
              return <div key={i}>
               <div data-pull={p.hardware} style={{position:"relative",aspectRatio:"3/4",backgroundImage:'url("'+f.imageUrl+'")',backgroundSize:"cover"}}>
               <DoorFront profile={p.profile} style={{"--fp-tex":'url("'+f.imageUrl+'")',width:"100%",height:"100%"} as CSSProperties}/>
               </div>
               <div><b>{f.name}</b><br/>{styles.find(x=>x.slug===p.profile)?.name}<br/>{p.open?.includes("m")?"":p.hardware}{!p.open?.includes("c")&&" · "+[p.tone,p.counter].filter(Boolean).join(" ")}
               {p.handle&&!p.open?.includes("h")&&<><br/>{fittings[p.handle][2]}</>}
               {p.interior&&!p.open?.includes("s")&&<><br/>{storageLabel(p.interior)}</>}
               {p.island&&<><br/><a className="dv-link" href={"/#studio="+encodeURIComponent(encodeDoors([p]))}>Review full design</a></>}</div>
               <button className="dv-link" type="button" aria-label={"Remove design "+(i+1)} onClick={()=>{showBoard(false);keep(picks.filter((_,j)=>j!==i))}}>Remove</button>
              </div>})}</div>
            <p className="door-note" id="door-sample-guidance" role="status">{manualSamples
              ? "Add samples manually on the form."
              : notice || "Submit the form to check sample availability."}</p>
            <div className="door-links">
              <a className="dv-link door-primary" aria-describedby="door-sample-guidance" href="/estimate#estimate-request" onClick={manualSamples ? undefined : samples}>{manualSamples ? "Open quote form" : "Request samples"}</a>
              <button className="dv-link" type="button" onClick={()=>window.print()}>Print or save PDF</button>
              {picks.length<3 && <button className="dv-link" type="button" onClick={()=>showBoard(false)}>Add a design</button>}
            </div>
            </>}
            <div className="door-links">
              <a className="dv-link" href={doorLink(designs,"plan")}>Plan the room at P5</a>
              <a className="dv-link" href={doorLink(designs,"estimate")}>Estimate kitchen cabinets</a>
            </div>
            {!comparing && <p className="door-note">{picks.length ? "Only saved designs go with your plan or estimate." : "This design goes with your plan or estimate."}</p>}
          </details>
          <style>{`
          #door-board{width:100%;margin:16px 0;text-align:left;scroll-margin-top:12px;line-height:1.35}
          .door-board summary{cursor:pointer;min-height:48px;padding:12px 0;font-weight:650}
          .door-board p{margin:0 0 8px}.door-board p:empty{margin:0}
          .door-board .door-note{font-size:14px;margin:8px 0 0}
          .door-fields,.door-links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:stretch}
          .door-fields label,.door-fields select{min-width:0;width:100%}
          .door-fields select{display:block;min-height:48px;margin-top:4px;font:inherit;font-size:16px;border:1px solid currentColor;padding:4px;border-radius:4px;background:white;color:#383837}
          .door-links{margin:8px 0 0}
          .door-board .dv-link{display:flex;align-items:center;justify-content:center;min-height:44px;line-height:1.25;text-align:center;min-width:0}
          .door-links .dv-link:only-child,.door-links .dv-link:nth-child(3){grid-column:1/-1}
          .door-board .door-primary{color:#fff;background:#383837;text-decoration:none;min-height:48px;padding:4px 8px;font-size:16px}
          .door-picks{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(100%,80px),1fr));overflow-wrap:anywhere;font-size:14px}
          #door-board .door-picks [data-pull]{width:min(100%,112px,12svh);min-height:0;align-self:center;flex:none}
          #door-board .door-picks .fp-door{min-height:0;max-width:100%;height:100%;aspect-ratio:auto}
          .dv .door-picks [data-pull] .fp-pull{width:5px;right:9%}
          .dv .door-picks [data-pull="Nickel"] .fp-pull{background:linear-gradient(90deg,#928e89,#f9f7ed,#918d85)}
          .dv .door-picks [data-pull="Brass"] .fp-pull{background:linear-gradient(90deg,#946731,#efc785,#996831)}
          .door-picks>div{min-width:0;display:flex;flex-direction:column;gap:8px;text-align:center}
          .door-board .door-picks button.dv-link{margin-top:auto}
          /* Short displays already reserve header height plus 16px in the site scroll padding.
             Leave 4px below the measured header and allow for the two-row header before measurement. */
          @media (max-height:620px){
            #door-board{scroll-margin-top:max(-12px,calc(76px - var(--header-height,64px)))}
            #door-board .door-picks>div{gap:6px}
            #door-board .door-links,#door-board .door-note{margin-top:6px}
          }
          @media print{body *{visibility:hidden}.door-board,.door-board *{visibility:visible;print-color-adjust:exact}.door-board{position:absolute;inset:0;max-width:100%}.door-board button,.door-board a,.door-board label,.door-board .door-note{display:none!important}}
          `}</style>
          <p className="dv-sample-note">Catalog samples shown on screen. Confirm your finish with a physical sample.</p>
        </div>
      </div>
    </div>
  );
}
