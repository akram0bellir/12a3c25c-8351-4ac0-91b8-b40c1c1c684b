const {chromium}=require('playwright-core');const fs=require('fs');
const out=process.argv[2];const L='https://fjord-template.framer.website';
const dump=async(pg)=>await pg.evaluate(()=>{const rules=[];for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}for(const r of rs)rules.push(r.cssText)}return rules});
const retry=async(name,fn,n=4)=>{for(let i=1;i<=n;i++){try{return await fn()}catch(e){console.log(name,'attempt',i,'failed:',e.message.slice(0,70));await new Promise(r=>setTimeout(r,3000))}}return null};
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const phase=async(name,vp,url,steps)=>{
  if(fs.existsSync(`${out}/runtime_${name}.json`)){console.log(name,'exists');return}
  const rules=await retry(name,async()=>{
   const ctx=await b.newContext({viewport:vp,locale:'en-US'});const pg=await ctx.newPage();
   try{await pg.goto(L+url,{waitUntil:'load',timeout:90000});await pg.waitForTimeout(6000);await steps(pg);return await dump(pg)}finally{await ctx.close()}});
  if(rules){fs.writeFileSync(`${out}/runtime_${name}.json`,JSON.stringify(rules));console.log(name,rules.length)}};
 await phase('about',{width:1440,height:900},'/shop',async pg=>{
  await pg.locator('.framer-1n1kxrq-container').first().hover();await pg.waitForTimeout(1200)});
 await b.close()})();
