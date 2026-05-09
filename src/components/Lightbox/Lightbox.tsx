import { useEffect, useCallback, useRef, useState } from 'react'
import './Lightbox.css'

interface LightboxProps {
  images: string[]
  index: number
  autoPlay?: boolean
  onClose: () => void
  onGoto: (index: number) => void
}

const SLIDE_INTERVAL = 3500

export default function Lightbox({ images, index, autoPlay = false, onClose, onGoto }: LightboxProps) {
  const [playing, setPlaying] = useState(autoPlay)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const prev = useCallback(() => onGoto(index === 0 ? images.length - 1 : index - 1), [index, images.length, onGoto])
  const next = useCallback(() => onGoto(index === images.length - 1 ? 0 : index + 1), [index, images.length, onGoto])

  // Autoplay interval
  useEffect(() => {
    if (!playing) { if (timerRef.current) clearInterval(timerRef.current); return }
    timerRef.current = setInterval(next, SLIDE_INTERVAL)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [playing, next])

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') { setPlaying(false); prev() }
      if (e.key === 'ArrowRight') { setPlaying(false); next() }
      if (e.key === ' ') { e.preventDefault(); setPlaying(p => !p) }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose, prev, next])

  const handlePrev = () => { setPlaying(false); prev() }
  const handleNext = () => { setPlaying(false); next() }

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      {/* Prev */}
      <button className="lightbox-arrow lightbox-arrow--left" onClick={e => { e.stopPropagation(); handlePrev() }}>‹</button>

      {/* Image */}
      <div className="lightbox-img-wrap" onClick={e => e.stopPropagation()}>
        <img className="lightbox-img" src={images[index]} alt="" key={index} />
      </div>

      {/* Next */}
      <button className="lightbox-arrow lightbox-arrow--right" onClick={e => { e.stopPropagation(); handleNext() }}>›</button>

      {/* Close */}
      <button className="lightbox-close" onClick={onClose}>✕</button>

      {/* Play / Pause toggle */}
      <button
        className="lightbox-playpause"
        onClick={e => { e.stopPropagation(); setPlaying(p => !p) }}
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing
          ? <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          : <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M8 5v14l11-7z"/></svg>
        }
      </button>

      {/* Progress bar */}
      {playing && (
        <div className="lightbox-progress">
          <div className="lightbox-progress-bar" key={index} style={{ animationDuration: `${SLIDE_INTERVAL}ms` }} />
        </div>
      )}

      {/* Counter */}
      <div className="lightbox-counter">{index + 1} / {images.length}</div>
    </div>
  )
}
