// Searches the site index exported by the original template (title, headings and text per page)
const clean = (s) => (s || '').replace(/\s+-\s+(Fjord|Knut)[^-]*$/i, '').replace(/\s+-\s+.*Framer Template$/i, '').trim()

const flat = (v) => (Array.isArray(v) ? v.join(' ') : typeof v === 'string' ? v : '')
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function search(index, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const out = []
  for (const [url, doc] of Object.entries(index)) {
    if (url === '/404') continue
    const title = clean((doc.h1 && doc.h1[0]) || doc.title)
    const t = title.toLowerCase()
    const heads = [doc.h1, doc.h2, doc.h3].map(flat).join(' ').toLowerCase()
    const body = Object.values(doc).map(flat).join(' ').toLowerCase()
    let score = 0
    let ok = true
    for (const w of words) {
      const re = new RegExp(`(^|[^a-z0-9])${esc(w)}`) // match at the start of a word, not inside one
      if (t === w) score += 100
      else if (t.startsWith(w)) score += 60
      else if (re.test(t)) score += 40
      else if (re.test(heads)) score += 15
      else if (re.test(body)) score += 5
      else { ok = false; break }
    }
    if (ok) out.push({ url, title, score })
  }
  return out.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, 12)
}
