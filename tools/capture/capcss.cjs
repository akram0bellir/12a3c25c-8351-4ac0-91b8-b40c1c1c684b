const {chromium}=require('playwright-core');const fs=require('fs');
const out=process.argv[2];const L='https://fjord-template.framer.website';
const dump=async(pg)=>await pg.evaluate(()=>{const rules=[];for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}for(const r of rs)rules.push(r.cssText)}return rules});
const retry=async(name,fn,n=4)=>{for(let i=1;i<=n;i++){try{return await fn()}catch(e){console.log(name,'attempt',i,'failed:',e.message.slice(0,70));await new Promise(r=>setTimeout(r,3000))}}return null};
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const phase=async(name,vp,url,steps)=>{
  const rules=await retry(name,async()=>{
   const ctx=await b.newContext({viewport:vp,locale:'en-US'});const pg=await ctx.newPage();
   try{await pg.goto(L+url,{waitUntil:'load',timeout:90000});await pg.waitForTimeout(6000);await steps(pg);return await dump(pg)}finally{await ctx.close()}});
  if(rules){fs.writeFileSync(`${out}/runtime_${name}.json`,JSON.stringify(rules));console.log(name,rules.length)}};
 if(!fs.existsSync(`${out}/runtime_menu.json`))
  await phase('menu',{width:390,height:844},'/',async pg=>{await pg.locator('.framer-19xh5cd').filter({visible:true}).first().click();await pg.waitForTimeout(1500)});
 await phase('cart',{width:1440,height:900},'/shop/sage',async pg=>{
  await pg.locator('.framer-17tgub5-container').first().hover();await pg.waitForTimeout(800);
  await pg.getByRole('radio',{name:'Material Oak'}).first().click();await pg.waitForTimeout(600);
  await pg.getByText(/add to cart/i).first().click();await pg.waitForTimeout(4000)});
 await b.close()})();
