import { Children } from 'react'

const REPEATS = 4
const MASK = 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgb(0,0,0) 12.5%, rgb(0,0,0) 87.5%, rgba(0,0,0,0) 100%)'

// Logo ticker: the items repeated twice so a -50% translate loops seamlessly
export default function LogoTicker({ children, speed = 45 }) {
  const items = Children.toArray(children)
  const half = (tag) => Array.from({ length: REPEATS }, (_, g) => items.map((it, k) => <li key={`${tag}-${g}-${k}`}>{it.props.children}</li>))
  return (
    <section style={{ display: 'flex', width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', placeItems: 'center', margin: 0, padding: 0, listStyleType: 'none', maskImage: MASK, WebkitMaskImage: MASK, overflow: 'hidden' }}>
      <ul className="fjord-marquee" style={{ display: 'flex', placeItems: 'center', margin: 0, padding: 0, listStyleType: 'none', gap: 'var(--fj-ticker-gap, 24px)', position: 'relative', flexDirection: 'row', width: 'max-content', flex: 'none', animationDuration: `${speed}s` }}>
        {half('a')}
        {half('b')}
      </ul>
    </section>
  )
}
