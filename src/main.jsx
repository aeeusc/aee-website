import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Brand faces, self-hosted. Only the weights the guide actually calls
// for: League Spartan Bold/ExtraBold/Black for titles, Libre Franklin
// Regular/SemiBold/ExtraBold for body, labels and emphasis.
import '@fontsource/league-spartan/700.css'
import '@fontsource/league-spartan/800.css'
import '@fontsource/league-spartan/900.css'
import '@fontsource/libre-franklin/400.css'
import '@fontsource/libre-franklin/600.css'
import '@fontsource/libre-franklin/800.css'
// Archivo Bold, only for the department name in the footer's USC band,
// to match how innovatelosangeles.com sets the same line (2026-12-13).
import '@fontsource/archivo/700.css'
import './index.css'
import App from './App.jsx'
import './styles/picks.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
