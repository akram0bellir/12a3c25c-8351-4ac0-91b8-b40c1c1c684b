// Converts the captured live overlays (dropdowns, mobile menu, cart, search) and the product "buy" panels into React components.
const fs=require('fs'),p5=require('parse5'),path=require('path');
const make=require('./serlib.cjs');const {A,cls,kids,find,findAll,text}=make;
const root=process.argv[2];const T=root+'/tmp';const SRC=root+'/src';
const W=(f,c)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,c)};
const read=f=>fs.readFileSync(f,'utf8');
const frag=h=>p5.parseFragment(h);
const ovJson=n=>JSON.parse(read(`${T}/ov/${n}.json`));
const act="import { act } from '@/lib/actions.js'";
const textNode=v=>({nodeName:'#text',value:v});
const stripId=n=>{n.attrs=(n.attrs||[]).filter(a=>a.name!=='id');return n};

/* ---------- 1. nav dropdowns ---------- */
{
 const one=(name)=>{
  const f=frag(ovJson(name).template);
  const panel=find(f,n=>n.tagName==='div'&&cls(n).includes('framer-7amg4'));
  // the captured panel is positioned (fixed, top/left) by the live script: drop that, we anchor it with CSS
  panel.attrs=(panel.attrs||[]).filter(x=>x.name!=='style');
  panel.attrs.push({name:'style',value:'position: relative; opacity: 1'});
  const S=make({ssr:f,hyd:null});
  let jsx=S.ser(panel,true);
  return jsx};
 const c=one('dd_collections'),a=one('dd_about');
 W(`${SRC}/components/NavDropdown.jsx`,`function Collections() {\n  return (\n    <>\n${c}\n    </>\n  )\n}\n\nfunction About() {\n  return (\n    <>\n${a}\n    </>\n  )\n}\n\nexport default function NavDropdown({ kind }) {\n  return (\n    <div className="fj-dd" role="menu">\n      {kind === 'collections' ? <Collections /> : <About />}\n    </div>\n  )\n}\n`);
}

/* ---------- 2. mobile menu ---------- */
{
 const f=frag(ovJson('menu_open').template);
 const rootEl=stripId(kids(f)[0]);
 const [scrim]=kids(rootEl);
 scrim.attrs.push({name:'data-fj-close',value:''});
 const closeEl=find(rootEl,n=>/\bframer-rhtua9\b/.test(cls(n)));
 if(closeEl)closeEl.attrs.push({name:'data-fj-close',value:''});
 const S=make({ssr:f,hyd:null,extraAttrs:(n)=>A(n,'data-fj-close')!=null?" onClick={() => act('closeAll')}":''});
 const jsx=S.ser(rootEl,true);
 W(`${SRC}/components/MobileMenu.jsx`,`import { useEffect, useState } from 'react'\nimport { on, act } from '@/lib/actions.js'\n\nfunction Menu() {\n  return (\n    <>\n${jsx}\n    </>\n  )\n}\n\nexport default function MobileMenu() {\n  const [open, setOpen] = useState(false)\n  useEffect(() => {\n    const offs = [on('menu', () => setOpen(true)), on('closeAll', () => setOpen(false))]\n    return () => offs.forEach((o) => o())\n  }, [])\n  useEffect(() => {\n    if (!open) return\n    const k = (e) => e.key === 'Escape' && setOpen(false)\n    document.addEventListener('keydown', k)\n    document.body.style.overflow = 'hidden'\n    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = '' }\n  }, [open])\n  if (!open) return null\n  return <div className="fj-menu-overlay"><Menu /></div>\n}\n`);
}

/* ---------- 3. cart drawer ---------- */
{
 const build=(name)=>{const f=frag(ovJson(name).template);return {f,root:stripId(kids(f)[0])}};
 const pop=build('cart_with_item'),emp=build('cart_empty');
 // --- populated: template the item, count and subtotal
 const img=find(pop.f,n=>n.tagName==='img');
 const item=img.parentNode.parentNode.parentNode;const list=item.parentNode;
 const S0=make({ssr:pop.f,hyd:null});
 let itemJsx=S0.ser(item,true);
 list.childNodes=[textNode('__ITEMS__')];
 const countP=find(pop.f,n=>/framer-xbediq-container/.test(cls(n)));
 const cp=findAll(countP,n=>n.tagName==='p')[0];cp.childNodes=[textNode('__COUNT__')];
 const subP=find(pop.f,n=>n.tagName==='p'&&/framer-styles-preset-j385k6/.test(cls(n)));subP.childNodes=[textNode('__SUBTOTAL__')];
 const S1=make({ssr:pop.f,hyd:null});
 let popJsx=S1.ser(pop.root,true);
 const S2=make({ssr:emp.f,hyd:null});
 let empJsx=S2.ser(emp.root,true);
 const decorate=s=>s
  .replace(/className="framer-6gLWh framer-53mz5k"/,"className={'framer-6gLWh framer-53mz5k fj-fade' + (open ? ' open' : '')} onClick={onClose}")
  .replace(/className="framer-6gLWh framer-6fnz0l-container"/,"className={'framer-6gLWh framer-6fnz0l-container fj-slide' + (open ? ' open' : '')}")
  .replace(/className="(framer-VYTkD[^"]*)"/g,'className="$1" onClick={onClose} role="button" aria-label="Close cart"');
 popJsx=decorate(popJsx).replace('__ITEMS__',"{lines.map((l) => <Line key={l.key} l={l} setQty={setQty} />)}").replace('__COUNT__','{count}').replace('__SUBTOTAL__','{money(total)}');
 empJsx=decorate(empJsx);
 // checkout button
 popJsx=popJsx.replace(/className="(framer-KcKKB[^"]*)"/,'className="$1" onClick={onCheckout} role="button" tabIndex={0}');
 // --- line item
 let n=0;
 itemJsx=itemJsx.replace(/<button /g,()=>{n++;return n===1?"<button onClick={() => setQty(l.key, l.qty - 1)} aria-label=\"Decrease quantity\" ":n===2?"<button onClick={() => setQty(l.key, l.qty + 1)} aria-label=\"Increase quantity\" ":"<button onClick={() => setQty(l.key, 0)} aria-label=\"Remove\" "});
 itemJsx=itemJsx
  .replace(/>Sage</,'>{p.name}<')
  .replace(/>Oak</,'>{l.variant}<')
  .replace(/(<p [^>]*>)\s*640,00\s€(<\/p>)/,'$1{money(p.old)}$2')
  .replace(/>320,00\s€</,'>{money(p.price)}<')
  .replace(/(<span [^>]*>)1(<\/span>)/,'$1{l.qty}$2')
  .replace(/ srcSet=(\{[^}]*\}|"[^"]*")/g,'')
  .replace(/ src="https?:[^"]*"/,' src={p.image}');
 // old price only when the product has one
 itemJsx=itemJsx.replace(/(<p [^>]*>\{money\(p\.old\)\}<\/p>)/,'{p.old ? $1 : null}');
 W(`${SRC}/components/CartDrawer.jsx`,`import { useEffect, useState } from 'react'
import { on, toast } from '@/lib/actions.js'
import { useCart } from '@/lib/store.jsx'
import { money } from '@/data/products.js'

function Line({ l, setQty }) {
  const p = l.product
  return (
    <>
${itemJsx}
    </>
  )
}

function Populated({ open, onClose, onCheckout, lines, count, total, setQty }) {
  return (
    <>
${popJsx}
    </>
  )
}

function Empty({ open, onClose }) {
  return (
    <>
${empJsx}
    </>
  )
}

export default function CartDrawer() {
  const [open, setOpen] = useState(false)
  const { lines, count, total, setQty } = useCart()
  const onClose = () => setOpen(false)
  const onCheckout = () => toast('Checkout is a demo: no payment is processed.')

  useEffect(() => {
    const offs = [on('cart', () => setOpen(true)), on('closeAll', () => setOpen(false))]
    return () => offs.forEach((o) => o())
  }, [])
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [open])

  return lines.length
    ? <Populated open={open} onClose={onClose} onCheckout={onCheckout} lines={lines} count={count} total={total} setQty={setQty} />
    : <Empty open={open} onClose={onClose} />
}
`);
}

/* ---------- 4. search modal ---------- */
{
 const mod=frag(read(`${T}/ov/search_typed.html`));
 const rootEl=kids(mod)[0];
 const ul=find(rootEl,n=>n.tagName==='ul');
 const firstA=kids(ul).find(k=>k.tagName==='a');
 const S0=make({ssr:mod,hyd:null});
 let resultJsx=S0.ser(firstA,true);
 const slug=A(firstA,'href');const title=text(find(firstA,n=>n.tagName==='h3')).trim();
 resultJsx=resultJsx.replace(`href="${slug}"`,'href={r.url}').replace(`>${title}<`,'>{r.title}<').replace(`>${slug}<`,'>{r.url}<');
 ul.childNodes=[textNode('__RESULTS__')];
 // no-results markup comes from the captured "none" state
 const none=frag(read(`${T}/ov/search_none.html`));
 const noneLi=find(none,n=>n.tagName==='li');
 const S1=make({ssr:mod,hyd:null});
 let jsx=S1.ser(rootEl,true);
 const noneJsx=make({ssr:none,hyd:null}).ser(noneLi,true);
 jsx=jsx.replace('__RESULTS__','{results.length === 0 && q.trim() ? NONE : results.map((r) => <Result key={r.url} r={r} />)}');
 jsx=jsx.replace(/<input /,'<input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} ');
 jsx=jsx.replace(/ defaultValue=(\{[^}]*\}|"[^"]*")/,'');
 jsx=jsx.replace(/<button className="__framer-search-clear-button"/,'<button onClick={() => { setQ(\'\'); input.current && input.current.focus() }} className="__framer-search-clear-button"');
 // click on the dark backdrop closes
 jsx=jsx.replace(/^<div className="__framer-search-modal-container"/,'<div className="__framer-search-modal-container" onClick={(e) => { if (e.target === e.currentTarget || e.target.dataset.backdrop) onClose() }}');
 jsx=jsx.replace(/(<div role="presentation")/,'$1 data-backdrop="1"');
 W(`${SRC}/components/SearchModal.jsx`,`import { useEffect, useMemo, useRef, useState } from 'react'
import { on } from '@/lib/actions.js'
import { navigate } from '@/lib/router.js'
import { search } from '@/lib/search.js'

function Result({ r }) {
  return (
    <>
${resultJsx}
    </>
  )
}

const NONE = (
  <>
${noneJsx}
  </>
)

export default function SearchModal() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [index, setIndex] = useState(null)
  const input = useRef(null)
  const onClose = () => setOpen(false)

  useEffect(() => {
    const offs = [on('search', () => setOpen(true)), on('closeAll', () => setOpen(false))]
    return () => offs.forEach((o) => o())
  }, [])
  useEffect(() => {
    if (!open) return
    setQ('')
    import('@/data/searchIndex.json').then((m) => setIndex(m.default))
    setTimeout(() => input.current && input.current.focus(), 40)
    const k = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [open])

  const results = useMemo(() => (index ? search(index, q) : []), [index, q])
  const onKey = (e) => {
    if (e.key === 'Enter' && results[0]) { setOpen(false); navigate(results[0].url) }
  }

  if (!open) return null
  return (
    <>
${jsx}
    </>
  )
}
`);
}

/* ---------- 5. product buy panels ---------- */
{
 const stockMain=JSON.parse(read(`${T}/buy/stock_main.json`)),stockPart=JSON.parse(read(`${T}/buy/stock.json`));
 const all={...stockMain,...stockPart};const STOCK={};
 for(const [s,v] of Object.entries(all)){const f=t=>{const m=(t||'').match(/Material Oak Teak (.*)$/);return m?m[1]:''};STOCK[s]={Oak:f(v.oak),Teak:f(v.teak)}}
 W(`${SRC}/data/stock.json`,JSON.stringify(STOCK,null,1));
 const ser1=(file,mut)=>{const f=frag(read(`${T}/buy/${file}`));if(mut)mut(f);return kids(f).map(k=>make({ssr:f,hyd:null}).ser(k,true)).join('\n')};
 const stockMut=f=>{findAll(f,n=>n.tagName==='p'&&/in stock|left in stock/.test(text(n))).forEach(p=>{p.childNodes=[textNode('__STOCK__')]})};
 const qtyMut=(f)=>{findAll(f,n=>n.tagName==='p'&&/^\d+$/.test(text(n).trim())).forEach(p=>{p.childNodes=[textNode('__QTY__')]})};
 const v={none:ser1('buy_var_none.html',stockMut),oak:ser1('buy_var_oak.html',stockMut),teak:ser1('buy_var_teak.html',stockMut)};
 // CTA with quantity 2 comes from a full card capture
 const card=frag(read(`${T}/ov/sage_buy_oak_qty2.html`));
 const ctaNode=find(card,n=>/\bframer-1ov4m8e\b/.test(cls(n)));
 qtyMut(card);
 const cta2=(ctaNode.childNodes||[]).map(c=>make({ssr:card,hyd:null}).ser(c)).join('\n');
 const c={none:ser1('buy_cta_none.html',qtyMut),oak:ser1('buy_cta_oak.html',qtyMut),more:cta2};
 const fix=s=>s.replace(/__STOCK__/g,'{stock}').replace(/__QTY__/g,'{qty}');
 W(`${SRC}/components/BuyPanels.jsx`,`import { useBuy, setVariant, setQty, maxQty } from '@/lib/buy.js'
import { useCart } from '@/lib/store.jsx'
import { act } from '@/lib/actions.js'
import { bySlug } from '@/data/products.js'
import STOCK from '@/data/stock.json'

const stockText = (slug, variant) => (STOCK[slug] && STOCK[slug][variant]) || ''

export function VariantsPanel({ slug }) {
  const buy = useBuy(slug)
  const stock = stockText(slug, buy.variant)
  const onClick = (e) => {
    const r = e.target.closest('[role="radio"]')
    if (!r) return
    const label = (r.getAttribute('aria-label') || '').replace('Material ', '')
    setVariant(slug, label)
  }
  return (
    <div style={{ display: 'contents' }} onClick={onClick}>
      {buy.variant === 'Oak' ? (
        <>
${v.oak.replace(/__STOCK__/g,'{stock}')}
        </>
      ) : buy.variant === 'Teak' ? (
        <>
${v.teak.replace(/__STOCK__/g,'{stock}')}
        </>
      ) : (
        <>
${v.none}
        </>
      )}
    </div>
  )
}

export function CtaPanel({ slug }) {
  const buy = useBuy(slug)
  const cart = useCart()
  const { qty, variant } = buy
  const max = maxQty(slug, variant)
  const onClick = (e) => {
    if (!variant) return
    if (e.target.closest('[aria-label="Add to cart"]')) {
      cart.add(slug, qty, variant)
      act('cart')
      return
    }
    if (e.target.closest('[name^="plus"]')) { if (qty < max) setQty(slug, qty + 1); return }
    if (e.target.closest('[name^="minus"]')) { if (qty > 1) setQty(slug, qty - 1) }
  }
  return (
    <div style={{ display: 'contents' }} onClick={onClick}>
      {!variant ? (
        <>
${fix(c.none)}
        </>
      ) : qty > 1 ? (
        <>
${fix(c.more)}
        </>
      ) : (
        <>
${fix(c.oak)}
        </>
      )}
    </div>
  )
}
`);
}
console.log('gen6 done');

