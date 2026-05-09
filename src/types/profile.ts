export interface Photo {
  id: string
  url: string
}

export interface ProfileConfig {
  id: string
  label: string
  color: string
  locked: boolean
  coverUrl?: string
  photos: Photo[]
}

export interface ProfilesConfig {
  profiles: ProfileConfig[]
}
