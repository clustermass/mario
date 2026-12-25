import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import '@fontsource-variable/caveat'
import './styles.css'
import App from './App.jsx'

const root = document.getElementById('root')
const data = JSON.parse(document.getElementById('content').textContent)
if (data.admin) {
  import('./admin/Admin.jsx').then(({default: Admin}) => createRoot(root).render(<Admin />))
} else {
  hydrateRoot(root, <App {...data} />)
}
