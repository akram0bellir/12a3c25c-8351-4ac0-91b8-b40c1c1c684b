const {chromium}=require('playwright-core');const fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});
 const pg=await ctx.newPage();
 await pg.goto('https://fjord-template.framer.website/shop',{waitUntil:'networkidle',timeout:60000});await pg.waitForTimeout(3500);
 const H=await pg.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=500){await pg.evaluate(v=>window.scrollTo(0,v),y);await pg.waitForTimeout(200)}
 await pg.waitForTimeout(1500);
 const d=await pg.evaluate(()=>[...document.querySelectorAll('.framer-1mamua0 a[href^="/shop/"],.framer-1mamua0 a[href*="/shop/"]')].filter(a=>a.offsetParent).map(a=>{const t=s=>{const e=a.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():null};return {href:a.getAttribute('href'),name:t('.framer-n09lbj'),price:t('.framer-1qlqqvv-container'),old:t('.framer-13qre8a-container'),badge:t('.framer-2fc2tt-container')}}));
 console.log(JSON.stringify(d));fs.writeFileSync(process.argv[2]+'/shop_tiles.json',JSON.stringify(d,null,1));
 await b.close()})();
