import {MapPin} from 'lucide-react'
import {Contacts} from '../components/Contacts.jsx'

export default function Hero({page, lang}) {
  const {hero} = page
  return <section className="hero">
    <img className="panorama" src={'/images/' + hero.background} alt="" fetchPriority="high" />
    <div className="wrap hero-inner">
      <div className="intro">
        <div className="location"><MapPin size={18} strokeWidth={2.5}/>{hero.location[lang]}</div>
        <h1>{hero.greeting[lang]} <span>{hero.name[lang]}
          <svg aria-hidden="true" viewBox="0 0 240 20" preserveAspectRatio="none">
            <path fill="#ffbe36" d="M3 13Q109 -6 223 8Q243 11 235 13L224 13Q148 6 30 18Q-8 21 3 13Z"/>
            <path stroke="#ffbe36" strokeWidth="2" fill="none" d="M21 18Q159 -1 237 13"/>
          </svg>
        </span></h1>
        <p>{hero.description[lang]}</p>
        <Contacts phone={page.phone} labels={page.labels} lang={lang} />
      </div>
      <figure className="postcard">
        <img src={'/images/' + hero.portrait} alt={hero.name[lang]} fetchPriority="high" />
        <figcaption>{hero.caption[lang]}
          <svg aria-hidden="true" viewBox="0 0 34 32" width="30" height="30" fill="none">
            <path d="M16 28C10 24 0 12 4 6Q11 -1 17 14C29 -6 42 10 16 28Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
          </svg>
        </figcaption>
      </figure>
    </div>
    <svg className="shore" aria-hidden="true" viewBox="0 0 1440 35" preserveAspectRatio="none">
      <path d="M0 13Q120 25 250 19T580 16T930 20T1210 15T1440 12V36H0Z" fill="currentColor" />
    </svg>
  </section>
}
