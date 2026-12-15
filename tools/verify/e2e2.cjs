const {chromium}=require('playwright-core');
const B='http://127.0.0.1:'+(process.env.MINE_PORT||4173);
const res=[];const ok=(n,c,x='')=>res.push((c?'PASS ':'FAIL ')+n+(x?'  '+x:''));
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const errs=[];
 const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US'});const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push('pageerror '+e.message.slice(0,100)));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text().slice(0,100))});
 const go=async(p)=>{await pg.goto(B+p,{waitUntil:'networkidle'});await pg.waitForTimeout(500)};
 // ---- routes render with the real content
 const checks=[['/','Our Favorites'],['/shop','Shop'],['/about','Our Mission'],['/blog','Blog'],['/blog/5-ways-scandinavian-design-can-transform-your-space','Scandinavian'],['/faq','Shipping & Delivery'],['/contact',"Let's Talk"],['/terms','Terms'],['/licensing','Licensing'],['/category/dark','Rrefined finishes'],['/category/modern','graceful lines'],['/category/wood','natural beauty of wood'],['/shop/sage','Sage'],['/shop/fynn','Fynn'],['/does-not-exist','404']];
 for(const [p,t] of checks){await go(p);ok('route '+p,await pg.locator(`text=${t}`).first().isVisible().catch(()=>false))}
 // titles
 await go('/shop/sage');ok('product page title',(await pg.title())==='Sage - Fjord - E-Commerce Framer Template',await pg.title());
 // ---- client-side navigation (no reload)
 await go('/');await pg.evaluate(()=>{window.__m=1});
 await pg.locator('a[href="/shop"]').filter({visible:true}).first().click();await pg.waitForTimeout(500);
 ok('nav Shop is client-side',pg.url().endsWith('/shop')&&await pg.evaluate(()=>window.__m===1));
 const tiles=await pg.evaluate(()=>[...document.querySelectorAll('.framer-1mamua0 a[href^="/shop/"]')].filter(a=>a.offsetParent).length);ok('shop shows 16 products',tiles===16,String(tiles));
 await pg.locator('.framer-eb7gj6 a[href="/category/dark"]').filter({visible:true}).first().click();await pg.waitForTimeout(600);
 ok('category tab navigates',pg.url().endsWith('/category/dark'));
 const want={dark:['venn','sol','alba','skala'],modern:['haven','elm','nest','fynn','lykke','sona'],wood:['sage','holt','noor','kapp','runa','fjord']};
 for(const [cat,slugs] of Object.entries(want)){await go('/category/'+cat);const found=await pg.evaluate((slugs)=>slugs.filter(s=>[...document.querySelectorAll('a[href="/shop/'+s+'"]')].some(a=>a.getBoundingClientRect().width>100)),slugs);ok(cat+' category lists its '+slugs.length+' chairs',found.length===slugs.length,found.join(','))}
 await go('/category/dark');await pg.locator('a[href="/shop/venn"]').filter({visible:true}).first().click({force:true});await pg.waitForTimeout(500);ok('category tile opens the product',pg.url().endsWith('/shop/venn'),pg.url());
 // ---- search
 await pg.locator('button[aria-label="Search Icon"]').filter({visible:true}).first().click();await pg.waitForTimeout(500);
 await pg.keyboard.type('noor');await pg.waitForTimeout(500);
 ok('search finds Noor first',(await pg.locator('.__framer-search-modal-container h3').first().innerText())==='Noor');
 await pg.keyboard.press('Escape');await pg.waitForTimeout(300);ok('Esc closes search',await pg.locator('.__framer-search-modal-container').count()===0);
 // ---- product: material required, stock, qty limits, cart
 await go('/shop/venn');
 ok('add to cart disabled until material',await pg.locator('[aria-label="Select variant"]').count()>0);
 await pg.getByRole('radio',{name:'Material Teak'}).first().click();await pg.waitForTimeout(400);
 ok('stock text for Teak',await pg.locator('text=12 in stock').count()>0);
 for(let i=0;i<4;i++){await pg.locator('[name^="plus"]').first().click().catch(()=>{});await pg.waitForTimeout(150)}
 await pg.locator('[aria-label="Add to cart"]').first().click();await pg.waitForTimeout(700);
 const cartTxt=await pg.locator('.fj-slide').first().innerText();
 ok('cart has Venn / Teak / qty 5',/Venn/.test(cartTxt)&&/Teak/.test(cartTxt)&&/\n5\n|\b5\b/.test(cartTxt),cartTxt.replace(/\s+/g,' '));
 ok('subtotal = 5 x 420',/2\.?100,00/.test(cartTxt)||/2100,00/.test(cartTxt),cartTxt.replace(/\s+/g,' ').slice(-40));
 await pg.reload({waitUntil:'networkidle'});
 ok('cart persists after reload',(await pg.evaluate(()=>localStorage.getItem('fjord-cart-v2')||'')).includes('venn'));
 await pg.keyboard.press('Escape');
 // ---- accordions
 await go('/faq');
 const q=pg.locator('.framer-4VM3j h3').first();await q.click();await pg.waitForTimeout(500);
 const opened=await pg.evaluate(()=>document.querySelectorAll('.framer-4VM3j.framer-v-1d3lsnz').length);ok('FAQ item opens',opened===1);
 await pg.locator('.framer-4VM3j h3').nth(1).click();await pg.waitForTimeout(400);
 ok('FAQ items open independently',(await pg.evaluate(()=>document.querySelectorAll('.framer-4VM3j.framer-v-1d3lsnz').length))===2);
 await q.click();await pg.waitForTimeout(400);ok('FAQ item closes',(await pg.evaluate(()=>document.querySelectorAll('.framer-4VM3j.framer-v-1d3lsnz').length))===1);
 await go('/shop/sage');await pg.getByText('Description',{exact:true}).first().click();await pg.waitForTimeout(500);
 ok('product accordion opens',(await pg.evaluate(()=>document.querySelectorAll('.framer-4VM3j.framer-v-1d3lsnz').length))===1);
 // ---- forms
 await go('/contact');
 await pg.locator('button[type=submit],input[type=submit]').filter({visible:true}).first().click();await pg.waitForTimeout(300);
 ok('contact validates (empty)',await pg.locator('.fj-toast.error').count()===1);
 await go('/');const em=pg.locator('input[type=email]').filter({visible:true}).first();await em.scrollIntoViewIfNeeded();
 await pg.locator('input[type=submit]').filter({visible:true}).first().click();await pg.waitForTimeout(300);ok('newsletter invalid -> error',await pg.locator('.fj-toast.error').count()===1);
 await em.fill('me@example.com');await pg.locator('input[type=submit]').filter({visible:true}).first().click();await pg.waitForTimeout(300);
 ok('newsletter valid -> confirmation',await pg.locator('.fj-toast:not(.error)').count()===1);
 // ---- dropdowns + links + theme
 await pg.evaluate(()=>window.scrollTo(0,0));
 await pg.locator('.framer-17tgub5-container').first().hover();await pg.waitForTimeout(500);
 await pg.locator('.framer-17tgub5-container .fj-dd a[href="/category/wood"]').click();await pg.waitForTimeout(500);ok('collections dropdown link',pg.url().endsWith('/category/wood'));
 await pg.locator('.framer-1n1kxrq-container').first().hover();await pg.waitForTimeout(500);
 await pg.locator('.framer-1n1kxrq-container .fj-dd a[href="/faq"]').click();await pg.waitForTimeout(500);ok('about dropdown link',pg.url().endsWith('/faq'));
 await pg.locator('.framer-IFzCx').first().click();ok('theme toggle',['dark','light'].includes(await pg.evaluate(()=>document.body.getAttribute('framestack-theme'))));
 await pg.locator('.framer-IFzCx').first().click();
 // footer + hero links
 await go('/');await pg.locator('footer a[href="/faq"]').filter({visible:true}).first().scrollIntoViewIfNeeded();await pg.locator('footer a[href="/faq"]').filter({visible:true}).first().click();await pg.waitForTimeout(500);ok('footer link',pg.url().endsWith('/faq'));
 await go('/');await pg.locator('a[href="/shop/sona"],a[href="/shop/sage"],a[href="/shop/nest"]').first().click({force:true});await pg.waitForTimeout(500);ok('hero "View Product" link',/\/shop\/(sona|sage|nest)$/.test(pg.url()),pg.url());
 // slideshow arrows visible + next works
 await go('/');
 const arrow=pg.locator('.framer-slideshow button[aria-label="Next"]').filter({visible:true}).first();
 ok('hero arrows visible',await arrow.isVisible());
 const t0=await pg.evaluate(()=>getComputedStyle(document.querySelector('.framer-slideshow ul')).transform);
 await arrow.click({force:true});await pg.waitForTimeout(900);
 const t1=await pg.evaluate(()=>getComputedStyle(document.querySelector('.framer-slideshow ul')).transform);ok('hero next slide',t0!==t1);
 // carousel next
 await pg.locator('section[aria-roledescription=carousel] button[aria-label=Next]').filter({visible:true}).first().click({force:true});await pg.waitForTimeout(700);
 ok('favorites carousel scrolls',(await pg.evaluate(()=>[...document.querySelectorAll('.framer--carousel')].find(u=>u.offsetParent).scrollLeft))>50);
 // ---- mobile
 const m=await b.newContext({viewport:{width:390,height:844},locale:'en-US'});const mp=await m.newPage();
 mp.on('pageerror',e=>errs.push('mobile pageerror '+e.message.slice(0,100)));
 await mp.goto(B+'/shop/sage',{waitUntil:'networkidle'});await mp.waitForTimeout(600);
 ok('mobile product page has no horizontal scroll',(await mp.evaluate(()=>document.documentElement.scrollWidth))<=391);
 await mp.getByRole('radio',{name:'Material Oak'}).filter({visible:true}).first().click();await mp.waitForTimeout(300);
 await mp.locator('[aria-label="Add to cart"]').filter({visible:true}).first().click();await mp.waitForTimeout(700);
 ok('mobile add to cart opens drawer',await mp.locator('.fj-slide.open').count()===1);
 ok('no console / page errors',errs.length===0,errs.slice(0,3).join(' | '));
 console.log(res.join('\n'));
 const f=res.filter(r=>r.startsWith('FAIL')).length;console.log(`\n${res.length-f}/${res.length} passed`);
 await b.close()})().catch(e=>{console.log(res.join('\n'));console.error('CRASH',e.message.slice(0,300));process.exit(1)});
