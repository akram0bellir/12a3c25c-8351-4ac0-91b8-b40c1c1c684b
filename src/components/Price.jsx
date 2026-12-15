import { money } from '../data/products.js'

export function Price({ value, old = false }) {
  return (
    <div style={{ display: 'inline-block', maxWidth: '100%', width: 'auto', whiteSpace: 'nowrap', overflow: 'visible' }}>
      <p style={{ margin: 0, padding: 0, lineHeight: old ? 1 : '100%', whiteSpace: 'nowrap', display: 'inline-block', width: 'auto', fontFamily: '"DM Sans", "DM Sans Placeholder", sans-serif', fontSize: 15, fontStyle: 'normal', fontWeight: 400, letterSpacing: '0em', color: old ? 'var(--token-797a2fb4-2d14-46eb-9fb6-f38c1a9a545e, rgba(14, 16, 17, 0.6))' : 'var(--token-c5c4fdcb-9482-48bb-aedf-353188472aae, rgb(14, 16, 17))', textDecoration: old ? 'line-through' : 'none' }}>
        {money(value)}
      </p>
    </div>
  )
}

export function SaleBadge({ text }) {
  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', backgroundColor: 'var(--token-dca875b7-f855-43c1-bf73-97596e452266, rgb(14, 16, 17))', padding: '6px 8px', borderRadius: 4, boxSizing: 'border-box', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: '"DM Sans", "DM Sans Placeholder", sans-serif', fontSize: 12, fontWeight: 400, lineHeight: '100%', color: 'var(--token-c5446a54-80de-4f79-b24b-55997bf1fe5e, rgb(255, 255, 255))', margin: 0, padding: 0, whiteSpace: 'nowrap' }}>{text}</p>
    </div>
  )
}
