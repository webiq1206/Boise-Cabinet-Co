// A small, non-personal design reference. The pricing service validates against
// the catalog again. Do not add a price, contact, notes or quote data here.
export const pulls = ["Brass", "Nickel", "Black"];
export const surfaces = ["Quartz", "Granite", "Butcher block", "Laminate"];
export type PickedDoor = {slug:string; profile:string; hardware?:string; counter?:string};
export function encodeDoors(items: PickedDoor[]) {
  return Array.from(new Set(items.slice(0,3).flatMap(({slug,profile,hardware="",counter=""}) => {
    if(!/^[a-z0-9-]{1,112}$/.test(slug) || !/^[a-z0-9-]{1,25}$/.test(profile))return [];
    if((hardware && !pulls.includes(hardware)) || (counter && !surfaces.includes(counter)))return [];
    return [[slug,profile,hardware,counter].join("~")];
  }))).join("|");
}
export function doorLink(items: PickedDoor[], action: "estimate" | "plan") {
  const payload = encodeURIComponent(encodeDoors(items));
  return action === "plan" ? "https://p5homeco.com/my-project#team=3&cabinet="+payload
    : "/instant-estimate?project=kitchen-cabinets#cabinet="+payload;
}
