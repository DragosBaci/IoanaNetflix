import { useEffect, useRef, useState } from 'react'
import './Navbar.css'

interface NavbarProps {
  avatarSrc: string
  avatarName: string
  onSwitchProfile: () => void
}

const navLinks = ['Home', 'TV Shows', 'Movies', 'New & Popular', 'My List', 'Browse by Languages']

export default function Navbar({ avatarSrc, avatarName, onSwitchProfile }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar-left">
        <span className="navbar-logo">NETFLIX</span>
        <ul className="navbar-links">
          {navLinks.map(link => (
            <li key={link} className={link === 'Home' ? 'active' : ''}>{link}</li>
          ))}
        </ul>
      </div>

      <div className="navbar-right">
        <button className="navbar-icon-btn" aria-label="Search">
          <svg viewBox="0 0 24 24" fill="white" width="20" height="20">
            <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
        </button>

        <span className="navbar-kids">Kids</span>

        <button className="navbar-icon-btn" aria-label="Notifications">
          <svg viewBox="0 0 24 24" fill="white" width="20" height="20">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
          </svg>
        </button>

        {/* Profile + dropdown */}
        <div className="navbar-profile" ref={dropdownRef}>
          <div className="navbar-profile-trigger" onClick={() => setDropdownOpen(o => !o)}>
            <div className="navbar-avatar">
              <img
                src={avatarSrc}
                alt={avatarName}
                onError={e => { e.currentTarget.style.display = 'none' }}
              />
            </div>
            <svg
              className={`navbar-chevron ${dropdownOpen ? 'navbar-chevron--open' : ''}`}
              viewBox="0 0 24 24" fill="white" width="12" height="12"
            >
              <path d="M7 10l5 5 5-5z"/>
            </svg>
          </div>

          {dropdownOpen && (
            <div className="navbar-dropdown">
              <div className="navbar-dropdown-name">{avatarName}</div>
              <div className="navbar-dropdown-divider" />
              <button
                className="navbar-dropdown-item"
                onClick={() => { setDropdownOpen(false); onSwitchProfile() }}
              >
                Switch Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
