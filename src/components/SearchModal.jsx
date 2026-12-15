import { useEffect, useMemo, useRef, useState } from 'react'
import { on } from '@/lib/actions.js'
import { navigate } from '@/lib/router.js'
import { search } from '@/lib/search.js'

function Result({ r }) {
  return (
    <>
<a href={r.url} style={{"textDecoration":"none"}}><li style={{"padding":"16px 20px","listStyle":"none","fontWeight":"500","color":"rgb(51, 51, 51)","position":"relative"}}><div style={{"backgroundColor":"rgb(51, 51, 51)","position":"absolute","opacity":"0.06","borderRadius":"0px","inset":"0px"}} /><div style={{"display":"flex","flexDirection":"column","overflow":"hidden","gap":"4px"}}><h3 style={{"textOverflow":"ellipsis","maxWidth":"100%","overflow":"hidden","fontWeight":"500","whiteSpace":"nowrap","flex":"1 1 0%","margin":"0px","fontSize":"14px","fontFamily":"Inter, system-ui, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\"","lineHeight":"1.4em"}}>{r.title}</h3><p style={{"margin":"0px","color":"rgba(0, 0, 0, 0.4)","fontSize":"12px","fontFamily":"Inter, system-ui, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\"","fontWeight":"500","whiteSpace":"nowrap","overflow":"hidden","textOverflow":"ellipsis","lineHeight":"1.4em"}}> /shop/skala</p></div></li></a>
    </>
  )
}

const NONE = (
  <>
<li style={{"padding":"12px 20px","lineHeight":"2em","height":"100%"}}><h3 style={{"textOverflow":"ellipsis","maxWidth":"100%","overflow":"hidden","fontWeight":"500","whiteSpace":"nowrap","flex":"1 1 0%","margin":"0px","textAlign":"center","lineHeight":"calc(32px)","color":"rgba(0, 0, 0, 0.4)","fontSize":"14px","fontFamily":"Inter, system-ui, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\""}}>No results</h3></li>
  </>
)

export default function SearchModal() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [index, setIndex] = useState(null)
  const input = useRef(null)
  const onClose = () => setOpen(false)

  useEffect(() => {
    const offs = [on('search', () => setOpen(true)), on('closeAll', () => setOpen(false))]
    return () => offs.forEach((o) => o())
  }, [])
  useEffect(() => {
    if (!open) return
    setQ('')
    import('@/data/searchIndex.json').then((m) => setIndex(m.default))
    setTimeout(() => input.current && input.current.focus(), 40)
    const k = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [open])

  const results = useMemo(() => (index ? search(index, q) : []), [index, q])
  const onKey = (e) => {
    if (e.key === 'Enter' && results[0]) { setOpen(false); navigate(results[0].url) }
  }

  if (!open) return null
  return (
    <>
<div className="__framer-search-modal-container" onClick={(e) => { if (e.target === e.currentTarget || e.target.dataset.backdrop) onClose() }} role="presentation" style={{"width":"100%","boxSizing":"border-box","willChange":"transform","position":"fixed","display":"flex","alignItems":"flex-start","inset":"0px","zIndex":"10","justifyContent":"center"}}><div role="presentation" data-backdrop="1" style={{"inset":"0px","width":"100%","height":"100%","boxSizing":"border-box","position":"absolute","touchAction":"none","backgroundColor":"rgba(0, 0, 0, 0.8)","opacity":"1","willChange":"transform"}} /><div style={{"display":"flex","flexDirection":"column","alignItems":"center","justifyContent":"flex-start","gap":"15px","overflow":"visible","width":"500px","willChange":"transform","marginTop":"0px","height":"auto","maxHeight":"100%"}}><div style={{"width":"100%","flexBasis":"20vh"}} /><div style={{"display":"flex","flexDirection":"column","alignItems":"center","justifyContent":"flex-start","gap":"16px","overflow":"visible","width":"500px","height":"auto","maxHeight":"100%","backgroundColor":"transparent","opacity":"1","transform":"none","transformOrigin":"50% 50% 0px","willChange":"transform"}}><div role="dialog" style={{"willChange":"auto","backgroundColor":"rgb(255, 255, 255)","color":"rgb(51, 51, 51)","borderRadius":"16px","width":"100%","display":"flex","flexDirection":"column","overflow":"hidden","boxShadow":"rgba(0, 0, 0, 0.2) 0px 20px 40px 0px","maxHeight":"min(496px, -30px + 100vh)","height":"496px"}}><div role="search" style={{"display":"inline-flex","alignItems":"center","flexShrink":"0","fontFamily":"Inter, system-ui, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\"","padding":"12px 20px","gap":"12px","touchAction":"none"}}><div style={{"flexShrink":"0","display":"flex"}}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="16" height="16" style={{"color":"rgba(0, 0, 0, 0.45)"}}><path d="M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z" fill="currentColor" /></svg></div><input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} spellCheck="false" placeholder="Search..." style={{"outline":"none","borderWidth":"medium","borderStyle":"none","borderColor":"currentcolor","borderImage":"none","background":"none","fontWeight":"500","height":"2em","padding":"0px","width":"100%","WebkitTapHighlightColor":"rgba(0, 0, 0, 0)","color":"rgb(51, 51, 51)","lineHeight":"2em","verticalAlign":"baseline","fontSize":"16px","fontFamily":"Inter, system-ui, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\"","--framer-search-placeholder-color":"rgba(0, 0, 0, 0.4)"}} /><div style={{"flexShrink":"0","fontSize":"14px"}}><button onClick={() => { setQ(''); input.current && input.current.focus() }} className="__framer-search-clear-button" style={{"fontFamily":"inherit","borderWidth":"medium","borderStyle":"none","borderColor":"currentcolor","borderImage":"none","background":"none","cursor":"pointer","display":"flex","textTransform":"uppercase","color":"rgba(0, 0, 0, 0.45)","fontSize":"0.75em","padding":"0px"}}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" style={{"color":"rgba(0, 0, 0, 0.45)","width":"16px","height":"16px"}}><rect width="256" height="256" fill="none" /><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm37.66,130.34a8,8,0,0,1-11.32,11.32L128,139.31l-26.34,26.35a8,8,0,0,1-11.32-11.32L116.69,128,90.34,101.66a8,8,0,0,1,11.32-11.32L128,116.69l26.34-26.35a8,8,0,0,1,11.32,11.32L139.31,128Z" fill="currentColor" /></svg></button></div></div><div style={{"background":"rgb(51, 51, 51)","height":"1px","flexShrink":"0","opacity":"0.05"}} /><div style={{"width":"calc(100% + 20px)","overflow":"hidden scroll","overscrollBehavior":"contain","marginTop":"-1px"}}><ul aria-live="polite" style={{"display":"flex","flexDirection":"column","width":"calc(100% - 20px)","padding":"0px","gap":"1px","margin":"0px"}}>{results.length === 0 && q.trim() ? NONE : results.map((r) => <Result key={r.url} r={r} />)}</ul></div></div></div></div></div>
    </>
  )
}
