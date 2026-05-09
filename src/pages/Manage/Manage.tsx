import { useState, useRef, useEffect } from 'react'
import { upload } from '@vercel/blob/client'
import type { ProfileConfig, ProfilesConfig, Photo } from '../../types/profile'
import { months, buildPhotoCards, getCoverImage } from '../../config/months'
import './Manage.css'

const DEFAULT_COLORS = ['#e50914', '#2b7de1', '#2d8a4e', '#8b44ac', '#e5a00d', '#0d9488']

const DEFAULT_COLORS_MAP: Record<string, string> = {
  '1month': '#e50914', '2months': '#2b7de1', '3months': '#2d8a4e', '4months': '#8b44ac',
}

function seedConfig(): ProfilesConfig {
  return {
    profiles: months.map(m => ({
      id: m.profileId,
      label: m.label,
      color: DEFAULT_COLORS_MAP[m.profileId] ?? '#555',
      locked: m.photoCount === 0,
      coverUrl: getCoverImage(m),
      photos: buildPhotoCards(m).map(c => ({ id: c.id, url: c.image })),
    })),
  }
}

interface ManageProps {
  onDone: () => void
}

type View = 'login' | 'list' | 'editor'

export default function Manage({ onDone }: ManageProps) {
  const [view, setView] = useState<View>('login')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [config, setConfig] = useState<ProfilesConfig | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load config from API on mount (shown after login)
  const loadConfig = async (pw: string) => {
    const res = await fetch('/api/profiles')
    const data: ProfilesConfig = await res.json()
    const loaded = data.profiles?.length ? data : seedConfig()
    setConfig(loaded)
    setPassword(pw)
    setView('list')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    // Validate by attempting a POST with the password
    const res = await fetch('/api/profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify({ _check: true }),
    })
    if (res.status === 401) {
      setLoginError('Wrong password.')
      return
    }
    // POST succeeded (or we'll catch errors) — load the real config
    await loadConfig(password)
  }

  const editingProfile = config?.profiles.find(p => p.id === editingId) ?? null

  const updateProfile = (updated: ProfileConfig) => {
    setConfig(prev => prev ? {
      profiles: prev.profiles.map(p => p.id === updated.id ? updated : p)
    } : prev)
  }

  const handleAddProfile = () => {
    const id = `profile-${Date.now()}`
    const newProfile: ProfileConfig = {
      id,
      label: 'New Profile',
      color: DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)],
      locked: true,
      coverUrl: undefined,
      photos: [],
    }
    setConfig(prev => prev ? { profiles: [...prev.profiles, newProfile] } : prev)
    setEditingId(id)
    setView('editor')
  }

  const handleDeleteProfile = (id: string) => {
    setConfig(prev => prev ? { profiles: prev.profiles.filter(p => p.id !== id) } : prev)
  }

  const handleDeletePhoto = (photo: Photo) => {
    if (!editingProfile) return
    const updated = {
      ...editingProfile,
      photos: editingProfile.photos.filter(p => p.id !== photo.id),
      coverUrl: editingProfile.coverUrl === photo.url ? undefined : editingProfile.coverUrl,
    }
    updateProfile(updated)
  }

  const handleSetCover = (url: string) => {
    if (!editingProfile) return
    updateProfile({ ...editingProfile, coverUrl: url })
  }

  const handleUploadPhotos = async (files: FileList) => {
    if (!editingProfile || !password) return
    setUploading(true)
    const newPhotos: Photo[] = []

    for (const file of Array.from(files)) {
      try {
        const pathname = `profiles/${editingProfile.id}/${Date.now()}-${file.name}`
        const blob = await upload(pathname, file, {
          access: 'public',
          handleUploadUrl: '/api/upload',
          clientPayload: JSON.stringify({ password }),
        })
        newPhotos.push({ id: blob.url, url: blob.url })
      } catch (err) {
        console.error('Upload failed for', file.name, err)
      }
    }

    const updated = {
      ...editingProfile,
      photos: [...editingProfile.photos, ...newPhotos],
      coverUrl: editingProfile.coverUrl ?? newPhotos[0]?.url,
    }
    updateProfile(updated)
    setUploading(false)
  }

  const handleSave = async () => {
    if (!config || !password) return
    setSaving(true)
    setSaveError('')
    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify(config),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
    } catch (e) {
      setSaveError('Save failed. Try again.')
    } finally {
      setSaving(false)
    }
  }

  // Keyboard shortcut: Escape goes back
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && view === 'editor') setView('list')
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [view])

  // ─── Login screen ──────────────────────────────────────────
  if (view === 'login') {
    return (
      <div className="mg-page">
        <div className="mg-netflix-logo">NETFLIX</div>
        <div className="mg-login-box">
          <h2 className="mg-login-title">Admin Login</h2>
          <form className="mg-login-form" onSubmit={handleLogin}>
            <input
              className="mg-input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoFocus
            />
            {loginError && <p className="mg-error">{loginError}</p>}
            <button className="mg-btn mg-btn--primary" type="submit">Enter</button>
          </form>
          <button className="mg-btn mg-btn--ghost" onClick={onDone}>← Back</button>
        </div>
      </div>
    )
  }

  // ─── Profile list ──────────────────────────────────────────
  if (view === 'list') {
    return (
      <div className="mg-page">
        <div className="mg-netflix-logo">NETFLIX</div>

        <div className="mg-header">
          <h2 className="mg-title">Manage Profiles</h2>
          <div className="mg-header-actions">
            {saveError && <span className="mg-error">{saveError}</span>}
            <button className="mg-btn mg-btn--primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save All Changes'}
            </button>
            <button className="mg-btn mg-btn--ghost" onClick={onDone}>← Done</button>
          </div>
        </div>

        <div className="mg-profile-grid">
          {config?.profiles.map(profile => (
            <div key={profile.id} className="mg-profile-card">
              <div
                className="mg-profile-avatar"
                style={{ '--avatar-color': profile.color } as React.CSSProperties}
              >
                {profile.coverUrl && (
                  <img src={profile.coverUrl} alt={profile.label} />
                )}
                {profile.locked && <div className="mg-locked-badge">🔒</div>}
              </div>
              <p className="mg-profile-name">{profile.label}</p>
              <p className="mg-profile-count">{profile.photos.length} photos</p>
              <div className="mg-profile-card-actions">
                <button
                  className="mg-btn mg-btn--small"
                  onClick={() => { setEditingId(profile.id); setView('editor') }}
                >
                  Edit
                </button>
                <button
                  className="mg-btn mg-btn--small mg-btn--danger"
                  onClick={() => handleDeleteProfile(profile.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          <button className="mg-add-card" onClick={handleAddProfile}>
            <span className="mg-add-icon">＋</span>
            <span>Add Profile</span>
          </button>
        </div>
      </div>
    )
  }

  // ─── Profile editor ────────────────────────────────────────
  if (view === 'editor' && editingProfile) {
    return (
      <div className="mg-page">
        <div className="mg-netflix-logo">NETFLIX</div>

        <div className="mg-header">
          <button className="mg-btn mg-btn--ghost" onClick={() => setView('list')}>
            ← Profiles
          </button>
          <div className="mg-header-actions">
            {saveError && <span className="mg-error">{saveError}</span>}
            <button className="mg-btn mg-btn--primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save All Changes'}
            </button>
          </div>
        </div>

        <div className="mg-editor">
          {/* Left: profile settings */}
          <div className="mg-editor-sidebar">
            <div
              className="mg-editor-avatar"
              style={{ '--avatar-color': editingProfile.color } as React.CSSProperties}
            >
              {editingProfile.coverUrl && (
                <img src={editingProfile.coverUrl} alt="cover" />
              )}
            </div>

            <label className="mg-label">Display name</label>
            <input
              className="mg-input"
              value={editingProfile.label}
              onChange={e => updateProfile({ ...editingProfile, label: e.target.value })}
            />

            <label className="mg-label">Color</label>
            <div className="mg-color-row">
              {DEFAULT_COLORS.map(c => (
                <button
                  key={c}
                  className={`mg-color-swatch${editingProfile.color === c ? ' mg-color-swatch--active' : ''}`}
                  style={{ background: c }}
                  onClick={() => updateProfile({ ...editingProfile, color: c })}
                />
              ))}
            </div>

            <label className="mg-label mg-label--row">
              <span>Locked</span>
              <input
                type="checkbox"
                className="mg-toggle"
                checked={editingProfile.locked}
                onChange={e => updateProfile({ ...editingProfile, locked: e.target.checked })}
              />
            </label>

            <p className="mg-hint">
              Click any photo to set it as the cover.
            </p>
          </div>

          {/* Right: photo grid */}
          <div className="mg-editor-photos">
            <div className="mg-photos-header">
              <span className="mg-label">{editingProfile.photos.length} photos</span>
              <button
                className="mg-btn mg-btn--primary"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? 'Uploading…' : '+ Upload Photos'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={e => e.target.files && handleUploadPhotos(e.target.files)}
              />
            </div>

            {editingProfile.photos.length === 0 && !uploading && (
              <div className="mg-empty-photos">
                <p>No photos yet. Upload some above.</p>
              </div>
            )}

            <div className="mg-photo-grid">
              {editingProfile.photos.map(photo => (
                <div
                  key={photo.id}
                  className={`mg-photo-item${editingProfile.coverUrl === photo.url ? ' mg-photo-item--cover' : ''}`}
                  onClick={() => handleSetCover(photo.url)}
                >
                  <img src={photo.url} alt="" loading="lazy" />
                  <div className="mg-photo-overlay">
                    {editingProfile.coverUrl === photo.url && (
                      <span className="mg-cover-badge">Cover</span>
                    )}
                    <button
                      className="mg-photo-delete"
                      onClick={e => { e.stopPropagation(); handleDeletePhoto(photo) }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}
