import { Children } from 'react'

const REPEATS = 6
const MASK = 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgb(0,0,0) 12.5%, rgb(0,0,0) 87.5%, rgba(0,0,0,0) 100%)'

export default function Marquee({ children }) {
  const items = Children.toArray(children)
  // two identical halves so a -50% translate loops seamlessly
  const half = (tag) => Array.from({ length: REPEATS }, (_, g) =>
    items.map((it, k) => <li key={`${tag}-${g}-${k}`}>{it.props.children}</li>)
  )
  return (
    <section style={{ display: 'flex', width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', placeItems: 'center', margin: 0, padding: 0, listStyleType: 'none', maskImage: MASK, WebkitMaskImage: MASK, overflow: 'hidden' }}>
      <ul className="fjord-marquee" style={{ display: 'flex', placeItems: 'center', margin: 0, padding: 0, listStyleType: 'none', gap: 8, position: 'relative', flexDirection: 'row', width: 'max-content', flex: 'none' }}>
        {half('a')}
        {half('b')}
      </ul>
    </section>
  )
}
