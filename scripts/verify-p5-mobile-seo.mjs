import {chromium} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.P5_TEST_ORIGIN||'http://127.0.0.1:5000';if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw Error('Local isolated audit only');const out='p5-mobile-seo-verification';await mkdir(out,{recursive:true});
const browser=await chromium.launch();const results={pages:[],mobile:[],errors:[],scope:'Built production app in Chromium emulation; not physical devices or a claim of live deployment.'};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===new URL(base).origin&&!u.pathname.startsWith('/api/')&&r.request().method()==='GET'?r.continue():r.abort('blockedbyclient');});const page=await ctx.newPage();page.setDefaultTimeout(15000);
const visible=locator=>locator.evaluateAll(els=>els.some(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0';}));
try{
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:width<768?844:1000});await page.goto(base,{waitUntil:'domcontentloaded'});await delay(1200);
  const bar=page.locator('[data-mobile-nav-bar]');
  const top=await page.evaluate(()=>({scrollY,overflow:document.documentElement.scrollWidth>innerWidth+1}));
  assert.ok(top.scrollY<=1,`Homepage jumped to ${top.scrollY}`);assert.equal(top.overflow,false,`Horizontal overflow at ${width}px`);
  assert.equal(await visible(bar),width<1180,`Approved C7 first-screen CTA visibility at ${width}px`);
  await page.screenshot({path:`${out}/hero-${width}.png`});
  if(width<1180){
   let shown=false;
   for(let y=400;y<10000;y+=350){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await delay(100);if(await visible(bar)){shown=true;break;}}
   assert.ok(shown,`Mobile CTA never appears after the hero at ${width}px`);
   const controls=await bar.locator('a,button').evaluateAll(els=>els.map(e=>({text:e.textContent?.trim(),href:e.getAttribute('href'),height:e.getBoundingClientRect().height})));
   assert.ok(controls.some(c=>c.href?.startsWith('tel:')&&c.text?.includes('Call')),'Missing labeled Call control');
   assert.ok(controls.every(c=>c.height>=44),'Mobile action too small');
   await page.screenshot({path:`${out}/actions-${width}.png`});
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await delay(150);assert.equal(await visible(bar),true,'Approved mobile CTA remains available after returning to hero');
   // Owner decision, 13 November 2026: the bar's one primary is "Instant estimate" and its one
   // destination is /instant-estimate, the page that frames the family's central estimator
   // (it used to be "Request a quote" to /estimate, which stays as the path to a person).
   const primary=bar.getByRole('link',{name:'Instant estimate',exact:true});assert.equal(await primary.count(),1,'One primary estimate destination');
   assert.equal(await primary.getAttribute('href'),'/instant-estimate','Primary CTA goes to /instant-estimate');
   assert.ok(await primary.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));}),'Primary CTA is unobstructed');
   await primary.click();await page.waitForURL(u=>new URL(u).pathname==='/instant-estimate');await page.locator('[data-estimator-frame="cabinet"]').waitFor({state:'attached'});assert.equal(await visible(page.locator('[data-mobile-nav-bar]')),false,'Marketing CTA must yield to the framed estimator');
   // The quote request form is still one tap away from the estimator page.
   assert.ok(await page.locator('main a[href="/estimate"]').count()>=1,'The estimator page links to the quote request form');
   results.mobile.push({width,visibleOverHero:true,visibleAfterHero:true,callLabeled:true});
  }
 }

 await page.route('**/api/assistant/chat',r=>r.request().method()==='GET'?r.fulfill({json:{available:true}}):r.abort());
 // The call bar and help launcher must never intercept slideshow controls.
 for (const [width,height] of [[320,568],[360,640],[1280,720],[1440,900]]) {
  await page.setViewportSize({width,height});
  await page.goto(base,{waitUntil:'domcontentloaded'});
  const buttons=page.locator('.p5-rotation button');
  await buttons.first().waitFor();
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  await delay(600);
  if(width>=1180) await page.getByTestId('button-assistant-open').waitFor();
  assert.equal(await buttons.count(),3);
  for(const control of await buttons.all()) {
   assert.ok(await control.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.width>=44 && r.height>=44 && [[.25,.25],[.5,.5],[.75,.75]].every(([x,y])=>
     el.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)));
   }), 'Slideshow button blocked at '+width+'x'+height);
  }
  const active=page.locator('.p5-slides [data-active="true"]');
  const start=await active.getAttribute('src');
  await buttons.last().click();
  await page.waitForFunction(src=>document.querySelector('.p5-slides [data-active="true"]')?.getAttribute('src')!==src,start);
  await buttons.first().click();
  await page.waitForFunction(src=>document.querySelector('.p5-slides [data-active="true"]')?.getAttribute('src')===src,start);
  await buttons.nth(1).click();
  await page.getByRole('button',{name:'Pause slideshow',exact:true}).first().waitFor();
  await buttons.nth(1).click();
  await page.getByRole('button',{name:'Play slideshow',exact:true}).first().waitFor();
 }
 // Saved doors stay usable on short screens, including after a reload.
 await page.setViewportSize({width:320,height:568});
 await page.goto(base+'/catalog/door-visualizer?finish=matte-beige-arizona&style=slab#door-board',{waitUntil:'domcontentloaded'});
 const board=page.locator('#door-board[open]');
 await board.waitFor();
 const summary=page.locator('#door-board summary');
 await summary.click();
 await board.waitFor({state:'detached'});
 await summary.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await summary.click();
 await page.waitForFunction(()=>document.querySelector('#door-board')?.getBoundingClientRect().top<140);
 const save=board.getByRole('button',{name:'Save this look'});
 await save.click();
 await save.click();
 await board.getByText('Already saved.').waitFor();
 await board.getByRole('button',{name:/Compare saved/}).click();
 await board.getByRole('button',{name:'Add a design'}).click();
 for(const [pull,material] of [['Black','Butcher block'],['Nickel','Granite']]){
  await board.getByRole('combobox',{name:'Pulls',exact:true}).selectOption(pull);
  const surface=board.getByRole('combobox',{name:'Counter',exact:true});
  const color=board.getByRole('combobox',{name:'Counter color',exact:true});
  await surface.selectOption(material);
  assert.equal(await color.inputValue(),'');
  const shade=material==='Granite'?'Silver':'Honey';
  await color.selectOption(shade);
  assert.equal(await color.inputValue(),shade);
  await color.selectOption({label:'Undecided'});
  assert.equal(await color.inputValue(),'');
  assert.equal(await surface.inputValue(),material);
  await save.click();
 }
 await board.getByRole('link',{name:'Request samples'}).waitFor();
 for(const [width,height] of [[320,568],[360,640],[1440,900]]){
  await page.setViewportSize({width,height});
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  await board.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  await delay(550);
  assert.ok(await board.evaluate(el=>[...el.querySelectorAll('summary,a,button')].every(control=>{
   const r=control.getBoundingClientRect();
   return r.width>=44 && r.height>=44 && control.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  })),'Saved board actions must be reachable at '+width);
 }
 for(const name of ['Plan the room at P5','Estimate kitchen cabinets']){
  const link=decodeURIComponent(await board.getByRole('link',{name}).getAttribute('href'));
  for(const choice of ['Brass','Quartz','Black','Butcher block','Nickel','Granite'])assert.ok(link.includes(choice));
 }
 await page.reload({waitUntil:'domcontentloaded'});
 await board.getByRole('button',{name:'Remove design 3'}).waitFor();
 await board.getByRole('button',{name:'Remove design 2'}).click();
 await board.getByRole('button',{name:/Compare saved/}).click();
 assert.equal(await board.locator('.door-picks button').count(),2);
 assert.doesNotMatch(await board.innerText(),/Butcher block/);
 const draft=JSON.stringify({project:'a'.repeat(999)});
 await page.evaluate(raw=>sessionStorage.setItem('brc_estimate_quote_v1',raw),draft);
 await board.getByRole('link',{name:'Request samples'}).click();
 assert.equal(await board.getByRole('link',{name:'Open quote form'}).getAttribute('href'),'/estimate#estimate-request');
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('brc_estimate_quote_v1')),draft);
 // Long finish names and a nearly full draft must leave the instructions visible.
 await page.setViewportSize({width:320,height:568});
 await page.evaluate(()=>localStorage.setItem('cabinet-comparisons-v1',JSON.stringify(
  ['palisandro-azuro','canyon-charcoal','eucalipto-brown'].map((key,i)=>({
   slug:'woodgrain-'+key,profile:'modern-shaker',hardware:['Brass','Black','Nickel'][i],counter:'Butcher block'
  }))
 )));
 await page.reload({waitUntil:'domcontentloaded'});
 await board.getByRole('button',{name:'Remove design 3'}).waitFor();
 await page.evaluate(()=>document.fonts.ready.then(()=>true));
 await summary.click();
 await board.waitFor({state:'detached'});
 await summary.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await summary.click();
 await delay(480);
 await board.getByRole('link',{name:'Request samples'}).click();
 const guidance=board.locator('#door-sample-guidance');
 assert.match(await guidance.innerText(),/Add samples manually/);
 assert.ok(await guidance.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.top>=0 && r.bottom<=innerHeight && el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 }),'Manual sample instructions must be visible next to the form link');
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('brc_estimate_quote_v1')),draft);
 const requested=new Set();async function sitemap(url){if(requested.has(url))return [];requested.add(url);const r=await page.request.get(url);if(!r.ok())return [];const body=await r.text();const urls=[...body.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1].replaceAll('&amp;','&'));if(body.includes('<sitemapindex'))return (await Promise.all(urls.map(u=>sitemap(base+new URL(u).pathname)))).flat();return urls;}
 const paths=[...new Set(['/',...(await sitemap(base+'/sitemap.xml')).map(u=>new URL(u).pathname)].map(p=>p.replace(/\/$/,'')||'/'))];
 for(const route of paths){
  const response=await page.request.get(base+route);if(response.status()!==200){results.errors.push({route,status:response.status()});continue;}
  const html=await response.text();
  const meta=await page.evaluate(html=>{const doc=new DOMParser().parseFromString(html,'text/html');return {title:doc.querySelector('title')?.textContent||'',description:doc.querySelector('meta[name=description]')?.getAttribute('content')||'',canonical:doc.querySelector('link[rel=canonical]')?.getAttribute('href'),images:[...doc.querySelectorAll('meta[property="og:image"]')].map(e=>e.getAttribute('content')),twitter:doc.querySelector('meta[name="twitter:image"]')?.getAttribute('content'),robots:doc.querySelector('meta[name=robots]')?.getAttribute('content')||'',icon:doc.querySelector('link[rel=icon]')?.getAttribute('href')};},html);
  results.pages.push({route,...meta});
  assert.ok(meta.title,`Title missing on ${route}`);assert.ok(meta.description,`Description missing on ${route}`);
  assert.ok(meta.images.some(u=>u?.endsWith('/brand/page-preview.png')),`Approved brand preview missing on ${route}`);
  assert.ok(meta.twitter?.endsWith('/brand/page-preview.png'),`Twitter preview missing on ${route}`);
 }
 for(const field of ['title','description']){const used=new Map();for(const p of results.pages.filter(p=>!p.robots.includes('noindex'))){assert.ok(!used.has(p[field]),`Duplicate ${field}: ${p.route} and ${used.get(p[field])}`);used.set(p[field],p.route);}}
 for(const asset of ['/brand/page-preview.png','/brand/search-icon-96.png','/brand/search-icon-180.png'])assert.equal((await page.request.get(base+asset)).status(),200,`Missing image: ${asset}`);
 assert.deepEqual(results.errors,[],'Every audited public route returns HTTP 200');
 await checkPlanningLinks();
 results.completed=true;
 console.log(JSON.stringify({pages:results.pages.length,mobile:results.mobile,errors:results.errors}));
}finally{await writeFile(`${out}/verification.json`,JSON.stringify(results,null,2));await browser.close();}

// Verify real editorial anchors in an offline local build. Never follow an external link.
async function checkPlanningLinks() {
  const origin = new URL(base).origin;
  if (!['127.0.0.1', 'localhost'].includes(new URL(base).hostname)) throw Error('Local build required');
  const checks = [
    ["/cabinets", {"href": "/locations/boise", "label": "custom cabinets in Boise"}],
    ["/locations/boise", {"href": "/cabinets/pantry", "label": "pantry cabinet layouts"}],
    ...Object.entries((await import('../lib/project-reading.ts')).projectReading)
  ];
  const sizes = [[320,568],[360,640],[390,844],[430,932],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]];
  const local = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
  await local.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    return url.origin === origin && !url.pathname.startsWith('/api/') && req.method() === 'GET'
      ? route.continue() : route.abort();
  });
  const tab = await local.newPage();
  const rows = [];
  try {
    for (const [index, [path, { href, label }]] of checks.entries()) {
      const source = new URL(path, origin);
      assert.equal(source.origin, origin);
      await tab.setViewportSize({width:390,height:844});
      const res = await tab.goto(source.href, {waitUntil:'load'});
      assert.equal(res?.status(), 200, path);
      const link = tab.locator('a[href=' + JSON.stringify(href) + ']').filter({hasText:label}).first();
      await link.waitFor({state:'attached',timeout:7500});
      assert.equal((await link.textContent()).trim(), label, path);
      await link.evaluate(el => { for(let p=el.parentElement;p;p=p.parentElement) if(p.tagName==='DETAILS') p.open=true; });
      // Allow the initial scroll restoration timers to finish before taking focused crops.
      await tab.evaluate(() => document.fonts.ready.then(() => true));
      await tab.waitForTimeout(750);
      for (const [width,height] of sizes) {
        const file = 'reading-' + index + '-' + width;
        await tab.setViewportSize({width,height});
        await tab.evaluate(() => document.fonts.ready.then(() => true));
        if ((width===390 || width===1440) && checks.findIndex(([p]) => p.split('/')[1]===path.split('/')[1]) === index) {
          await tab.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
          await tab.screenshot({path:out+'/'+file+'-top.jpg',quality:58,animations:'disabled'});
          await tab.screenshot({path:out+'/'+file+'-page.jpg',quality:55,fullPage:true,animations:'disabled'});
        }
        await link.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
        await link.focus();
        await link.click({trial:true, timeout:5000});
        const state = await link.evaluate(el => {
          const s=getComputedStyle(el), fragments=[...el.getClientRects()];
          return {family:s.fontFamily,size:s.fontSize,decoration:s.textDecorationLine,
            focus:document.activeElement===el,fragments:fragments.length,
            fits:fragments.every(r=>r.left>=-1&&r.right<=innerWidth+1),
            overflow:document.documentElement.scrollWidth>innerWidth+1};
        });
        const block = link.locator('xpath=ancestor::*[self::p or self::li or self::div][1]');
        await block.screenshot({path:out+'/'+file+'.jpg',quality:84,animations:'disabled'});
        rows.push({path,href,label,width,height,file,...state});
        assert.ok(state.focus && state.fragments && state.fits, path+' at '+width);
      }
    }
  } finally {
    await writeFile(out+'/planning-links.json', JSON.stringify(rows,null,2));
    await local.close();
  }
}
