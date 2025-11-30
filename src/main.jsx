import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { SwapProvider } from './context/SwapContext'
import { UserProvider } from './Components/auth/UserContext'
import { KycProvider } from './context/KycContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SwapProvider>
      <UserProvider>
        <KycProvider>
          <App />
        </KycProvider>
      </UserProvider>
    </SwapProvider>
  </StrictMode>,
)
