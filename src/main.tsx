import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/inter-tight/400.css'
import '@fontsource/inter-tight/600.css'
import './styles/global.css'
import './i18n'
import App from './App'

// HashRouter: works on GitHub Pages / any static host with no rewrite rules.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
