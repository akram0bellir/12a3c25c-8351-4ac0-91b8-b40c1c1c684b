import { useEffect, useMemo, useRef, useState } from 'react'
import { CartProvider } from './lib/store.jsx'
import { usePath, installLinkInterception } from './lib/router.js'
import { on } from './lib/actions.js'
import { installAccordions } from './lib/accordion.js'
import { PRODUCTS } from './data/products.js'
import HomePage from './pages/HomePage.jsx'
import Layout from './components/Layout.jsx'
import ShopPage from './components/ShopPage.jsx'
import { GEN } from './pages/gen/index.js'
import CartDrawer from './components/CartDrawer.jsx'
import SearchModal from './components/SearchModal.jsx'
import MobileMenu from './components/MobileMenu.jsx'
import Toast from './components/Toast.jsx'
import svgHome from './data/svgTemplates.home.json'
import svgShop from './data/svgTemplates.shop.json'
import svgPages from './data/svgTemplates.pages.json'

const HOME_TITLE = 'Fjord - E-Commerce Framer Template'
const SHOP_TEXT = 'Explore our Dark Collection, where deep hues and refined finishes bring an air of sophistication and drama to any room. '

const svgHtml = (() => {
  const seen = new Set()
  return [...svgHome, ...svgShop, ...svgPages].filter((s) => !seen.has(s.id) && seen.add(s.id)).map((s) => s.html).join('')
})()

function genKey(clean, seg) {
  if (clean === '/') return 'home'
  if (clean === '/shop') return 'shop'
  if (seg[0] === 'category' && seg.length === 2 && GEN[`cat-${seg[1]}`]) return `cat-${seg[1]}`
  if (seg[0] === 'shop' && seg.length === 2 && GEN[`p-${seg[1]}`]) return `p-${seg[1]}`
  if (seg[0] === 'blog' && seg.length === 2) return 'post'
  if (['about', 'blog', 'faq', 'contact', 'terms', 'licensing'].includes(seg[0]) && seg.length === 1) return seg[0]
  return '404'
}

function Shop({ q }) {
  const products = useMemo(() => {
    const s = q.trim().toLowerCase()
    return PRODUCTS.filter((p) => !s || `${p.name} ${p.collection}`.toLowerCase().includes(s))
  }, [q])
  useEffect(() => { document.title = 'Shop - ' + HOME_TITLE }, [])
  return (
    <Layout>
      <ShopPage products={products} title={q ? `Results for “${q}”` : 'Shop'} text={q ? `${products.length} ${products.length === 1 ? 'chair' : 'chairs'} found.` : SHOP_TEXT} />
    </Layout>
  )
}

function Routes() {
  const full = usePath()
  const [path, search = ''] = full.split('?')
  const q = new URLSearchParams(search).get('q') || ''
  const clean = path.replace(/\/+$/, '') || '/'
  const seg = clean.split('/').filter(Boolean)
  const key = genKey(clean, seg)

  const [shown, setShown] = useState(null) // last loaded generated page (avoids flashing while chunks load)
  useEffect(() => {
    let live = true
    const e = GEN[key]
    if (!e) return
    e.load().then((m) => { if (live) { setShown({ key, Comp: m.default }); document.title = e.title } })
    return () => { live = false }
  }, [key])

  useEffect(() => { if (key === 'home') document.title = HOME_TITLE }, [key])

  if (key === 'home') return <HomePage />
  if (key === 'shop') return <Shop q={q} />
  if (!shown) return null
  const { Comp } = shown
  return <Comp />
}

export default function App() {
  useEffect(() => installLinkInterception(), [])
  useEffect(() => installAccordions(), [])
  useEffect(() => {
    const apply = (t) => {
      document.body.setAttribute('framestack-theme', t)
      document.documentElement.setAttribute('framestack-theme', t)
    }
    try {
      const s = localStorage.getItem('fjord-theme')
      if (s) apply(s)
    } catch { /* ignore */ }
    return on('theme', () => {
      const cur = document.body.getAttribute('framestack-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      const next = cur === 'dark' ? 'light' : 'dark'
      apply(next)
      try { localStorage.setItem('fjord-theme', next) } catch { /* ignore */ }
    })
  }, [])

  return (
    <CartProvider>
      <Routes />
      <CartDrawer />
      <SearchModal />
      <MobileMenu />
      <Toast />
      <div id="svg-templates" style={{ position: 'absolute', overflow: 'hidden', bottom: 0, left: 0, width: 0, height: 0, zIndex: 0, contain: 'strict' }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svgHtml }} />
    </CartProvider>
  )
}
