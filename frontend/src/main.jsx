import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { lazy, Suspense } from 'react'
export const App = lazy(() => new URLSearchParams(location.search).has('register') ? import('./Register.jsx') : import('./Ledger.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback="Loading BhoomIntel..."><App /></Suspense>
  </StrictMode>,
)

