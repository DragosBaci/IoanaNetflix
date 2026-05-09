import { useState } from 'react'
import Navbar from '../../components/Navbar/Navbar'
import Hero from '../../components/Hero/Hero'
import ContentRow from '../../components/ContentRow/ContentRow'
import Lightbox from '../../components/Lightbox/Lightbox'
import type { ProfileConfig } from '../../types/profile'
import './Home.css'

interface HomeProps {
  profile: ProfileConfig
  onSwitchProfile: () => void
}

const ROW_TITLES = [
  'Our Moments 💛',
  'Just the Two of Us',
  'Favourite Memories',
  'Adventures Together',
  'Little Things',
  'More Memories',
]

const CHUNK_SIZE = 7

function chunkPhotos<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size))
  return chunks
}

interface LightboxState {
  index: number
  autoPlay: boolean
}

export default function Home({ profile, onSwitchProfile }: HomeProps) {
  const cards = profile.photos.map(p => ({ id: p.id, title: p.id, image: p.url }))
  const rows = chunkPhotos(cards, CHUNK_SIZE)
  const allImages = profile.photos.map(p => p.url)

  const [lightbox, setLightbox] = useState<LightboxState | null>(null)

  const openAt = (index: number, autoPlay = false) => setLightbox({ index, autoPlay })
  const handleGoto = (index: number) => setLightbox(prev => prev ? { ...prev, index } : null)

  return (
    <div className="home">
      <Navbar
        avatarSrc={profile.coverUrl ?? ''}
        avatarName={profile.label}
        onSwitchProfile={onSwitchProfile}
      />
      <Hero
        backgroundImage={profile.coverUrl}
        monthLabel={profile.label}
        onPlay={() => openAt(0, true)}
      />
      <div className="home-rows">
        {cards.length > 0 ? (
          rows.map((chunk, rowIdx) => (
            <ContentRow
              key={rowIdx}
              title={ROW_TITLES[rowIdx] ?? `More Memories ${rowIdx + 1}`}
              cards={chunk}
              onCardClick={localIdx => openAt(rowIdx * CHUNK_SIZE + localIdx)}
            />
          ))
        ) : (
          <div className="empty-month">
            <p className="empty-month-title">{profile.label}</p>
            <p className="empty-month-sub">
              Upload photos from the Manage Profiles page to see them here.
            </p>
          </div>
        )}
      </div>

      {lightbox !== null && (
        <Lightbox
          images={allImages}
          index={lightbox.index}
          autoPlay={lightbox.autoPlay}
          onClose={() => setLightbox(null)}
          onGoto={handleGoto}
        />
      )}
    </div>
  )
}
