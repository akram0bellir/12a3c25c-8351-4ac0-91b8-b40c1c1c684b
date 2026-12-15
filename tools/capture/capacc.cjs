const {chromium}=require('playwright-core');const fs=require('fs');
const out=process.argv[2];const L='https://fjord-template.framer.website';
const strip=h=>h.replace(/<svg[\s\S]*?<\/svg>/g,'<svg/>').replace(/\s(srcset|sizes)="[^"]*"/g,'');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});const pg=await ctx.newPage();
 await pg.goto(L+'/faq',{waitUntil:'load',timeout:90000});await pg.waitForTimeout(6000);
 // find accordion items: elements containing a question and a toggle
 const info=await pg.evaluate(()=>{const secs=[...document.querySelectorAll('section[data-framer-name="Section"]')];return secs.map(s=>[...s.children].map(c=>({name:c.getAttribute('data-framer-name'),cls:c.className.toString().slice(0,80),h:Math.round(c.getBoundingClientRect().height),txt:c.innerText.replace(/\s+/g,' ').slice(0,50)})))});
 console.log(JSON.stringify(info[0],null,0).slice(0,900));
 const sec=pg.locator('section[data-framer-name="Section"]').first();
 const item=sec.locator('> div').nth(1);
 const closed=await item.evaluate(e=>e.outerHTML);fs.writeFileSync(`${out}/acc_closed.html`,closed);
 const h0=await item.evaluate(e=>Math.round(e.getBoundingClientRect().height));
 await item.click();await pg.waitForTimeout(900);
 const open=await item.evaluate(e=>e.outerHTML);fs.writeFileSync(`${out}/acc_open.html`,open);
 const h1=await item.evaluate(e=>Math.round(e.getBoundingClientRect().height));
 console.log('item heights closed/open',h0,h1,'closed len',closed.length,'open len',open.length);
 // does opening another close the first?
 const item2=sec.locator('> div').nth(2);await item2.click();await pg.waitForTimeout(900);
 console.log('first after opening 2nd:',await item.evaluate(e=>Math.round(e.getBoundingClientRect().height)),'second:',await item2.evaluate(e=>Math.round(e.getBoundingClientRect().height)));
 await b.close()})();
