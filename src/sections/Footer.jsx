import {ArrowUp} from 'lucide-react'
import {Contacts} from '../components/Contacts.jsx'
import {Brand} from './Header.jsx'

export default function Footer({page, lang}) {
  const {footer, phone, labels} = page
  return <footer id="contacts">
    <div className="wrap">
      <div className="contact-block">
        <div><h2>{footer.title[lang]}</h2><p>{footer.description[lang]}</p></div>
        <Contacts {...{phone, labels, lang}} showNumber />
      </div>
      <div className="footer-line">
        <Brand title={page.title[lang]} />
        <a className="up" href="#top">{labels.top[lang]} <ArrowUp size={19}/></a>
      </div>
    </div>
  </footer>
}
