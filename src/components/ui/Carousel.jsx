import { Children, useRef, useState } from 'react'

const ARROW = 'https://framerusercontent.com/images/'
const btn = (visible) => ({
  border: 'none', display: 'block', placeContent: 'center', placeItems: 'center', overflow: 'hidden',
  margin: 0, padding: 0, width: 40, height: 40, borderRadius: 4, backgroundColor: 'rgba(0, 0, 0, 0.2)',
  cursor: visible ? 'pointer' : 'default', opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none', transition: 'opacity .2s',
})

export default function Carousel({ children }) {
  const ul = useRef(null)
  const [pos, setPos] = useState({ start: true, end: false })
  const update = () => {
    const el = ul.current
    if (!el) return
    setPos({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 })
  }
  const move = (dir) => {
    const el = ul.current
    const li = el.firstElementChild
    const step = li ? li.getBoundingClientRect().width + 12 : el.clientWidth / 2
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }
  return (
    <section aria-roledescription="carousel" style={{ display: 'flex', overflow: 'hidden', width: '100%', height: '100%', position: 'relative', padding: 0 }}>
      <ul ref={ul} onScroll={update} className="framer--carousel" style={{ padding: 0, margin: 0, listStyle: 'none', position: 'relative', display: 'flex', flex: '1 1 100%', width: '100%', height: '100%', gap: 12, alignItems: 'center', flexDirection: 'row', overflowX: 'auto', overflowY: 'hidden', scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}>
        {Children.toArray(children)}
      </ul>
      <fieldset aria-label="Carousel pagination controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'absolute', inset: 0, pointerEvents: 'none', border: 0, padding: 30, margin: 0 }}>
        <button type="button" aria-label="Previous" style={btn(!pos.start)} onClick={() => move(-1)}><img width="40" height="40" alt="" src={`${ARROW}6tTbkXggWgQCAJ4DO2QEdXXmgM.svg`} /></button>
        <button type="button" aria-label="Next" style={btn(!pos.end)} onClick={() => move(1)}><img width="40" height="40" alt="" src={`${ARROW}11KSGbIZoRSg4pjdnUoif6MKHI.svg`} /></button>
      </fieldset>
    </section>
  )
}
