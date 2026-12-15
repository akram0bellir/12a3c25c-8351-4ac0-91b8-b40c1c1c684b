// Accordion behaviour of the original template (FAQ + product "Description / Dimensions / Shipping").
// The live site toggles a component variant: closed `framer-v-begfp7` <-> open `framer-v-1d3lsnz`,
// fades the answer in and rotates the "+" icon 135deg. Items open independently of each other.
const CLOSED = 'framer-v-begfp7'
const OPEN = 'framer-v-1d3lsnz'

function toggle(root) {
  const isOpen = root.classList.contains(OPEN)
  root.classList.toggle(OPEN, !isOpen)
  root.classList.toggle(CLOSED, isOpen)
  root.setAttribute('aria-expanded', String(!isOpen))
  const body = root.querySelector('.framer-1bxzdym')
  if (body) {
    body.style.transition = 'opacity .3s ease'
    body.style.opacity = isOpen ? '0' : '1'
  }
  const icon = root.querySelector('.framer-1ilwylq-container')
  if (icon) {
    icon.style.transition = 'transform .3s ease'
    icon.style.transform = isOpen ? 'none' : 'rotate(135deg)'
  }
}

export function installAccordions() {
  const onClick = (e) => {
    const root = e.target.closest?.('.framer-4VM3j')
    if (!root || e.target.closest('a')) return
    toggle(root)
  }
  const onKey = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const root = e.target.closest?.('.framer-4VM3j')
    if (!root || e.target !== root) return
    e.preventDefault()
    toggle(root)
  }
  document.addEventListener('click', onClick)
  document.addEventListener('keydown', onKey)
  return () => {
    document.removeEventListener('click', onClick)
    document.removeEventListener('keydown', onKey)
  }
}
