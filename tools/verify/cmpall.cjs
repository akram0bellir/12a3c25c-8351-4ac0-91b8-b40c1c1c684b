const {chromium}=require('playwright-core');const fs=require('fs');const {PNG}=require('pngjs');const pm=require('pixelmatch');
const out=process.argv[2];const W=+process.argv[3]||1440;const H0=W>=1200?900:W>=800?1100:844;
const only=process.argv[4]?process.argv[4].split(','):null;
const ROUTES={home:'/',shop:'/shop',about:'/about',blog:'/blog',post:'/blog/5-ways-scandinavian-design-can-transform-your-space',faq:'/faq',contact:'/contact',terms:'/terms',licensing:'/licensing','cat-dark':'/category/dark','cat-modern':'/category/modern','cat-wood':'/category/wood','p-sage':'/shop/sage','p-skala':'/shop/skala','404':'/does-not-exist'};
const SITES={live:'https://fjord-template.framer.website',mine:'http://127.0.0.1:'+(process.env.MINE_PORT||4173)};
const shot=async(b,url,file)=>{
 const ctx=await b.newContext({viewport:{width:W,height:H0},locale:'en-US'});const pg=await ctx.newPage();
 try{await pg.goto(url,{waitUntil:'networkidle',timeout:60000})}catch(e){}
 await pg.waitForTimeout(3000);
 const H=await pg.evaluate(()=>document.documentElement.scrollHeight);
 for(let y=0;y<H;y+=450){await pg.evaluate(v=>window.scrollTo(0,v),y);await pg.waitForTimeout(200)}
 await pg.evaluate(()=>window.scrollTo(0,0));await pg.waitForTimeout(1500);
 await pg.addStyleTag({content:'*{animation:none!important;transition:none!important;caret-color:transparent!important} #__framer-badge-container,[data-framercommerce-widget],#__framer-editorbar{display:none!important}'});
 await pg.mouse.move(W-3,H0-3);await pg.waitForTimeout(400);
 await pg.screenshot({path:file,fullPage:true});await ctx.close()};
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 for(const [k,r] of Object.entries(ROUTES)){
  if(only&&!only.includes(k))continue;
  for(const [s,base] of Object.entries(SITES))await shot(b,base+r,`${out}/${k}_${s}_${W}.png`);
  const a=PNG.sync.read(fs.readFileSync(`${out}/${k}_live_${W}.png`)),m=PNG.sync.read(fs.readFileSync(`${out}/${k}_mine_${W}.png`));
  const w=Math.min(a.width,m.width),h=Math.min(a.height,m.height);
  const crop=im=>{const o=new PNG({width:w,height:h});PNG.bitblt(im,o,0,0,w,h,0,0);return o};
  const A=crop(a),B=crop(m),D=new PNG({width:w,height:h});
  const n=pm(A.data,B.data,D.data,w,h,{threshold:0.12,includeAA:false});
  fs.writeFileSync(`${out}/${k}_diff_${W}.png`,PNG.sync.write(D));
  const band=150;const bands=[];
  for(let y=0;y<h;y+=band){let c=0;const yy=Math.min(h,y+band);for(let r2=y;r2<yy;r2++)for(let x=0;x<w;x++){const i=(r2*w+x)*4;if(D.data[i]===255&&D.data[i+1]===0&&D.data[i+2]===0)c++}const pct=100*c/(w*(yy-y));if(pct>2)bands.push(`${y}:${pct.toFixed(0)}%`)}
  console.log(`${k.padEnd(11)} live ${a.height}px  mine ${m.height}px  diff ${(100*n/(w*h)).toFixed(1)}%  bands>2%: ${bands.join(' ')}`)}
 await b.close()})();
