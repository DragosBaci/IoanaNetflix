import { useRef, useState } from 'react'
import './NetflixIntro.css'

interface NetflixIntroProps {
  onComplete: () => void
}

export default function NetflixIntro({ onComplete }: NetflixIntroProps) {
  const [started, setStarted] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const doneRef = useRef(false)

  const handleClick = () => {
    if (started) return
    setStarted(true)
    const video = videoRef.current
    if (!video) return
    video.muted = false
    video.play().catch(() => {})
  }

  const handleEnded = () => {
    if (doneRef.current) return
    doneRef.current = true
    const el = overlayRef.current
    if (!el) return
    el.classList.add('fade-out')
    el.addEventListener('transitionend', onComplete, { once: true })
  }

  return (
    <div ref={overlayRef} className="intro-overlay" onClick={handleClick}>
      {!started && <div className="click-hint">▶</div>}
      <video
        ref={videoRef}
        className="intro-video"
        src="/netflix-intro.mp4"
        playsInline
        preload="auto"
        muted
        onEnded={handleEnded}
      />
    </div>
  )
}
