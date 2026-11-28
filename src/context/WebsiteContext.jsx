import { createContext, useContext, useState } from 'react'

/**
 * WebsiteContext
 * Manages top-level screen navigation for the entire experience.
 * Screens: 'landing' → 'login' → 'home' (future stages)
 */

const WebsiteContext = createContext(null)

export function WebsiteProvider({ children }) {
  const [screen, setScreen] = useState('landing')

  const goToScreen = (name) => setScreen(name)

  return (
    <WebsiteContext.Provider value={{ screen, goToScreen }}>
      {children}
    </WebsiteContext.Provider>
  )
}

export function useWebsite() {
  const ctx = useContext(WebsiteContext)
  if (!ctx) throw new Error('useWebsite must be used inside <WebsiteProvider>')
  return ctx
}
