import { createApi } from './api/client'
import { serverSession } from './auth/serverSession'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App gateway={serverSession(createApi())} />
  </StrictMode>,
)
