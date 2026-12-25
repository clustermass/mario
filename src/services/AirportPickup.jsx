import { PlaneLanding } from 'lucide-react'
import ServiceCard from '../components/ServiceCard.jsx'

export default function AirportPickup(props) {
  return <ServiceCard {...props} icon={PlaneLanding} />
}
