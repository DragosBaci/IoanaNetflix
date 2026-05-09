import { useState } from 'react'
import NetflixIntro from './components/NetflixIntro/NetflixIntro'
import WhoIsWatching from './components/WhoIsWatching/WhoIsWatching'
import Home from './pages/Home/Home'
import './App.css'

type Screen = 'intro' | 'who' | 'home'

interface Profile {
  id: string
  name: string
  avatar: string
  color: string
  locked?: boolean
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [profile, setProfile] = useState<Profile | null>(null)

  const handleProfileSelect = (p: Profile) => {
    setProfile(p)
    setScreen('home')
  }

  return (
    <>
      {screen === 'intro' && (
        <NetflixIntro onComplete={() => setScreen('who')} />
      )}
      {screen === 'who' && (
        <WhoIsWatching onSelect={handleProfileSelect} />
      )}
      {screen === 'home' && (
        <Home
          profileId={profile?.id ?? ''}
          avatarSrc={profile?.avatar ?? ''}
          avatarName={profile?.name ?? ''}
          onSwitchProfile={() => setScreen('who')}
        />
      )}
    </>
  )
}
