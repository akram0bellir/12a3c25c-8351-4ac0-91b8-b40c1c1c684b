import { useSyncExternalStore } from 'react'
import { act } from './actions.js'

const subs = new Set()
const notify = () => subs.forEach((f) => f())
const subscribe = (f) => {
  subs.add(f)
  window.addEventListener('popstate', f)
  return () => {
    subs.delete(f)
    window.removeEventListener('popstate', f)
  }
}
const snapshot = () => window.location.pathname + window.location.search

export function usePath() {
  return useSyncExternalStore(subscribe, snapshot, () => '/')
}

export function navigate(to, { replace = false } = {}) {
  const [path, hash] = to.split('#')
  const current = window.location.pathname + window.location.search
  if (path && path !== current) {
    window.history[replace ? 'replaceState' : 'pushState']({}, '', path + (hash ? `#${hash}` : ''))
    notify()
  }
  if (hash) {
    requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }))
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }
}

export function installLinkInterception() {
  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = e.target.closest?.('a[href]')
    if (!a) return
    const href = a.getAttribute('href')
    if (!href || !href.startsWith('/') || href.startsWith('//') || a.target === '_blank') return
    e.preventDefault()
    act('closeAll')
    navigate(href)
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
