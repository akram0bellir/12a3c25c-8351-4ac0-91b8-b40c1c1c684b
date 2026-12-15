const {chromium}=require('playwright-core');const fs=require('fs');const out=process.argv[2];
const L='https://fjord-template.framer.website';
const slugs='sage venn holt noor haven elm kapp sol runa nest fynn lykke alba sona fjord skala'.split(' ');
const pages={home:'/',shop:'/shop',about:'/about',blog:'/blog',post:'/blog/5-ways-scandinavian-design-can-transform-your-space',faq:'/faq',contact:'/contact',terms:'/terms',licensing:'/licensing','cat-dark':'/category/dark','cat-modern':'/category/modern','cat-wood':'/category/wood','404':'/does-not-exist'};
for(const s of slugs)pages['p-'+s]='/shop/'+s;
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const ssr=await b.newContext({javaScriptEnabled:false,locale:'en-US'});
 const hyd=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});
 const cats={};
 for(const [k,p] of Object.entries(pages)){
  // SSR (only if missing)
  if(!fs.existsSync(`${out}/ssr/${k}.html`)||k.startsWith('p-')&&['fynn','alba','fjord'].includes(k.slice(2))){
   const pg=await ssr.newPage();try{await pg.goto(L+p,{waitUntil:'domcontentloaded',timeout:60000});fs.writeFileSync(`${out}/ssr/${k}.html`,'<!doctype html>'+await pg.evaluate(()=>document.documentElement.outerHTML))}catch(e){console.log('ssr ERR',k,e.message.slice(0,60))}await pg.close()}
  const pg=await hyd.newPage();
  try{await pg.goto(L+p,{waitUntil:'networkidle',timeout:60000});await pg.waitForTimeout(3000);
   const H=await pg.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=450){await pg.evaluate(v=>window.scrollTo(0,v),y);await pg.waitForTimeout(160)}
   await pg.evaluate(()=>window.scrollTo(0,0));await pg.waitForTimeout(1500);
   fs.writeFileSync(`${out}/hyd/${k}.html`,await pg.evaluate(()=>document.getElementById('main').outerHTML));
   if(k.startsWith('cat-')){cats[k.slice(4)]=await pg.evaluate(()=>{const seen=new Set();return [...document.querySelectorAll('a[href*="/shop/"]')].filter(a=>a.offsetParent&&a.querySelector('img')).map(a=>a.getAttribute('href').split('/').pop()).filter(x=>!seen.has(x)&&seen.add(x))})}
   console.log('ok',k)}catch(e){console.log('hyd ERR',k,e.message.slice(0,60))}
  await pg.close()}
 fs.writeFileSync(`${out}/cats.json`,JSON.stringify(cats));console.log(JSON.stringify(cats));
 await b.close()})();
