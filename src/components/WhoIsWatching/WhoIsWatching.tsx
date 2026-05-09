import React from 'react'
import type { ProfileConfig } from '../../types/profile'
import './WhoIsWatching.css'

interface WhoIsWatchingProps {
  profiles: ProfileConfig[]
  onSelect: (profile: ProfileConfig) => void
  onManage: () => void
}

export default function WhoIsWatching({ profiles, onSelect, onManage }: WhoIsWatchingProps) {
  return (
    <div className="who-page">
      <div className="who-netflix-logo" aria-label="Netflix">NETFLIX</div>

      <div className="who-center">
        <h1 className="who-title">Who's watching?</h1>

        <ul className="profiles-grid">
          {profiles.map((profile, i) => (
            <li
              key={profile.id}
              className={`profile-item${profile.locked ? ' profile-item--locked' : ''}`}
              style={{ '--i': i } as React.CSSProperties}
              onClick={() => !profile.locked && onSelect(profile)}
            >
              <div
                className="avatar-wrap"
                style={{ '--avatar-color': profile.color } as React.CSSProperties}
              >
                {profile.coverUrl && (
                  <img
                    className="avatar-img"
                    src={profile.coverUrl}
                    alt={profile.label}
                    onError={e => { e.currentTarget.style.display = 'none' }}
                  />
                )}
                {profile.locked && (
                  <div className="avatar-locked">
                    <span className="locked-icon">🔒</span>
                    <span className="locked-label">In Progress</span>
                  </div>
                )}
              </div>
              <span className="profile-name">{profile.label}</span>
            </li>
          ))}
        </ul>

        <button className="manage-btn" onClick={onManage}>Manage Profiles</button>
      </div>
    </div>
  )
}
