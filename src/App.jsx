import {useState} from 'react'
import Header from './sections/Header.jsx'
import Hero from './sections/Hero.jsx'
import Tours from './sections/Tours.jsx'
import Bikes from './sections/Bikes.jsx'
import Transfer from './sections/Transfer.jsx'
import Footer from './sections/Footer.jsx'
import ServiceSection from './components/ServiceSection.jsx'

const sectionTypes = new Map([['tours', Tours], ['bikes', Bikes], ['transfer', Transfer]])

export default function App({page, credits, lang: initialLanguage}) {
  const [lang, setLang] = useState(initialLanguage)
  function changeLanguage(next) {
    const url = new URL(window.location.href)
    if (next === 'ru') url.searchParams.delete('lang')
    else url.searchParams.set('lang', next)
    history.replaceState(null, '', url)
    document.documentElement.lang = next
    document.title = page.title[next]
    document.querySelector('meta[name=description]').content = page.hero?.description[next] ?? page.title[next]
    setLang(next)
  }
  return <div id="top">
    <Header page={page} lang={lang} onLanguage={changeLanguage} />
    <main>
      {page.hero && <Hero page={page} lang={lang}/>}
      {page.sections.map(section => {
        const Section = sectionTypes.get(section.id) || ServiceSection
        return <Section key={section.id} {...{page, section, lang, credits}} />
      })}
    </main>
    {page.footer && <Footer page={page} lang={lang} />}
  </div>
}
