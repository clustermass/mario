import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Compass, X } from 'lucide-react'
import { Contacts } from './Contacts.jsx'

function Price({item, section, labels, lang}) {
  const {usd, vnd, rub} = item.price
  const format = n => n.toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US')
  return <div className="price">
    <div><b>{labels.usd[lang]}{format(usd)}</b> {section.unit[lang]}</div>
    <div className="equivalents">
      <span>{format(vnd)} {labels.vnd[lang]}</span><i aria-hidden="true" /><span>{format(rub)} {labels.rub[lang]}</span>
    </div>
  </div>
}

function Credits({credit}) {
  if (!credit) return null
  return <small className="credit">
    <a href={credit.source} target="_blank" rel="noreferrer">© {credit.author}</a>
    {' · '}<a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>
  </small>
}

function ServiceDialog({item, section, lang, page, credit, onClose}) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onClose={onClose}
    onClick={e => { if (e.target === ref.current) ref.current.close() }}>
    <article>
      <button className="close" autoFocus aria-label={page.labels.close[lang]} onClick={() => ref.current.close()}><X /></button>
      <img className="detail-photo" src={'/images/' + item.image} alt="" />
      <div className="dialog-body">
        <h2 id="dialog-title">{item.title[lang]}</h2>
        <p>{item.description[lang]}</p>
        {item.details[lang] && <p>{item.details[lang]}</p>}
        <Price {...{item, section, lang}} labels={page.labels} />
        <Contacts phone={page.phone} labels={page.labels} lang={lang} service={item} />
        <Credits credit={credit} />
      </div>
    </article>
  </dialog>
}

export default function ServiceCard({item, section, page, lang, credits, icon: Icon = Compass}) {
  const [opened, setOpened] = useState(false)
  const img = '/images/' + item.image
  const credit = credits[item.image]
  return <article className="card">
    <div className="card-visual">
      <img loading="lazy" src={img} srcSet={img + '?size=small 768w, ' + img + ' 1280w'}
        sizes="(max-width: 740px) 92vw, (max-width: 1140px) 46vw, 540px" alt="" />
      <span className="category-icon"><Icon size={23} strokeWidth={2}/></span>
    </div>
    <div className="card-body">
      <h3>{item.title[lang]}</h3>
      <p>{item.description[lang]}</p>
      <div className="card-bottom">
        <Price {...{item, section, lang}} labels={page.labels} />
        <button className="details" aria-label={page.labels.details[lang] + ' · ' + item.title[lang]}
          aria-haspopup="dialog" onClick={() => setOpened(true)}><ArrowUpRight /></button>
      </div>
      <Credits credit={credit}/>
    </div>
    {opened && <ServiceDialog {...{item, section, lang, page, credit}} onClose={() => setOpened(false)} />}
  </article>
}
