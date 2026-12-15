// Shared HTML -> JSX serializer used by gen5.cjs
const fs=require('fs'),p5=require('parse5');
const ORIGIN='https://fjord-template.framer.website';
const A=(n,k)=>(n.attrs.find(a=>a.name===k)||{}).value;
const cls=n=>A(n,'class')||'';
const kids=n=>(n.childNodes||[]).filter(c=>c.tagName);
const find=(n,pred)=>{if(n.tagName&&pred(n))return n;for(const c of n.childNodes||[]){const r=find(c,pred);if(r)return r}};
const findAll=(n,pred,a=[])=>{if(n.tagName&&pred(n))a.push(n);for(const c of n.childNodes||[])findAll(c,pred,a);return a};
const text=n=>n.nodeName==='#text'?n.value:(n.childNodes||[]).map(text).join('');
const SVGKEEP=new Set('viewBox preserveAspectRatio gradientUnits gradientTransform patternUnits patternContentUnits patternTransform clipPathUnits maskUnits maskContentUnits markerWidth markerHeight refX refY stdDeviation spreadMethod'.split(' '));
const MAP={class:'className',for:'htmlFor',tabindex:'tabIndex',srcset:'srcSet',colspan:'colSpan',rowspan:'rowSpan',maxlength:'maxLength',readonly:'readOnly',autocomplete:'autoComplete',autofocus:'autoFocus',crossorigin:'crossOrigin',contenteditable:'contentEditable',spellcheck:'spellCheck',autocapitalize:'autoCapitalize',autocorrect:'autoCorrect',enterkeyhint:'enterKeyHint',fetchpriority:'fetchPriority','xlink:href':'xlinkHref',referrerpolicy:'referrerPolicy',playsinline:'playsInline',autoplay:'autoPlay',novalidate:'noValidate',formnovalidate:'formNoValidate'};
const VOID=new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const DROPATTR=/^(data-framer-hydrate|data-framer-ssr|data-framer-page-optimized|data-framer-generated|data-framer-appear-id|data-framer-optimized|data-hydrated|data-orig-tab-index)/;
const camel=s=>s.replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
const fixHref=v=>{if(v.startsWith(ORIGIN))v=v.slice(ORIGIN.length)||'/';if(/^(\.\.\/)+/.test(v))v='/'+v.replace(/^(\.\.\/)+/,'');else if(v.startsWith('./'))v=v.slice(1);if(v==='')v='/';return v};
const isInternal=v=>v.startsWith('/')&&!v.startsWith('//');
const esc=t=>t.replace(/[{}]/g,m=>`{'${m}'}`).replace(/</g,'&lt;').replace(/>/g,'&gt;');
function styleObj(s,hasAppear){const o={};s.split(';').forEach(d=>{const i=d.indexOf(':');if(i<0)return;let k=d.slice(0,i).trim(),v=d.slice(i+1).trim();if(!k)return;o[k.startsWith('--')?k:camel(k.replace(/^-ms-/,'ms-'))]=v});
 if(o.visibility==='hidden')delete o.visibility;
 if((o.opacity==='0'||o.opacity==='0.001')&&(o.willChange||hasAppear)){delete o.opacity;delete o.transform;delete o.willChange}
 if(hasAppear)delete o.willChange;
 return JSON.stringify(o)}
// elements removed from the output: the floating 'More Templates / Buy for $99' badge and the footer 'More Templates' button
const DROP_RE=/\b(framer-1848kl4-container|framer-mi9a9b-container)\b/;
const keyOf=n=>cls(n).split(' ').find(x=>/^framer-[a-z0-9]{6,8}(-container)?$/.test(x));
const isEmpty=n=>!kids(n).length&&!text(n).trim();
const CONTENT=new Set(['img','svg','input','button','a','picture','video','canvas','textarea','form','h1','h2','h3','h4','p']);
const hollow=n=>!text(n).trim()&&!findAll(n,e=>CONTENT.has(e.tagName)).length;

module.exports=function make(o){
 const {ssr,hyd,shopTile=false,extraAttrs=()=>'',extraCustom=()=>null,owner=new Map(),slotOf=()=>null,force=new Set()}=o;
 /* fill map from hydrated doc */
 const fill=new Map(),used=new Map();
 if(hyd)findAll(hyd,n=>n.tagName&&keyOf(n)&&!hollow(n)).forEach(n=>{const k=keyOf(n);if(!fill.has(k))fill.set(k,[]);fill.get(k).push(n)});
 function attrs(n){let r='';const appear=n.attrs.some(a=>a.name==='data-framer-appear-id');
  for(const a of n.attrs){let k=a.name,v=a.value;if(k.startsWith('on')||DROPATTR.test(k)||k==='decoding')continue;
   if(k==='href'&&n.tagName==='a')v=fixHref(v);
   if(k==='target'&&A(n,'href')&&isInternal(fixHref(A(n,'href'))))continue;
   if(k==='style'){r+=` style={${styleObj(v,appear)}}`;continue}
   if(k==='value'&&!(n.tagName==='input'&&A(n,'type')==='submit'))k='defaultValue';
   let name=MAP[k]||(k.startsWith('data-')||k.startsWith('aria-')?k:((k.includes('-')||k.includes(':'))&&n.namespaceURI&&n.namespaceURI.includes('svg')?camel(k.replace(':','-')):k));
   if(SVGKEEP.has(k))name=k;
   r+=v===''?` ${name}=""`:(/["\\\n\r&]/.test(v)?` ${name}={${JSON.stringify(v)}}`:` ${name}=${JSON.stringify(v)}`)}
  return r+extraAttrs(n,cls(n))}
 function custom(n){
  const c=cls(n);
  if(n.tagName==='section'&&c.includes('framer-slideshow')){
   const lis=findAll(n,x=>x.tagName==='li');
   const dots=findAll(n,x=>x.tagName==='button'&&(A(x,'aria-label')||'').startsWith('Scroll')).length>0;
   return `<Slideshow dots={${dots}}>${lis.map(x=>ser(x)).join('')}</Slideshow>`}
  if(n.tagName==='section'&&A(n,'aria-roledescription')==='carousel')
   return `<Carousel>${findAll(n,x=>x.tagName==='li').map(x=>ser(x)).join('')}</Carousel>`;
  if(n.tagName==='section'&&!c){
   const ul=kids(n).find(k=>k.tagName==='ul');const lis=ul?kids(ul).filter(k=>k.tagName==='li'):[];
   if(lis.length>=4&&find(lis[0],x=>cls(x).includes('framer-1rb8jea')))
    return `<Marquee>${lis.slice(0,4).map(li=>`<li>${(li.childNodes||[]).map(x=>ser(x)).join('')}</li>`).join('')}</Marquee>`;
   if(lis.length>=2&&(A(n,'style')||'').includes('mask-image'))return `<LogoTicker>${lis.map(li=>`<li>${(li.childNodes||[]).map(x=>ser(x)).join('')}</li>`).join('')}</LogoTicker>`}
  if(n.tagName==='div'&&/\bframer-bhfgz6-container\b/.test(c))return `<div${attrs(n)}><CartCount /></div>`;
  if(shopTile&&n.tagName==='div'&&/\bframer-1qlqqvv-container\b/.test(c))return `<div${attrs(n)}><Price value={p.price} /></div>`;
  if(shopTile&&n.tagName==='div'&&/\bframer-13qre8a-container\b/.test(c))return `<div${attrs(n)}>{p.old ? <Price value={p.old} old /> : null}</div>`;
  if(shopTile&&n.tagName==='div'&&/\bframer-2fc2tt-container\b/.test(c))return `<div${attrs(n)}>{p.badge ? <SaleBadge text={p.badge} /> : null}</div>`;
  return extraCustom(n,{ser,attrs})}
 function ser(n,top){
  if(n.nodeName==='#text')return esc(n.value);
  if(!n.tagName)return '';
  if(!top&&owner.has(n)){const g=owner.get(n);if(g.slot)return g.slot;return g.nodes[0]===n?`<${g.name}${g.props||''} />`:''}
  const t=n.tagName;if(t==='script'||t==='noscript'||t==='iframe')return '';
  if(DROP_RE.test(cls(n))&&!top)return '';
  if(t==='style'){const css=(n.childNodes||[]).map(c=>c.value||'').join('');return css.trim()?`<style dangerouslySetInnerHTML={{__html:${JSON.stringify(css)}}} />`:''}
  if(top&&DROP_RE.test(cls(n)))return '';
  const cu=custom(n);if(cu!==null)return cu;
  const ch=(t==='template'?n.content:n).childNodes||[];
  if(VOID.has(t))return `<${t}${attrs(n)} />`;
  let inner=ch.map(x=>ser(x)).join('');
  if(o.appendInner)inner+=o.appendInner(n,cls(n));
  {const key=keyOf(n);const list=key&&fill.get(key);
   if(list&&(force.has(key)||hollow(n))){const i=used.get(key)||0;used.set(key,i+1);const h=list[i%list.length];inner=(h.childNodes||[]).map(x=>ser(x)).join('')}}
  return inner?`<${t}${attrs(n)}>${inner}</${t}>`:`<${t}${attrs(n)} />`}
 return {ser,attrs,custom};
};
Object.assign(module.exports,{A,cls,kids,find,findAll,text,fixHref,isInternal,keyOf,isEmpty,hollow});
