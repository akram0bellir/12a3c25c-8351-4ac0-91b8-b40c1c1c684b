const fs=require('fs'),p5=require('parse5'),path=require('path');
const make=require('./serlib.cjs');const {A,cls,kids,find,findAll,text,fixHref}=make;
const root=process.argv[2];const T=root+'/tmp';
const doc=f=>p5.parse(fs.readFileSync(f,'utf8'));
const load=k=>({ssr:doc(`${T}/ssr/${k}.html`),hyd:fs.existsSync(`${T}/hyd/${k}.html`)?doc(`${T}/hyd/${k}.html`):null});
const W=(f,c)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,c)};
const SRC=root+'/src';

/* ================= catalog data ================= */
const cat=JSON.parse(fs.readFileSync(T+'/catalog.json','utf8'));const tiles=JSON.parse(fs.readFileSync(T+'/shop_tiles.json','utf8'));const cats=JSON.parse(fs.readFileSync(T+'/cats.json','utf8'));
const num=s=>s?parseFloat(s.replace(/[^\d,]/g,'').replace(',','.')):null;
const products=cat.all.d.map(x=>{const t=tiles.find(y=>y.href.endsWith('/'+x.slug))||{};
 const id=(x.img.match(/images\/([A-Za-z0-9]+)\.png/)||[])[1];
 const collection=Object.keys(cats).find(k=>cats[k].includes(x.slug))||'';
 return {slug:x.slug,name:x.name,collection,price:num(t.price),old:num(t.old)||null,badge:t.badge||'',image:`https://framerusercontent.com/images/${id}.png`}});
W(SRC+'/data/products.js',`// Generated from the live Fjord template (names, prices, badges, images and collections).\nexport const PRODUCTS = ${JSON.stringify(products,null,2)}\n\nexport const COLLECTIONS = [\n  { key: 'dark', title: 'Dark' },\n  { key: 'modern', title: 'Modern' },\n  { key: 'wood', title: 'Wood' },\n]\n\nexport const bySlug = (s) => PRODUCTS.find((p) => p.slug === s)\nexport const money = (n) => \`\${Number(n).toFixed(2).replace('.', ',')}\\u00a0\\u20ac\`\n`);

/* ================= css ================= */
const splitRules=css=>{const out=[];let d=0,st=0;for(let i=0;i<css.length;i++){const c=css[i];if(c==='{')d++;else if(c==='}'){d--;if(d===0){out.push(css.slice(st,i+1).trim());st=i+1}}}const rest=css.slice(st).trim();if(rest)out.push(rest);return out};
const hoverTwin=r=>r.replace(/([^{}@][^{}]*\.hover[^{}]*)\{([^{}]*)\}/g,(m,sel,b)=>{const twin=sel.split(',').filter(x=>x.includes('.hover')).map(x=>x.replace(/\.hover/g,':hover')).join(',');return `${m}${twin}{${b}}`});
const headStyles=d=>findAll(find(d,n=>n.tagName==='head'),n=>n.tagName==='style').map(n=>(n.childNodes||[]).map(c=>c.value||'').join(''));
const GLOBAL=new Set();let globalCss=[];
for(const k of ['home']){const {ssr}=load(k);for(const css of headStyles(ssr))for(const r of splitRules(css)){if(!GLOBAL.has(r)){GLOBAL.add(r);globalCss.push(r)}}}
const residual=d=>{const out=[];for(const css of headStyles(d))for(const r of splitRules(css))if(r.startsWith('@media')||!GLOBAL.has(r))out.push(r);return hoverTwin(out.join('\n'))};

/* ================= behaviours ================= */
const behave=(n,c)=>{let r='';
 if(/\bframer-b37kt\b/.test(c))r+=` onClick={() => act('cart')} role="button" aria-label="Open cart" tabIndex={0}`;
 if(/\bframer-19xh5cd\b/.test(c))r+=` onClick={() => act('menu')} role="button" aria-label="Open menu"`;
 if(/\bframer-IFzCx\b/.test(c))r+=` onClick={() => act('theme')} role="button" aria-label="Toggle theme"`;
 if(n.tagName==='button'&&A(n,'aria-label')==='Search Icon')r+=` onClick={() => act('search')}`;
 if(n.tagName==='form')r+=` onSubmit={(e) => act.newsletter(e)}`;
 return r};
const appendInner=(n,c)=>{if(n.tagName!=='div')return '';if(/\bframer-17tgub5-container\b/.test(c))return '<NavDropdown kind="collections" />';if(/\bframer-1n1kxrq-container\b/.test(c))return '<NavDropdown kind="about" />';return ''};

const importsFor=(body)=>{const L=[];
 if(body.includes('<VariantsPanel')||body.includes('<CtaPanel'))L.push("import { VariantsPanel, CtaPanel } from '@/components/BuyPanels.jsx'");
 for(const u of ['Slideshow','Carousel','Marquee','LogoTicker'])if(body.includes(`<${u}`))L.push(`import ${u} from '@/components/ui/${u}.jsx'`);
 if(body.includes('<CartCount'))L.push("import CartCount from '@/components/CartCount.jsx'");
 if(body.includes('<NavDropdown'))L.push("import NavDropdown from '@/components/NavDropdown.jsx'");
 if(/\bact[.(]/.test(body))L.push("import { act } from '@/lib/actions.js'");
 if(body.includes('<Price')||body.includes('<SaleBadge'))L.push("import { Price, SaleBadge } from '@/components/Price.jsx'");
 if(body.includes('<ProductGrid'))L.push("import ProductGrid from '@/components/ProductGrid.jsx'");
 return L.join('\n')};

const comp=(name,body,sig='',pre='',extra='')=>{const imp=importsFor(body+extra);return `${imp}${imp?'\n\n':''}${pre}export default function ${name}(${sig}) {\n  return (\n    <>\n${body}\n    </>\n  )\n}\n`};

/* ================= HOME ================= */
{
 const {ssr,hyd}=load('home');
 const main=find(ssr,n=>n.tagName==='div'&&A(n,'id')==='main');
 const layout=find(main,n=>n.tagName==='div'&&cls(n).includes('framer-1ny9h75'));
 const hero=find(main,n=>n.tagName==='div'&&cls(n).includes('framer-slz7u8'));
 const border=kids(layout).find(k=>find(k,n=>cls(n).includes('framer-1dvbcu1')));
 const heroKids=kids(hero);const wrapper=heroKids[1];
 const navs=kids(wrapper).filter(k=>find(k,n=>n.tagName==='nav'));const slides=kids(wrapper).filter(k=>!navs.includes(k));
 const owner=new Map();const groups=[];const reg=(name,nodes)=>{const g={name,nodes};groups.push(g);nodes.forEach(n=>owner.set(n,g))};
 reg('BorderFrame',[border]);reg('AnnouncementBar',[heroKids[0]]);reg('Header',navs);reg('HeroSlideshow',slides);
 const sec=c=>find(main,n=>n.tagName==='section'&&cls(n).includes(c));
 reg('Benefits',[sec('framer-1vnn1ef')]);reg('Favorites',[sec('framer-10u2gdl')]);reg('Collections',[sec('framer-18s38xr')]);reg('About',[sec('framer-1vdafcv')]);
 reg('Footer',[kids(layout).find(k=>cls(k).includes('framer-zyp55b-container'))]);
 reg('TemplatePromo',[kids(layout).find(k=>cls(k).includes('framer-1848kl4-container'))]);
 const S=make({ssr,hyd,owner,extraAttrs:behave,appendInner});
 for(const g of groups)W(`${SRC}/components/${g.name}.jsx`,comp(g.name,g.nodes.map(n=>S.ser(n,true)).join('\n')));
 W(`${SRC}/pages/HomePage.jsx`,`${groups.map(g=>`import ${g.name} from '@/components/${g.name}.jsx'`).join('\n')}\n\nexport default function HomePage() {\n  return (\n    <div id="main">\n${kids(main).map(k=>S.ser(k,false)).join('\n')}\n    </div>\n  )\n}\n`);
 // svg templates + title
 const tpl=find(ssr,n=>n.tagName==='div'&&A(n,'id')==='svg-templates');
 W(`${SRC}/data/svgTemplates.home.json`,JSON.stringify(findAll(tpl,n=>n.tagName==='svg'&&A(n,'id')).map(s=>({id:A(s,'id'),html:p5.serializeOuter(s)}))));
}

/* ================= SHOP layout + page ================= */
let LAYOUT_OK=false;
{
 const {ssr,hyd}=load('shop');
 const main=find(ssr,n=>n.tagName==='div'&&A(n,'id')==='main');
 const layout=find(main,n=>n.tagName==='div'&&cls(n).includes('framer-1ny9h75'));
 const nav=kids(layout).find(k=>cls(k).includes('framer-1coz16g-container'));
 const frame=kids(layout).find(k=>cls(k).includes('framer-9b1d72-container'));
 const page=kids(layout).find(k=>k.tagName==='div'&&/framer-[a-z0-9]{5,}/.test(cls(k))&&!/container|z93xw0/.test(cls(k))&&A(k,'id')!=='overlay');
 const owner=new Map();const groups=[];const reg=(name,nodes,opt={})=>{const g={name,nodes,...opt};groups.push(g);nodes.forEach(n=>owner.set(n,g))};
 reg('NavBar',[nav]);reg('ShopFrame',[frame]);
 reg('Footer',[kids(layout).find(k=>cls(k).includes('framer-zyp55b-container'))],{noFile:true});
 reg('TemplatePromo',[kids(layout).find(k=>cls(k).includes('framer-1848kl4-container'))],{noFile:true});
 reg('PageSlot',[page],{slot:'{children}',noFile:true});
 const S=make({ssr,hyd,owner,extraAttrs:behave,appendInner});
 for(const g of groups)if(!g.noFile)W(`${SRC}/components/${g.name}.jsx`,comp(g.name,g.nodes.map(n=>S.ser(n,true)).join('\n')));
 const SHOP_CSS=residual(ssr);
 W(`${SRC}/components/Layout.jsx`,`const CSS = ${JSON.stringify(SHOP_CSS)}\n\nimport NavBar from './NavBar.jsx'\nimport ShopFrame from './ShopFrame.jsx'\nimport Footer from './Footer.jsx'\nimport TemplatePromo from './TemplatePromo.jsx'\n\nexport default function Layout({ children }) {\n  return (\n    <>\n    <style dangerouslySetInnerHTML={{ __html: CSS }} />\n    <div id="main">\n${kids(main).map(k=>S.ser(k,false)).join('\n')}\n    </div>\n    </>\n  )\n}\n`);
 // shop page: grid -> ProductGrid, tile template from first product
 const firstCard=find(page,n=>n.tagName==='a'&&/framer-f77v2k/.test(cls(n)));
 const grid=firstCard.parentNode.parentNode.parentNode;
 const tileNodes=kids(grid).slice(0,3);
 const owner2=new Map();owner2.set(grid,{name:'ProductGrid',nodes:[grid],props:' products={products}'});
 const T2=make({ssr,hyd,shopTile:true,extraAttrs:behave,appendInner});
 let tile=tileNodes.map(n=>T2.ser(n,true)).join('\n');
 const slug=fixHref(A(find(tileNodes[0],n=>n.tagName==='a'),'href')).split('/').pop();
 const imgId=(tile.match(/images\/([A-Za-z0-9]{20,})\.png/)||[])[1];
 tile=tile.split(`href="/shop/${slug}"`).join(`href={'/shop/' + p.slug}`).split(`>${slug[0].toUpperCase()+slug.slice(1)}<`).join('>{p.name}<')
  .replace(/(\w+)="([^"]*images\/[A-Za-z0-9]{20,}\.png[^"]*)"/g,(m,k,v)=>`${k}={\`${v.split('https://framerusercontent.com/images/'+imgId+'.png').join('${p.image}')}\`}`)
  .replace(/(alt)=""/g,'$1={p.name}');
 W(`${SRC}/components/ProductTile.jsx`,`import { Price, SaleBadge } from './Price.jsx'\n\nexport default function ProductTile({ p }) {\n  return (\n    <>\n${tile}\n    </>\n  )\n}\n`);
 const S3=make({ssr,hyd,owner:owner2,extraAttrs:behave,appendInner});
 let body=S3.ser(page,true).replace(/(<h1[^>]*>)Shop(<\/h1>)/,'$1{title}$2').replace(/(<p[^>]*>)Explore our Dark Collection[^<]*(<\/p>)/,'$1{text}$2');
 W(`${SRC}/components/ShopPage.jsx`,`import ProductGrid from './ProductGrid.jsx'\n\nexport default function ShopPage({ products = [], title = 'Shop', text = '' }) {\n  return (\n${body}\n  )\n}\n`);
 const tpl=find(ssr,n=>n.tagName==='div'&&A(n,'id')==='svg-templates');
 W(`${SRC}/data/svgTemplates.shop.json`,JSON.stringify(findAll(tpl,n=>n.tagName==='svg'&&A(n,'id')).map(s=>({id:A(s,'id'),html:p5.serializeOuter(s)}))));
 LAYOUT_OK=true;
}


/* ---- CMS list extras: clone the last SSR card for items only the running page has ---- */
const cloneNode=(n,parent)=>{if(n.nodeName==='#text'||n.nodeName==='#comment'){return {...n,parentNode:parent}}const c={...n,attrs:(n.attrs||[]).map(a=>({...a})),parentNode:parent};c.childNodes=(n.childNodes||[]).map(x=>cloneNode(x,c));if(n.content){c.content={...n.content,childNodes:n.content.childNodes.map(x=>cloneNode(x,c))}}return c};
const imgIdOf=a=>{const m=p5.serializeOuter(a).match(/framerusercontent\.com\/images\/([A-Za-z0-9]{15,})/);return m&&m[1]};
const cardTitle=a=>{const ps=findAll(a,n=>['p','h2','h3'].includes(n.tagName)).map(n=>text(n).trim()).filter(t=>t&&t!=='Read'&&t!=='New');return ps.sort((x,y)=>y.length-x.length)[0]};
function addCmsExtras(ssr,hyd,slugRe){
 if(!hyd)return;
 const slugOf=a=>fixHref(A(a,'href')).split('/').pop();
 const cards=d=>findAll(d,n=>n.tagName==='a'&&slugRe.test(fixHref(A(n,'href')||''))&&/framerusercontent\.com\/images/.test(p5.serializeOuter(n)));
 const sCards=cards(ssr),hCards=cards(hyd);
 const have=new Set(sCards.map(slugOf));
 const extras=[];const seen=new Set();for(const a of hCards){const s=slugOf(a);if(!have.has(s)&&!seen.has(s)){seen.add(s);extras.push(a)}}
 if(!extras.length)return;
 const tplA=sCards[sCards.length-1];const tplSlug=slugOf(tplA);
 const wrapper=tplA.parentNode.parentNode;const list=wrapper.parentNode;
 const group=(list.childNodes||[]).filter(c=>c.tagName&&findAll(c,x=>x.tagName==='a'&&slugOf(x)===tplSlug).length);
 const oldTitle=cardTitle(tplA),oldImg=imgIdOf(tplA);
 const insertAt=(list.childNodes||[]).indexOf(group[group.length-1])+1;
 const adds=[];
 for(const ex of extras){
  const newSlug=slugOf(ex),newTitle=cardTitle(ex),newImg=imgIdOf(ex);
  for(const gnode of group){
   const c=cloneNode(gnode,list);
   const walk=n=>{if(n.nodeName==='#text'){if(oldTitle&&n.value.trim()===oldTitle)n.value=n.value.replace(oldTitle,newTitle);return}(n.attrs||[]).forEach(a=>{if(oldImg&&newImg&&a.value.includes(oldImg))a.value=a.value.split(oldImg).join(newImg);if(a.value.includes(tplSlug))a.value=a.value.split(tplSlug).join(newSlug)});(n.childNodes||[]).forEach(walk)};
   walk(c);adds.push(c)}}
 list.childNodes.splice(insertAt,0,...adds);
 console.log('  +',extras.length,'extra CMS item(s):',extras.map(slugOf).join(', '));
}

/* ================= OTHER PAGES ================= */
const FORCE=['framer-1ov4m8e'];
const PAGES=[['about','AboutPage'],['blog','BlogPage'],['post','PostPage'],['faq','FaqPage'],['contact','ContactPage'],['terms','TermsPage'],['licensing','LicensingPage'],['404','NotFoundPage'],['cat-dark','CatDarkPage'],['cat-modern','CatModernPage'],['cat-wood','CatWoodPage'],...products.map(p=>['p-'+p.slug,'Product'+p.slug[0].toUpperCase()+p.slug.slice(1)+'Page'])];
const index=[];const svgs=new Map();
for(const [k,name] of PAGES){
 const {ssr,hyd}=load(k);
 const main=find(ssr,n=>n.tagName==='div'&&A(n,'id')==='main');
 const layout=find(main,n=>n.tagName==='div'&&cls(n).includes('framer-1ny9h75'));
 const page=kids(layout).find(n=>n.tagName==='div'&&/framer-[a-z0-9]{5,}/.test(cls(n))&&!/container|z93xw0/.test(cls(n))&&A(n,'id')!=='overlay');
 if(!page){console.log('NO PAGE NODE',k);continue}
 if(k==='blog')addCmsExtras(ssr,hyd,/^\/blog\/[^/]+$/);
 const owner=new Map();
 const shared=[['framer-1coz16g-container','NavBar'],['framer-9b1d72-container','ShopFrame'],['framer-zyp55b-container','Footer'],['framer-1848kl4-container','TemplatePromo']];
 for(const kid of kids(layout))for(const [c,nm] of shared)if(cls(kid).includes(c))owner.set(kid,{name:nm,nodes:[kid]});
 const slug=k.startsWith('p-')?k.slice(2):null;
 const buyCustom=(n,{attrs})=>{if(!slug||n.tagName!=='div')return null;const c=cls(n);
  if(/\bframer-qccy0r\b/.test(c))return `<div${attrs(n)}><VariantsPanel slug="${slug}" /></div>`;
  if(/\bframer-1ov4m8e\b/.test(c))return `<div${attrs(n)}><CtaPanel slug="${slug}" /></div>`;
  return null};
 const S=make({ssr,hyd,owner,extraAttrs:behave,appendInner,extraCustom:buyCustom});
 const css=residual(ssr);
 const title=p5.serialize(find(ssr,n=>n.tagName==='title')).replace(/&amp;/g,'&');
 const body=kids(main).map(x=>S.ser(x,false)).join('\n');
 const sharedImports=['NavBar','ShopFrame','Footer','TemplatePromo'].filter(n=>body.includes('<'+n+' ')).map(n=>`import ${n} from '@/components/${n}.jsx'`).join('\n');
 const tpl=find(ssr,n=>n.tagName==='div'&&A(n,'id')==='svg-templates');
 if(tpl)findAll(tpl,n=>n.tagName==='svg'&&A(n,'id')).forEach(s=>svgs.set(A(s,'id'),p5.serializeOuter(s)));
 const styleTag=css?`<style dangerouslySetInnerHTML={{__html: CSS}} />\n`:'';
 const pre=css?`const CSS = ${JSON.stringify(css)}\n\n`:'';
 W(`${SRC}/pages/gen/${name}.jsx`,comp(name,styleTag+'<div id="main">\n'+body+'\n</div>','',pre+(sharedImports?sharedImports+'\n\n':'')));
 index.push(`  '${k}': { load: () => import('./${name}.jsx'), title: ${JSON.stringify(title)} },`);
}
W(`${SRC}/pages/gen/index.js`,`export const GEN = {\n${index.join('\n')}\n}\n`);
W(`${SRC}/data/svgTemplates.pages.json`,JSON.stringify([...svgs].map(([id,html])=>({id,html}))));
// global css -> index.html
const homeDoc=load('home').ssr;
const title=p5.serialize(find(homeDoc,n=>n.tagName==='title'));
const keepHead=(find(homeDoc,n=>n.tagName==='head').childNodes||[]).filter(c=>c.tagName&&!['script','style','title'].includes(c.tagName)).map(c=>p5.serializeOuter(c)).join('\n');
const htmlAttrs=(homeDoc.childNodes.find(c=>c.tagName==='html').attrs||[]).map(a=>`${a.name}="${a.value}"`).join(' ');
W(root+'/index.html',`<!DOCTYPE html>\n<html ${htmlAttrs}>\n<head>\n<meta charset="utf-8">\n<title>${title}</title>\n${keepHead}\n<style>${hoverTwin(globalCss.join('\n'))}</style>\n</head>\n<body>\n<div id="root"></div>\n<script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n`);
console.log('products',products.length,'pages',index.length,'global css KB',Math.round(globalCss.join('').length/1024));
