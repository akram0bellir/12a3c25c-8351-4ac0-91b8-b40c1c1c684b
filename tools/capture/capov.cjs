const {chromium}=require('playwright-core');const fs=require('fs');
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const L='https://fjord-template.framer.website';
const grab=async(pg,name)=>{
  const html=await pg.evaluate(()=>{const o=document.getElementById('overlay');const t=document.getElementById('template-overlay');return JSON.stringify({overlay:o?o.outerHTML:null,template:t?t.outerHTML:null,bodyExtra:[...document.body.children].filter(e=>!['main','__framer-badge-container'].includes(e.id)&&e.tagName==='DIV').map(e=>e.id+':'+e.className+':'+e.outerHTML.length)})});
  fs.writeFileSync(`${out}/${name}.json`,html);
  await pg.screenshot({path:`${out}/${name}.png`});
  const j=JSON.parse(html);console.log(name,'overlay',(j.overlay||'').length,'template',(j.template||'').length,j.bodyExtra.slice(0,4).join(' | '));
};
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 // ---- desktop: dropdowns
 {const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});const pg=await ctx.newPage();
  await pg.goto(L+'/shop',{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
  const cont=pg.locator('.framer-17tgub5-container').first();
  await cont.hover();await pg.waitForTimeout(900);await grab(pg,'dd_collections');
  fs.writeFileSync(`${out}/dd_collections_nav.html`,await pg.evaluate(()=>document.querySelector('.framer-7amg4')?.outerHTML||''));
  await pg.mouse.move(700,500);await pg.waitForTimeout(500);
  await pg.locator('.framer-1n1kxrq-container').first().hover();await pg.waitForTimeout(900);await grab(pg,'dd_about');
  await pg.mouse.move(700,500);await pg.waitForTimeout(500);
  // search
  await pg.locator('button[aria-label="Search Icon"]').first().click();await pg.waitForTimeout(1200);await grab(pg,'search_open');
  await pg.keyboard.type('sage');await pg.waitForTimeout(1500);await grab(pg,'search_typed');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(600);
  // cart empty
  await pg.locator('.framer-b37kt').first().click();await pg.waitForTimeout(1200);await grab(pg,'cart_empty');
  await ctx.close()}
 // ---- desktop: add to cart on product page
 {const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});const pg=await ctx.newPage();
  await pg.goto(L+'/shop/sage',{waitUntil:'networkidle'});await pg.waitForTimeout(3000);
  await pg.getByRole('radio',{name:'Material Oak'}).first().click();await pg.waitForTimeout(800);await grab(pg,'sage_oak_selected');
  fs.writeFileSync(`${out}/sage_card_oak.html`,await pg.evaluate(()=>document.querySelector('.framer-1k0cqvl').outerHTML));
  const add=pg.locator('[aria-label="Add to cart"],[name="Add to Cart"],:text("Add to cart")').first();
  console.log('add button count',await pg.locator(':text("Add to cart")').count());
  await add.click({timeout:8000}).catch(e=>console.log('add click failed',e.message.slice(0,80)));
  await pg.waitForTimeout(2500);await grab(pg,'cart_with_item');
  await ctx.close()}
 // ---- phone: menu
 {const ctx=await b.newContext({viewport:{width:390,height:844},locale:'en-US'});const pg=await ctx.newPage();
  await pg.goto(L+'/',{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
  await pg.locator('.framer-19xh5cd').filter({visible:true}).first().click();await pg.waitForTimeout(1200);await grab(pg,'menu_open');
  await ctx.close()}
 await b.close()})();
