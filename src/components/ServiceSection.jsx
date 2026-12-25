import { Compass } from 'lucide-react'
import ServiceCard from './ServiceCard.jsx'
import PrivateBeaches from '../services/PrivateBeaches.jsx'
import MonkeyIsland from '../services/MonkeyIsland.jsx'
import BaHoWaterfalls from '../services/BaHoWaterfalls.jsx'
import PetrolScooter from '../services/PetrolScooter.jsx'
import ElectricScooter from '../services/ElectricScooter.jsx'
import AirportPickup from '../services/AirportPickup.jsx'

const services = new Map(Object.entries({
  beach: PrivateBeaches, monkey: MonkeyIsland, waterfalls: BaHoWaterfalls,
  gas: PetrolScooter, electric: ElectricScooter, airport: AirportPickup,
}))

export default function ServiceSection({section, lang, page, credits, badgeIcon: Badge = Compass}) {
  return <section id={section.id} className={'service-section theme-' + section.theme}>
    <div className="wrap">
      <div className="section-title">
        <h2>{section.title[lang]}</h2>
        {section.badge[lang] && <div className="badge"><Badge size={19} />{section.badge[lang]}</div>}
      </div>
      <div className={'cards count-' + Math.min(section.items.length, 3)}>
        {section.items.map(item => {
          const Service = services.get(item.id) || ServiceCard
          return <Service key={item.id} {...{item, section, page, lang, credits}} />
        })}
      </div>
    </div>
  </section>
}
