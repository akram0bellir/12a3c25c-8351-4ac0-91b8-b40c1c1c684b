import { Children, useEffect, useRef, useState } from 'react'

const ARROW = 'https://framerusercontent.com/images/'
const arrowBtn = {
  border: 'none', display: 'block', placeContent: 'center', placeItems: 'center', overflow: 'hidden',
  margin: 0, padding: 0, width: 40, height: 40, borderRadius: 4, pointerEvents: 'auto',
  backgroundColor: 'rgba(14, 16, 17, 0.2)', cursor: 'pointer',
}

export default function Slideshow({ children, dots = true, interval = 5000 }) {
  const slides = Children.toArray(children)
  const count = slides.length
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(true)
  const ref = useRef(null)
  const go = (n) => setI((n + count) % count)

  // like the original: autoplay only while the slideshow is on screen and the tab is visible
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (paused || !inView || count < 2) return
    const t = setInterval(() => { if (!document.hidden) setI((v) => (v + 1) % count) }, interval)
    return () => clearInterval(t)
  }, [paused, inView, count, interval])

  return (
    <section
      ref={ref}
      className="framer-slideshow framer-slideshow-axis-x"
      style={{ display: 'flex', flexDirection: 'row', width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', placeItems: 'center', margin: 0, padding: 0, listStyleType: 'none', userSelect: 'none' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div style={{ width: '100%', height: '100%', margin: 0, padding: 'inherit', position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 0, userSelect: 'none' }}>
        <ul style={{ display: 'flex', flexDirection: 'row', width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', placeItems: 'center', margin: 0, padding: 0, listStyleType: 'none', gap: 0, transform: `translateX(${-i * 100}%)`, transition: 'transform .6s cubic-bezier(.44,0,.56,1)' }}>
          {slides}
        </ul>
      </div>
      <fieldset aria-label="Slideshow pagination controls" className="framer--slideshow-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'absolute', pointerEvents: 'none', userSelect: 'none', inset: 0, border: 0, padding: 0, margin: 0 }}>
        <div style={{ position: 'absolute', display: 'flex', justifyContent: 'space-between', alignItems: 'center', inset: 40 }}>
          <button type="button" aria-label="Previous" style={arrowBtn} onClick={() => go(i - 1)}><img width="40" height="40" src={`${ARROW}6tTbkXggWgQCAJ4DO2QEdXXmgM.svg`} alt="Back Arrow" /></button>
          <button type="button" aria-label="Next" style={arrowBtn} onClick={() => go(i + 1)}><img width="40" height="40" src={`${ARROW}11KSGbIZoRSg4pjdnUoif6MKHI.svg`} alt="Next Arrow" /></button>
        </div>
        {dots && (
          <div style={{ display: 'flex', placeContent: 'center', placeItems: 'center', overflow: 'hidden', position: 'absolute', pointerEvents: 'auto', left: '50%', transform: 'translateX(-50%)', bottom: 30, borderRadius: 50, backgroundColor: 'rgba(0,0,0,0.2)' }}>
            {slides.map((_, n) => (
              <button key={n} type="button" aria-label={`Scroll to page ${n + 1}`} onClick={() => go(n)}
                style={{ border: 'none', display: 'flex', placeContent: 'center', placeItems: 'center', background: 'transparent', cursor: 'pointer', margin: 0, padding: `10px ${n === count - 1 ? 10 : 5}px 10px ${n === 0 ? 10 : 5}px` }}>
                <div style={{ borderRadius: '50%', background: '#fff', width: 10, height: 10, opacity: n === i ? 1 : 0.5, transition: 'opacity .3s' }} />
              </button>
            ))}
          </div>
        )}
      </fieldset>
    </section>
  )
}
