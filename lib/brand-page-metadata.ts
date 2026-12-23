import type {Metadata} from 'next';
import {ESTIMATOR_BRAND as brand} from './p5/brand.ts';
import {phase1Description,phase1Title} from './phase1SearchCopy';

/** Branded sharing previews are the owner's preference. Product/article schema
 * retains its real subject image. Neither favicon nor preview display is guaranteed. */
export const BRAND_PAGE_IMAGE=`https://${brand.domain}/brand/page-preview.png`;
export const BRAND_SEARCH_ICON=`https://${brand.domain}/brand/search-icon-96.png`;
type Copy={title:string;description:string};
const COPY:Record<string,Record<string,Copy>>={
 construction:{
  '/':{title:'Custom Home Builder in Boise, ID',description:'Build a custom or semi-custom home in Boise and the Treasure Valley. Explore design-build services, build-on-your-lot options and clear project budgets.'},
  '/services':{title:'Home Building & Design-Build Services',description:'Explore custom homes, semi-custom homes, additions and build-on-your-lot services across Boise and the Treasure Valley. Plan your project with our team.'},
  '/about':{title:'About Our Boise Home Building Team',description:'Learn how Boise Construction Co plans and manages Treasure Valley home builds, from lot evaluation and design through permits, construction and handover.'},
  '/contact':{title:'Contact a Boise Home Builder',description:'Discuss your new home, building lot or addition with Boise Construction Co. Call our team or request project guidance for Boise and the Treasure Valley.'},
  '/resources':{title:'Home Building Worksheets & Guides',description:'Download home-building budget worksheets and lot evaluation checklists. Compare Ada and Canyon County permit steps before planning your Idaho build.'},
  '/blog':{title:'Idaho Home Building Advice & Guides',description:'Read practical Idaho home-building guides on budgets, land, permits, design choices and construction timelines from the Boise Construction Co team.'}},
 remodeling:{
  '/':{title:'Remodeling Contractor in Boise, ID',description:'Plan a kitchen, bathroom or whole-home remodel in Boise and the Treasure Valley. Explore design-build services, project scopes and budget guidance.'},
  '/services':{title:'Kitchen, Bath & Home Remodeling',description:'Explore kitchen, bathroom and whole-home remodeling, additions and ADUs in Boise and the Treasure Valley. See the scope of our design-build services.'},
  '/about':{title:'About Our Boise Remodeling Team',description:'Learn how Boise Remodeling Co plans and manages Treasure Valley renovations, including project scopes, design decisions, communication and construction.'},
  '/contact':{title:'Contact Our Boise Remodeling Team',description:'Discuss your kitchen, bathroom or whole-home renovation with Boise Remodeling Co. Call our team or request a consultation for your Treasure Valley project.'}},
 handyman:{
  '/':{title:'Handyman & Home Repairs in Boise, ID',description:'Get help with repairs, installations and home maintenance in Boise and the Treasure Valley. Describe your project or send a repair list for an estimate.'},
  '/services':{title:'Handyman Repair & Installation Services',description:'Explore drywall repair, painting, carpentry, mounting and maintenance services in Boise and the Treasure Valley. Send your repair list to our local team.'},
  '/about':{title:'About Our Boise Handyman Team',description:'Learn how Boise Handyman Co handles Treasure Valley home repairs and installations, with clear project scopes, scheduling and attention to small jobs.'},
  '/contact':{title:'Contact a Boise Handyman',description:'Contact Boise Handyman Co about your repair list, installation or maintenance project. Call our team or send your scope for a Treasure Valley estimate.'}},
 cabinet:{
  "/locations/boise":{title:"Custom Cabinets in Boise, Idaho",description:"Plan kitchen cabinets, vanities and built-ins for your Boise home. Compare storage layouts, door styles and finishes, then request a design consultation."},
  "/locations/middleton":{title:"Custom Cabinets in Middleton, ID",description:"Built-to-order kitchen cabinets, bathroom vanities, and built-ins in Middleton, ID for homeowners and builders. Request a room-by-room takeoff to start."},
  "/locations/kuna":{title:"Kitchen & Bathroom Cabinets in Kuna",description:"Compare kitchen storage, bathroom vanities and custom cabinetry in Kuna, Idaho. Get help with room layouts, cabinet finishes and installation."},
  "/cabinets":{title:"Cabinets by Room in Boise, Idaho",description:"Browse cabinets for kitchens, bathrooms, laundry rooms, offices and more. Compare storage ideas by room and plan a custom layout in the Treasure Valley."},
  "/catalog":{title:"Cabinet Door Styles & Finishes",description:"Explore cabinet door styles and finishes for your Boise project. Compare colors and profiles before choosing samples for your kitchen or bathroom."},
  "/builders":{title:"Cabinet Packages for Idaho Builders",description:"Planning cabinets for a Treasure Valley build? Share your floor plans, room list and finish specifications to discuss a cabinet package for your project."},
  // Room pages (/cabinets/[room]) take their titles and descriptions from
  // shared/catalog/roomSeo.ts, so they are no longer overridden here.
  "/guides/boise-cabinet-cost-guide":{title:"Boise Cabinet Costs (2026)",description:"Compare Boise kitchen cabinet, vanity and built-in storage budgets. Review materials, finishes, hardware, installation and the details that change your price."},
  "/blog/kitchen-cabinet-cost-boise":{title:"Boise Kitchen Cabinet Costs (2026)",description:"Plan your Boise kitchen cabinet budget with cost ranges, finishes and installation considerations. Compare scope and specifications before requesting a quote."},
  "/blog/cabinet-cost-per-linear-foot":{title:"Cabinet Cost per Linear Foot in Boise",description:"Understand cabinet costs per linear foot in Boise and what the comparison includes. Review cabinet type, materials, hardware and installation before budgeting."},
  "/blog/custom-kitchen-cabinet-cost":{title:"Custom Kitchen Cabinet Costs in Boise",description:"Explore custom kitchen cabinet costs in Boise. See how layout, cabinet construction, door style, finishes and installation shape the project budget."},
  '/':{title:'Boise Cabinets | Built-to-Order Kitchen & Bath Cabinetry',description:'Built-to-order kitchen cabinets, vanities, and built-ins for Boise homeowners and builders. Plywood box construction with room-by-room layout takeoffs.'},
  '/about':{title:'About Our Boise Cabinet Team',description:'Learn how Boise Cabinet Co helps Treasure Valley homeowners and contractors with cabinet layouts, finish selections, supply and installation planning.'},
  '/contact':{title:'Contact Our Boise Custom Cabinet Team',description:'Discuss custom cabinet layouts, finishes, supply or installation with Boise Cabinet Co. Call our team or request help with your Treasure Valley cabinet project.'},
  '/resources':{title:'Cabinet Planning Worksheets & Guides',description:'Plan your cabinetry with budget worksheets, kitchen and bath checklists, and local permit guidance from Boise Cabinet Co in Idaho’s Treasure Valley.'}},
 p5:{
  '/':{title:'Boise Home Construction, Remodeling & Repairs',description:'Find the P5 Home Co team for new construction, remodeling, home repairs or cabinets in Boise and the Treasure Valley. Compare services and plan your project.'},
  '/quote':{title:'Get a Home Project Estimate in Boise',description:'Describe your remodel, new home, cabinet or repair project and attach plans or a scope. Start your Treasure Valley estimate with the right P5 Home Co team.'},
  '/sitemap':{title:'P5 Home Co Pages & Company Directory',description:'Find P5 Home Co pages, project estimate forms and links to our Boise construction, remodeling, handyman and cabinet companies in Idaho’s Treasure Valley.'}}
};
function titleText(meta:Metadata):string{
 const value=meta.title;
 return typeof value==='string'?value:value&&'absolute' in value?value.absolute||brand.name:value&&'default' in value?value.default||brand.name:brand.name;
}
function pagePath(meta:Metadata,hint?:string):string{
 const canonical=meta.alternates?.canonical;
 const value=typeof canonical==='string'?canonical:canonical instanceof URL?canonical.toString():canonical&&typeof canonical==='object'&&'url' in canonical?String(canonical.url):'';
 if(value){try{return new URL(value,`https://${brand.domain}`).pathname.replace(/\/$/,'')||'/';}catch{}}
 return hint&&!hint.includes('[')&&hint!=='__layout__'?(hint.replace(/\/$/,'')||'/'):'';
}
export function withBrandPageMetadata(meta:Metadata,routeHint?:string):Metadata{
 const path=routeHint==='__layout__'?'':pagePath(meta,routeHint);
 const override=routeHint==='__layout__'?undefined:COPY[brand.id]?.[path];
 const phaseTitle=path?phase1Title(path):undefined;
 const phaseDescription=path?phase1Description(path):undefined;
 const original=phaseTitle||titleText(meta);
 const title=override?(override.title.includes(" | ")||override.title.includes(brand.name)?override.title:`${override.title} | ${brand.name}`):original.includes(brand.name)?original:`${original} | ${brand.name}`;
 const description=override?.description||phaseDescription||meta.description||undefined;
 // Keep preview cards on the public page URL even for campaign and calculator variants.
 const stablePath=routeHint==="__layout__"?"":pagePath(meta,routeHint);
 const shareUrl=stablePath.startsWith("/")&&!stablePath.startsWith("//")&&!/[?#\\[\]]/.test(stablePath)
   ?new URL(stablePath, "https://"+brand.domain).href:undefined;
 const image={url:BRAND_PAGE_IMAGE,width:1200,height:630,alt:`${brand.name} brand seal`};
 const originUrl='https://'+brand.domain+'/';
 const icons:Metadata['icons']=routeHint==='__layout__'?{
  icon:[
   {url:BRAND_SEARCH_ICON+'?v=p5-white-1',sizes:'96x96',type:'image/png'},
   {url:originUrl+'favicon-16.png?v=p5-white-1',sizes:'16x16',type:'image/png'},
   {url:originUrl+'favicon-32.png?v=p5-white-1',sizes:'32x32',type:'image/png'},
   {url:originUrl+'favicon.svg?v=p5-white-1',sizes:'any',type:'image/svg+xml'},
  ],
  apple:[{url:originUrl+'brand/search-icon-180.png?v=p5-white-1',sizes:'180x180',type:'image/png'}],
  shortcut:originUrl+'favicon.ico?v=p5-white-1',
 }:meta.icons;
 return {
  ...meta,
  ...(phaseTitle&&!override?{title:phaseTitle}:{}),
  ...(phaseDescription&&!override?{description:phaseDescription}:{}),
  ...(override?{title:{absolute:title},description}:{}),
  ...(icons?{icons}:{}),
  openGraph:{...meta.openGraph,...(shareUrl?{url:shareUrl}:{}),title,description,siteName:brand.name,images:[image]},
  twitter:{...meta.twitter,card:'summary_large_image',title,description,images:[BRAND_PAGE_IMAGE]},
 } as Metadata;
}
