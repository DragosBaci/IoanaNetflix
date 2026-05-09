import React from 'react'
import './WhoIsWatching.css'

interface Profile {
  id: string
  name: string
  avatar: string
  color: string
  locked?: boolean
}

const profiles: Profile[] = [
  { id: '1month',  name: '1 month',  avatar: '/avatars/1month.jpg',  color: '#e50914' },
  { id: '2months', name: '2 months', avatar: '/avatars/2months.jpg', color: '#2b7de1' },
  { id: '3months', name: '3 months', avatar: '/avatars/3months.jpg', color: '#2d8a4e', locked: true },
  { id: '4months', name: '4 months', avatar: '/avatars/4months.jpg', color: '#8b44ac', locked: true },
]

interface WhoIsWatchingProps {
  onSelect: (profile: Profile) => void
}

export default function WhoIsWatching({ onSelect }: WhoIsWatchingProps) {
  return (
    <div className="who-page">

      {/* Top-left Netflix logo */}
      <div className="who-netflix-logo" aria-label="Netflix">
        NETFLIX
      </div>

      {/* Center content */}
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
                <img
                  className="avatar-img"
                  src={profile.avatar}
                  alt={profile.name}
                  onError={e => { e.currentTarget.style.display = 'none' }}
                />

                {profile.locked && (
                  <div className="avatar-locked">
                    <span className="locked-icon">🔒</span>
                    <span className="locked-label">In Progress</span>
                  </div>
                )}
              </div>
              <span className="profile-name">{profile.name}</span>
            </li>
          ))}
        </ul>

        <button className="manage-btn">Manage Profiles</button>
      </div>
    </div>
  )
}
