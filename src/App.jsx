import { AnimatePresence } from 'motion/react'
import { WebsiteProvider, useWebsite } from './context/WebsiteContext'
import BlossomLanding   from './components/landing/BlossomLanding'
import SecretLogin      from './components/auth/SecretLogin'
import FlowerReveal     from './components/celebration/FlowerReveal'
import BirthdayGreeting from './components/celebration/BirthdayGreeting'
import CakeCelebration  from './components/celebration/CakeCelebration'
import MemoryGallery    from './components/memories/MemoryGallery'
import LoveLetter       from './components/letter/LoveLetter'
import FinalSurprise    from './components/final/FinalSurprise'

/* ── Screen router ── */
function AppScreens() {
  const { screen, goToScreen } = useWebsite()

  return (
    <AnimatePresence mode="wait">
      {screen === 'landing' && (
        <BlossomLanding
          key="landing"
          onContinue={() => goToScreen('login')}
        />
      )}

      {screen === 'login' && (
        <SecretLogin
          key="login"
          onSuccess={() => goToScreen('reveal')}
          onBack={() => goToScreen('landing')}
        />
      )}

      {screen === 'reveal' && (
        <FlowerReveal
          key="reveal"
          onContinue={() => goToScreen('greeting')}
        />
      )}

      {screen === 'greeting' && (
        <BirthdayGreeting
          key="greeting"
          onContinue={() => goToScreen('cake')}
        />
      )}

      {screen === 'cake' && (
        <CakeCelebration
          key="cake"
          onContinue={() => goToScreen('memories')}
        />
      )}

      {screen === 'memories' && (
        <MemoryGallery
          key="memories"
          onContinue={() => goToScreen('letter')}
        />
      )}

      {screen === 'letter' && (
        <LoveLetter
          key="letter"
          onContinue={() => goToScreen('final')}
        />
      )}

      {screen === 'final' && (
        <FinalSurprise
          key="final"
          onReplay={() => goToScreen('landing')}
        />
      )}
    </AnimatePresence>
  )
}

/* ── Root ── */
export default function App() {
  return (
    <WebsiteProvider>
      <AppScreens />
    </WebsiteProvider>
  )
}
