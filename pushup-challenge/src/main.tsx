import './styles/index.css'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Boot } from '@/components/Boot'
import { isConfigured } from '@/lib/supabase'

const App = lazy(() => import('./App'))
const Setup = lazy(() => import('./pages/Setup'))

createRoot(document.getElementById('root')!).render(
  <StrictMode><Suspense fallback={<Boot />}>{isConfigured ? <App /> : <Setup />}</Suspense></StrictMode>,
)
