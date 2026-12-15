const L = {}
export const on = (name, fn) => {
  ;(L[name] ||= new Set()).add(fn)
  return () => L[name].delete(fn)
}
export function act(name, ...args) {
  L[name]?.forEach((fn) => fn(...args))
}
export const toast = (msg, type = 'ok') => act('toast', { msg, type })

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v)

// Used by every <form> of the template (newsletter in the footer, contact page).
// No backend is connected: the form validates and confirms, nothing is sent anywhere.
act.newsletter = (e) => {
  e.preventDefault()
  const form = e.currentTarget
  const email = form.querySelector('input[type="email"]')
  const message = form.querySelector('textarea')
  const name = form.querySelector('input[type="text"]')

  if (name && !name.value.trim()) {
    toast('Please enter your name.', 'error')
    name.focus()
    return
  }
  if (!isEmail((email?.value || '').trim())) {
    toast('Please enter a valid email address.', 'error')
    email?.focus()
    return
  }
  if (message && message.value.trim().length < 5) {
    toast('Please write a short message.', 'error')
    message.focus()
    return
  }
  form.reset()
  toast(message ? 'Thanks! Your message was sent. We usually reply within one working day.' : 'Thanks! You are subscribed. Your 20% code is on its way.')
}
