import { Phone } from 'lucide-react'

export function TelegramIcon() {
  return <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
    <path d="M21.86 2.96c.4.32.48.86.38 1.57-.42 3.22-2.27 12.31-3 15.75-.19.92-.72 1.52-1.66 1.31-1.1-.25-2.8-1.49-4-2.28l-4.16-2.82c-1.76-1.16-.7-1.99.35-2.98.47-.46 5.87-5.3 6.05-5.76.02-.08.04-.26-.08-.36s-.31-.04-.44 0c-.19.04-3.15 1.98-8.88 5.82-.83.57-1.58.84-2.24.82-.73-.02-2.16-.41-3.22-.75-1.28-.4-1.62-1.08-.34-1.65C7 8.97 11.48 7.08 13.66 6.18c6.16-2.56 7.44-3.83 8.2-3.22Z"/>
  </svg>
}

export function Contacts({phone, labels, lang, service, showNumber = false}) {
  const message = service && labels.message[lang].replace('{service}', () => service.title[lang])
  const link = 'https://t.me/' + phone + (message ? '?text=' + encodeURIComponent(message) : '')
  return <div className="actions">
    <a className="btn primary" href={link} target="_blank" rel="noopener noreferrer">
      <TelegramIcon />{labels.telegram[lang]}
    </a>
    <a className="btn outline" href={'tel:' + phone}>
      <Phone size={19} />{showNumber ? phone : labels.call[lang]}
    </a>
  </div>
}
