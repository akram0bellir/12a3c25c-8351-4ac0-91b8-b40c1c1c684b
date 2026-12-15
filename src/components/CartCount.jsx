import { useCart } from '../lib/store.jsx'

export default function CartCount() {
  const { count } = useCart()
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
      <p style={{ fontFamily: '"DM Sans", "DM Sans Placeholder", sans-serif', fontSize: 14, fontWeight: 400, lineHeight: 1, textAlign: 'center', color: 'var(--token-c5c4fdcb-9482-48bb-aedf-353188472aae, rgb(14, 16, 17))', margin: 0, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
        {count}
      </p>
    </div>
  )
}
