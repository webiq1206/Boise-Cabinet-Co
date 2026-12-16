// A small, non-personal design reference. The pricing service validates against
// the catalog again. Do not add a price, contact, notes or quote data here.
export const pulls = ["Brass", "Nickel", "Black"];
export const surfaces = ["Quartz", "Granite", "Butcher block", "Laminate"];
// Illustrative colors, never product SKUs or cost inputs.
export const counterColors:Record<string,Record<string,string>>={
  "Quartz": {
    "Pearl": "#efede8",
    "Linen": "#e2d1bc",
    "Mist": "#bdc6ca",
    "Clay": "#bf9483",
    "Graphite": "#615e5b",
    "Midnight": "#25272c"
  },
  "Granite": {
    "Silver": "#737679",
    "Salt": "#e6e2db",
    "Sand": "#c8aa86",
    "Copper": "#945c45",
    "Forest": "#3f554b",
    "Onyx": "#262529"
  },
  "Butcher block": {
    "Honey": "#bc8755",
    "Maple": "#e7c492",
    "Oak": "#bd936a",
    "Cherry": "#984f36",
    "Walnut": "#714630",
    "Espresso": "#402c28"
  },
  "Laminate": {
    "Taupe": "#bfb8ab",
    "White": "#fafaf4",
    "Ivory": "#e8dabc",
    "Flint": "#84868a",
    "Slate": "#405165",
    "Black": "#29292b"
  }
};
export function validColor(material:string, tone:unknown):tone is string {
  return typeof tone==="string" && surfaces.includes(material) && Object.hasOwn(counterColors[material],tone);
}
// Open fields, in order: door, finish, island, handle, metal, counter, storage.
export const openFields="dfihmcs";
// Codes stay in the original fields. One feature still uses its original ID.
// The fixed order keeps equivalent designs identical for comparisons.
export const storageNames = {
  standard: "Standard shelving", coffee: "Coffee station",
  drawer: "Drawer organizer", pantry: "Pull-out pantry",
};
export const storageOrder = Object.keys(storageNames) as (keyof typeof storageNames)[];
export function storageKeys(value: string) {
  const keys = typeof value === "string" ? value.split(".") : [];
  const valid = storageOrder.filter(key => keys.includes(key));
  return valid.join(".") === value ? valid : [];
}
export const storageLabel = (value: string) => storageKeys(value).map(key => storageNames[key]).join(", ");

// [doors, drawers, description]. Legacy cup designs have matching door knobs.
export const fittings: Record<string, readonly [string, string, string]> = {
  bar: ["bar","bar","bar pulls"],
  knob: ["knob","knob","knobs"],
  cup: ["knob","cup","cup pulls on drawers and knobs on doors"],
  "knob.bar": ["knob","bar","knobs on doors and bar pulls on drawers"],
  "bar.knob": ["bar","knob","bar pulls on doors and knobs on drawers"],
  "bar.cup": ["bar","cup","bar pulls on doors and cup pulls on drawers"],
  "bar.none": ["bar","","bar pulls on doors"],
  "knob.none": ["knob","","knobs on doors"],
  "none.knob": ["","knob","knobs on drawers"],
  "none.bar": ["","bar","bar pulls on drawers"],
  "none.cup": ["","cup","cup pulls on drawers"],
};
export type PickedDoor = {slug:string; profile:string; hardware?:string; counter?:string;island?:string;handle?:string;interior?:string;tone?:string;open?:string};
export function encodeDoors(items: PickedDoor[]) {
  return Array.from(new Set(items.slice(0,3).flatMap(({slug,profile,hardware="",counter="",island,handle,interior,tone,open}) => {
    if(!/^[a-z0-9-]{1,112}$/.test(slug) || !/^[a-z0-9-]{1,25}$/.test(profile))return [];
    if((hardware && !pulls.includes(hardware)) || (counter && !surfaces.includes(counter)))return [];
    const parts=[slug,profile,hardware,counter];
    if(island || handle || interior) {
      if(!island || !/^[a-z0-9-]{1,112}$/.test(island) || typeof handle !== "string" || !Object.hasOwn(fittings,handle) ||
         !interior || !storageKeys(interior).length || !hardware || !counter) return [];
      parts.push(island,handle,interior);
      if (open && (typeof open!=="string" || !/^d?f?i?h?m?c?s?$/.test(open))) return [];
      if (tone && (!validColor(counter,tone) || open?.includes("c"))) return [];
      if (tone || open) parts.push(tone||"");
      if (open) parts.push(open);
    }
    return [parts.join("~")];
  }))).join("|");
}
export function doorLink(items: PickedDoor[], action: "estimate" | "plan") {
  const payload = encodeURIComponent(encodeDoors(items));
  return action === "plan" ? "https://p5homeco.com/my-project#team=3&cabinet="+payload
    : "/instant-estimate?project=kitchen-cabinets#cabinet="+payload;
}
