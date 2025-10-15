import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { SwapProvider } from './context/SwapContext'
import { UserProvider } from './Components/auth/UserContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SwapProvider>
      <UserProvider>
        <App />
      </UserProvider>
    </SwapProvider>
  </StrictMode>,
)
