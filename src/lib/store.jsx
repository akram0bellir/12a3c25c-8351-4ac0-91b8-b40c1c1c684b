import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { PRODUCTS, bySlug } from '../data/products.js'

const Ctx = createContext(null)
const KEY = 'fjord-cart-v2'

// cart items are keyed by "slug|variant": { slug, variant, qty }
const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(read)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch { /* storage unavailable */ }
  }, [items])

  const add = useCallback((slug, qty = 1, variant = '') => setItems((c) => {
    const key = `${slug}|${variant}`
    const cur = c[key]
    return { ...c, [key]: { slug, variant, qty: Math.min(99, (cur ? cur.qty : 0) + qty) } }
  }), [])
  const setQty = useCallback((key, qty) => setItems((c) => {
    if (!c[key]) return c
    const n = { ...c }
    if (qty <= 0) delete n[key]
    else n[key] = { ...c[key], qty: Math.min(99, qty) }
    return n
  }), [])
  const clear = useCallback(() => setItems({}), [])

  const value = useMemo(() => {
    const lines = Object.entries(items)
      .map(([key, i]) => ({ key, product: bySlug(i.slug), variant: i.variant, qty: i.qty }))
      .filter((l) => l.product)
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      total: lines.reduce((s, l) => s + l.qty * l.product.price, 0),
      add, setQty, clear,
    }
  }, [items, add, setQty, clear])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useCart = () => useContext(Ctx)
export { PRODUCTS }
