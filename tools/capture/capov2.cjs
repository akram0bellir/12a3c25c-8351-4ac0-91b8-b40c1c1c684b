const {chromium}=require('playwright-core');const fs=require('fs');
const out=process.argv[2];const L='https://fjord-template.framer.website';
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 {const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});const pg=await ctx.newPage();
  await pg.goto(L+'/shop',{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
  const grab=async(n)=>{const h=await pg.evaluate(()=>{const e=document.querySelector('.__framer-search-modal-container');return e?e.outerHTML:''});fs.writeFileSync(`${out}/search_${n}.html`,h);console.log('search',n,h.length)};
  await pg.locator('button[aria-label="Search Icon"]').first().click();await pg.waitForTimeout(1200);await grab('open');
  await pg.keyboard.type('chair');await pg.waitForTimeout(1500);await grab('typed');
  await pg.keyboard.press('Control+A');await pg.keyboard.type('zzzzqq');await pg.waitForTimeout(1500);await grab('none');await pg.screenshot({path:`${out}/search_none.png`});
  // find the search index json
  const idx=await pg.evaluate(async()=>{const m=document.querySelector('meta[name="framer-search-index"]');const u=m&&m.content;try{const r=await fetch(u);const t=await r.text();return {u,len:t.length,head:t.slice(0,600)}}catch(e){return {u,err:String(e)}}});
  console.log(JSON.stringify(idx).slice(0,800));
  if(idx.u){const t=await pg.evaluate(async(u)=>await (await fetch(u)).text(),idx.u);fs.writeFileSync(`${out}/searchIndex.json`,t)}
  await ctx.close()}
 // cart with 2 oak + qty + remove behaviour
 {const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});const pg=await ctx.newPage();
  await pg.goto(L+'/shop/sage',{waitUntil:'networkidle'});await pg.waitForTimeout(3000);
  await pg.getByRole('radio',{name:'Material Oak'}).first().click();await pg.waitForTimeout(600);
  // qty +
  const plus=pg.locator('[aria-label="Button active"]').last();await plus.click();await pg.waitForTimeout(400);
  fs.writeFileSync(`${out}/sage_buy_oak_qty2.html`,await pg.evaluate(()=>document.querySelector('.framer-1k0cqvl').outerHTML));
  await pg.getByText(/add to cart/i).first().click();await pg.waitForTimeout(2500);
  await pg.screenshot({path:`${out}/cart_qty2.png`});
  fs.writeFileSync(`${out}/cart_qty2.html`,await pg.evaluate(()=>document.getElementById('template-overlay').outerHTML));
  const txt=await pg.evaluate(()=>document.getElementById('template-overlay').innerText.replace(/\s+/g,' '));console.log('cart text:',txt);
  await ctx.close()}
 await b.close()})();

