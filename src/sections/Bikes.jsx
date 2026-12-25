import { CalendarDays } from 'lucide-react'
import ServiceSection from '../components/ServiceSection.jsx'

export default function Bikes(props) {
  return <ServiceSection {...props} badgeIcon={CalendarDays} />
}
