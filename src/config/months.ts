export interface MonthConfig {
  profileId: string
  label: string
  folder: string
  photoCount: number
  coverPhotoIndex: number  // 0-based index of the photo used as the hero background
}

export const months: MonthConfig[] = [
  { profileId: '1month',  label: 'Month 1', folder: 'month1', photoCount: 27, coverPhotoIndex: 10 },
  { profileId: '2months', label: 'Month 2', folder: 'month2', photoCount: 47, coverPhotoIndex: 0 },
  { profileId: '3months', label: 'Month 3', folder: 'month3', photoCount: 0,  coverPhotoIndex: 0 },
  { profileId: '4months', label: 'Month 4', folder: 'month4', photoCount: 0,  coverPhotoIndex: 0 },
]

export function getMonth(profileId: string): MonthConfig | undefined {
  return months.find(m => m.profileId === profileId)
}

export function buildPhotoCards(config: MonthConfig) {
  if (config.photoCount === 0) return []
  return Array.from({ length: config.photoCount }, (_, i) => ({
    id: `${config.folder}-${i + 1}`,
    title: `${config.label} · ${i + 1}`,
    image: `/${config.folder}/${config.folder}-${i + 1}.jpg`,
  }))
}

export function getCoverImage(config: MonthConfig): string | undefined {
  if (config.photoCount === 0) return undefined
  const idx = Math.min(config.coverPhotoIndex, config.photoCount - 1)
  return `/${config.folder}/${config.folder}-${idx + 1}.jpg`
}
