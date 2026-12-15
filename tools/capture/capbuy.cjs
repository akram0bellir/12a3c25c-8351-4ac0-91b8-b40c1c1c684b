const {chromium}=require('playwright-core');const fs=require('fs');
const out=process.argv[2];const L='https://fjord-template.framer.website';
const slugs=(process.argv[3]||'sage venn holt noor haven elm kapp sol runa nest fynn lykke alba sona fjord skala').split(' ');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});
 const stock={};
 for(const s of slugs){
  const pg=await ctx.newPage();
  try{
   await pg.goto(L+'/shop/'+s,{waitUntil:'networkidle',timeout:60000});await pg.waitForTimeout(2500);
   const get=async()=>await pg.evaluate(()=>({var:document.querySelector('.framer-qccy0r')?.innerHTML||'',cta:document.querySelector('.framer-1ov4m8e')?.innerHTML||'',txt:document.querySelector('.framer-qccy0r')?.innerText.replace(/\s+/g,' ')||'',ctatxt:document.querySelector('.framer-1ov4m8e')?.innerText.replace(/\s+/g,' ')||''}));
   const s0=await get();
   await pg.getByRole('radio',{name:'Material Oak'}).first().click();await pg.waitForTimeout(700);const so=await get();
   await pg.getByRole('radio',{name:'Material Teak'}).first().click();await pg.waitForTimeout(700);const st=await get();
   stock[s]={none:s0.txt,oak:so.txt,teak:st.txt,ctaNone:s0.ctatxt,ctaOak:so.ctatxt,ctaTeak:st.ctatxt};
   if(s==='sage'){for(const [n,v] of [['none',s0],['oak',so],['teak',st]]){fs.writeFileSync(`${out}/buy_var_${n}.html`,v.var);fs.writeFileSync(`${out}/buy_cta_${n}.html`,v.cta)}}
   console.log(s,JSON.stringify(stock[s]));
  }catch(e){console.log(s,'ERR',e.message.slice(0,80))}
  await pg.close()}
 fs.writeFileSync(`${out}/stock.json`,JSON.stringify(stock,null,1));
 await b.close()})();

