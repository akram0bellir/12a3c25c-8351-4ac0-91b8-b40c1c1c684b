const {chromium}=require('playwright-core');const fs=require('fs');
const L='https://fjord-template.framer.website';
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});
 const grab=async(url)=>{const pg=await ctx.newPage();await pg.goto(L+url,{waitUntil:'networkidle',timeout:60000});await pg.waitForTimeout(3000);
  const H=await pg.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=500){await pg.evaluate(v=>window.scrollTo(0,v),y);await pg.waitForTimeout(180)}await pg.waitForTimeout(1200);
  const d=await pg.evaluate(()=>{const seen=new Set();return [...document.querySelectorAll('.framer-1mamua0 a[href*="/shop/"]')].filter(a=>a.offsetParent).map(a=>{const img=a.querySelector('.framer-lmo5v4 img');const name=a.querySelector('.framer-n09lbj');return {slug:a.getAttribute('href').split('/').pop(),name:name&&name.innerText.trim(),img:img&&(img.currentSrc||img.src)}}).filter(x=>!seen.has(x.slug)&&seen.add(x.slug))});
  const head=await pg.evaluate(()=>({h1:document.querySelector('h1')?.innerText,p:document.querySelector('.framer-rgorua')?.innerText}));
  await pg.close();return {d,head}};
 const out={};
 for(const [k,u] of [['all','/shop'],['dark','/category/dark'],['modern','/category/modern'],['wood','/category/wood']]){out[k]=await grab(u);console.log(k,out[k].d.map(x=>x.slug).join(','),'|',JSON.stringify(out[k].head))}
 fs.writeFileSync(process.argv[2]+'/catalog.json',JSON.stringify(out,null,1));
 await b.close()})();
