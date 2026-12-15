// Collect the runtime CSS (injected by Framer when overlays open) for the overlay components
const fs=require('fs');
const root=process.argv[2];const OV=root+'/tmp/ov';
const classes=new Set();
for(const n of ['menu_open','cart_with_item','cart_empty','cart_qty2','dd_collections','dd_about']){
  const f=`${OV}/${n}.json`;if(!fs.existsSync(f))continue;
  const j=JSON.parse(fs.readFileSync(f,'utf8'));
  for(const m of (j.template||'').matchAll(/class="([^"]+)"/g))m[1].split(/\s+/).forEach(c=>/^framer-/.test(c)&&classes.add(c));
}
const rules=new Set();
for(const n of ['menu','cart','about']){const f=`${OV}/runtime_${n}.json`;if(fs.existsSync(f))JSON.parse(fs.readFileSync(f,'utf8')).forEach(r=>rules.add(r))}
const globalCss=fs.readFileSync(root+'/index.html','utf8');
const norm=s=>s.replace(/\s+/g,'').replace(/;}/g,'}');
const globalNorm=norm(globalCss);
const keep=[];
for(const r of rules){
  if(/^@font-face|^@import/.test(r))continue;
  const hit=[...classes].some(c=>r.includes('.'+c));
  if(!hit)continue;
  if(globalNorm.includes(norm(r)))continue; // already shipped in the page css
  keep.push(r);
}
fs.mkdirSync(root+'/src/styles',{recursive:true});
fs.writeFileSync(root+'/src/styles/overlays.css','/* Runtime styles of the cart / menu components (generated from the live site) */\n'+keep.join('\n')+'\n');
console.log('classes',classes.size,'rules total',rules.size,'kept',keep.length,'KB',Math.round(keep.join('').length/1024));
// import it from main.jsx once
const mf=root+'/src/main.jsx';let m=fs.readFileSync(mf,'utf8');
if(!m.includes('styles/overlays.css')){m=m.replace("import './index.css'","import './index.css'\nimport './styles/overlays.css'");fs.writeFileSync(mf,m)}
console.log(fs.readFileSync(mf,'utf8').includes('overlays.css'));

