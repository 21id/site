import './styles/app.css'
import { createRoot } from 'react-dom/client'
import { App } from './app'

createRoot(document.getElementById('root')!).render(<App />)
delete document.documentElement.dataset.l10n
