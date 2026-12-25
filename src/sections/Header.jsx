import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'

export function Brand({title}) {
  return <a className="brand" href="#top">
    <img src="/favicon.svg" alt="" width="50" height="48" />{title}
  </a>
}

export default function Header({page, lang, onLanguage}) {
  const {sections, footer, labels} = page
  const [open, setOpen] = useState(false)
  const header = useRef(null)
  const menu = useRef(null)
  useEffect(() => {
    if (!open) return
    function dismiss(e) {
      if (!header.current.contains(e.target)) setOpen(false)
      if (e.key === 'Escape') {
        setOpen(false)
        menu.current.focus()
      }
    }
    const breakpoint = window.matchMedia('(max-width: 1000px)')
    function resetMenu() { setOpen(false) }
    breakpoint.addEventListener('change', resetMenu)
    if (menu.current.matches(':focus-visible')) header.current.querySelector('nav a')?.focus()
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      breakpoint.removeEventListener('change', resetMenu)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  const links = footer ? [...sections, {id:'contacts', nav:footer.nav}] : sections
  const compact = links.length > 4 || links.reduce((sum, item) => sum + item.nav[lang].length, 0) > 57
  return <header ref={header} className={'header' + (compact ? ' compact' : '')}>
    <div className="wrap header-inner">
      <div onClick={() => setOpen(false)}><Brand title={page.title[lang]} /></div>
      <nav id="navigation" aria-label={labels.menu[lang]} className={open ? 'open' : ''}>
        {links.map(link => <a key={link.id} href={'#' + link.id} onClick={() => setOpen(false)}>{link.nav[lang]}</a>)}
      </nav>
      <div className="header-controls">
        <div className="languages" role="group" aria-label={labels.language[lang]}>
          {['ru', 'en'].map(id => <button key={id} lang={id} aria-pressed={lang === id}
            onClick={() => {onLanguage(id); setOpen(false)}}>{labels[id][lang]}</button>)}
        </div>
        {links.length > 0 && <button className="hamburger" ref={menu} aria-controls="navigation"
          aria-expanded={open} aria-label={(open ? labels.close : labels.menu)[lang]} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>}
      </div>
    </div>
  </header>
}
