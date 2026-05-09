import { useState, useEffect } from 'react'
import type { ProfilesConfig } from '../types/profile'
import { months, buildPhotoCards, getCoverImage } from '../config/months'

const DEFAULT_COLORS: Record<string, string> = {
  '1month':  '#e50914',
  '2months': '#2b7de1',
  '3months': '#2d8a4e',
  '4months': '#8b44ac',
}

function seedConfig(): ProfilesConfig {
  return {
    profiles: months.map(m => ({
      id: m.profileId,
      label: m.label,
      color: DEFAULT_COLORS[m.profileId] ?? '#555',
      locked: m.photoCount === 0,
      coverUrl: getCoverImage(m),
      photos: buildPhotoCards(m).map(c => ({ id: c.id, url: c.image })),
    })),
  }
}

export function useProfiles() {
  const [config, setConfig] = useState<ProfilesConfig>(seedConfig)
  const [loading, setLoading] = useState(true)

  const reload = () => {
    setLoading(true)
    fetch('/api/profiles')
      .then(r => r.ok ? r.json() as Promise<ProfilesConfig> : null)
      .then(data => { if (data?.profiles?.length) setConfig(data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { reload() }, [])

  return { config, loading, reload }
}
