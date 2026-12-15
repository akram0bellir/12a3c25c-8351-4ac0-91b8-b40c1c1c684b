const {chromium}=require('playwright-core');const fs=require('fs');
const L='https://fjord-template.framer.website';
const slugs='sage venn holt noor haven elm kapp sol skala nest runa lykke sona'.split(' ');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});
 const data={};
 for(const s of slugs){
  const pg=await ctx.newPage();
  await pg.goto(L+'/shop/'+s,{waitUntil:'networkidle',timeout:60000});await pg.waitForTimeout(2500);
  const d=await pg.evaluate(()=>{const g=sel=>{const e=document.querySelector(sel);return e?e.innerText.replace(/\s+/g,' ').trim():null};
   return {price:g('.framer-o52w2z'),variants:g('.framer-qccy0r'),cta:g('.framer-1ov4m8e'),title:g('.framer-798ddl'),desc:g('.framer-1lvhykk'),related:g('.framer-nee6sd')}});
  data[s]=d;console.log(s,JSON.stringify(d).slice(0,200));
  if(s==='sage'){
   fs.writeFileSync(process.argv[2]+'/sage_card.html',await pg.evaluate(()=>document.querySelector('.framer-1k0cqvl').outerHTML));
   fs.writeFileSync(process.argv[2]+'/sage_gallery.html',await pg.evaluate(()=>document.querySelector('.framer-sr6xdu').outerHTML));
  }
  await pg.close()}
 fs.writeFileSync(process.argv[2]+'/product_data.json',JSON.stringify(data,null,1));
 await b.close()})();
