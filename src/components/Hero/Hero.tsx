import './Hero.css'

interface HeroProps {
  backgroundImage?: string
  monthLabel?: string
  onPlay?: () => void
}

export default function Hero({ backgroundImage, monthLabel, onPlay }: HeroProps) {
  return (
    <div className="hero">
      <div
        className="hero-bg"
        style={backgroundImage ? { backgroundImage: `url('${backgroundImage}')` } : undefined}
      />
      <div className="hero-gradient" />

      <div className="hero-content">
        <div className="hero-badge">
          <span className="hero-badge-n">N</span>
          <span className="hero-badge-label">S E R I E S</span>
        </div>

        <h1 className="hero-title">{monthLabel ? `${monthLabel} — Our Story` : 'Our Story'}</h1>

        <p className="hero-desc">
          A love story told one month at a time. Two people, countless memories,
          and a future still being written.
        </p>

        <div className="hero-buttons">
          <button className="hero-btn hero-btn--play" onClick={onPlay}>
            <svg viewBox="0 0 24 24" fill="black" width="22" height="22">
              <path d="M8 5v14l11-7z"/>
            </svg>
            Play
          </button>
          <button className="hero-btn hero-btn--info">
            <svg viewBox="0 0 24 24" fill="white" width="22" height="22">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
            </svg>
            More Info
          </button>
        </div>
      </div>
    </div>
  )
}
