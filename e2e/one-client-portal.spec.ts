import { expect, test } from "@playwright/test";
test("Cabinet goes directly to P5 without forwarding old project details",async({request})=>{
 for(const path of ["/portal","/portal/projects/fixture/design?old=sample","/login?returnTo=/portal"]){
 const r=await request.get(path,{maxRedirects:0});
 expect(r.status()).toBe(303);
 expect(r.headers().location).toBe("https://p5homeco.com/portal");
 expect(r.headers()["cache-control"]).toContain("no-store");
 }
 expect((await request.get("/login?returnTo=/admin",{maxRedirects:0})).status()).toBe(200);
 expect((await request.get("/api/portal/dashboard")).status()).toBe(410);
 expect((await request.post("/api/p5-project",{data:{p5:"P5-2026-0001",project:"fixture"}})).status()).toBe(404);
});
