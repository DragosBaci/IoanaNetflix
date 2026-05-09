import { useState } from 'react'
import Navbar from '../../components/Navbar/Navbar'
import Hero from '../../components/Hero/Hero'
import ContentRow from '../../components/ContentRow/ContentRow'
import Lightbox from '../../components/Lightbox/Lightbox'
import { getMonth, buildPhotoCards, getCoverImage } from '../../config/months'
import './Home.css'

interface HomeProps {
  profileId: string
  avatarSrc: string
  avatarName: string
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

export default function Home({ profileId, avatarSrc, avatarName, onSwitchProfile }: HomeProps) {
  const month = getMonth(profileId)
  const photos = month ? buildPhotoCards(month) : []
  const heroImage = month ? getCoverImage(month) : undefined
  const rows = chunkPhotos(photos, CHUNK_SIZE)
  const allImages = photos.map(p => p.image)

  const [lightbox, setLightbox] = useState<LightboxState | null>(null)

  const openAt = (index: number, autoPlay = false) => setLightbox({ index, autoPlay })
  const handleGoto = (index: number) => setLightbox(prev => prev ? { ...prev, index } : null)

  return (
    <div className="home">
      <Navbar avatarSrc={avatarSrc} avatarName={avatarName} onSwitchProfile={onSwitchProfile} />
      <Hero
        backgroundImage={heroImage}
        monthLabel={month?.label}
        onPlay={() => openAt(0, true)}
      />
      <div className="home-rows">
        {photos.length > 0 ? (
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
            <p className="empty-month-title">{month?.label ?? 'This month'}</p>
            <p className="empty-month-sub">
              Drop your photos into <code>public/{month?.folder}/</code> and they'll appear here.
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
