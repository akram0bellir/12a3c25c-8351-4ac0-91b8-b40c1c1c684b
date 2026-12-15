import { useSyncExternalStore } from 'react'
import STOCK from '@/data/stock.json'

// State of the product page "buy box" (selected material + quantity)
let state = { slug: null, variant: null, qty: 1 }
const subs = new Set()
const emit = () => subs.forEach((f) => f())
const subscribe = (f) => {
  subs.add(f)
  return () => subs.delete(f)
}

export function useBuy(slug) {
  if (state.slug !== slug) state = { slug, variant: null, qty: 1 }
  return useSyncExternalStore(subscribe, () => state, () => state)
}

export function setVariant(slug, variant) {
  const max = maxQty(slug, variant)
  state = { slug, variant, qty: Math.min(state.qty, max) }
  emit()
}

export function setQty(slug, qty) {
  state = { ...state, slug, qty }
  emit()
}

export function maxQty(slug, variant) {
  const t = (STOCK[slug] && STOCK[slug][variant]) || ''
  const m = t.match(/(\d+)/)
  return m ? parseInt(m[1], 10) : 20
}
