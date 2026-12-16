import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { runInNewContext } from "node:vm";
import { encodeDoors, storageOrder, fittings, doorLink } from "../shared/cabinetHandoff.ts";

const frame = readFileSync(new URL("../components/estimator/EstimatorFrame.tsx",import.meta.url),"utf8");
const entry = stripTypeScriptTypes(frame.slice(frame.indexOf("function entryFragment("),frame.indexOf("export type EstimatorFrameProps")));
const base = {slug:"matte-snow-white",profile:"modern-shaker",island:"match",counter:"Quartz",hardware:"Black",tone:"Mist"};
function forwarded(hash:string, saved:unknown=[]){
  return runInNewContext(entry+'\nentryFragment("cabinet","kitchen-cabinets")',
    { window:{location:{hash}}, URLSearchParams,localStorage:{getItem:()=>JSON.stringify(saved)} });
}
test("studio, saved designs, frame and project links keep all selected features",()=>{
  for(const handle of Object.keys(fittings)) for(let bits=1;bits<16;bits++){
    const interior=storageOrder.filter((_,n)=>bits&(1<<n)).join(".");
    const looks=[{...base,handle,interior}];
    const code=encodeDoors(looks);
    assert.ok(code.includes("~"+handle+"~"+interior+"~Mist"));
    const hash=new URL(doorLink(looks,"estimate"),"https://boisecabinet.co").hash;
    assert.equal(forwarded(hash+"&run=medium"),hash+"&run=medium");
    assert.equal(forwarded("",looks),hash);
    assert.equal(new URLSearchParams(new URL(doorLink(looks,"plan")).hash.slice(1)).get("cabinet"),code);
  }
});
test("malformed options never cross the estimator boundary",()=>{
  for(const interior of ["drawer.drawer","pantry.coffee","drawer.__proto__","coffee.","drawer..pantry","unknown"]){
    const look={...base,handle:"bar",interior};
    assert.equal(encodeDoors([look]),"");
    assert.equal(forwarded("",[look]),"");
  }
});
