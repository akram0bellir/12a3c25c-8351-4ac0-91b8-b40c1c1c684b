import { useEffect, useState } from 'react'
import { on } from '../lib/actions.js'

export default function Toast() {
  const [t, setT] = useState(null)
  useEffect(() => on('toast', (v) => setT({ ...v, id: Date.now() })), [])
  useEffect(() => {
    if (!t) return
    const id = setTimeout(() => setT(null), 4200)
    return () => clearTimeout(id)
  }, [t])
  return (
    <div className="fj-toasts" aria-live="polite">
      {t && <div key={t.id} className={'fj-toast ' + t.type} role="status">{t.msg}</div>}
    </div>
  )
}
