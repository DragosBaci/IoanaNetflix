import { useState } from 'react'
import NetflixIntro from './components/NetflixIntro/NetflixIntro'
import WhoIsWatching from './components/WhoIsWatching/WhoIsWatching'
import Home from './pages/Home/Home'
import Manage from './pages/Manage/Manage'
import { useProfiles } from './hooks/useProfiles'
import type { ProfileConfig } from './types/profile'
import './App.css'

type Screen = 'intro' | 'who' | 'home' | 'manage'

export default function App() {
  const isManageUrl = window.location.pathname === '/manage'
  const [screen, setScreen] = useState<Screen>(isManageUrl ? 'manage' : 'intro')
  const [selectedProfile, setSelectedProfile] = useState<ProfileConfig | null>(null)
  const { config, reload } = useProfiles()

  const handleProfileSelect = (p: ProfileConfig) => {
    setSelectedProfile(p)
    setScreen('home')
  }

  const goToManage = () => {
    window.history.pushState({}, '', '/manage')
    setScreen('manage')
  }

  const leaveManage = () => {
    window.history.pushState({}, '', '/')
    setScreen('who')
    reload()
  }

  return (
    <>
      {screen === 'intro' && (
        <NetflixIntro onComplete={() => setScreen('who')} />
      )}
      {screen === 'who' && (
        <WhoIsWatching
          profiles={config.profiles}
          onSelect={handleProfileSelect}
          onManage={goToManage}
        />
      )}
      {screen === 'home' && selectedProfile && (
        <Home
          profile={selectedProfile}
          onSwitchProfile={() => setScreen('who')}
        />
      )}
      {screen === 'manage' && (
        <Manage onDone={leaveManage} />
      )}
    </>
  )
}
