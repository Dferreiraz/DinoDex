// Contrato da API DinoAtlas v2.5.0 — ver docs/api-contract.md

// ---- Envelope ----
export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ListResponse<T> {
  success: true
  data: T[]
  meta: PaginationMeta
}

export interface ItemResponse<T> {
  success: true
  data: T
}

export interface ApiError {
  success: false
  message: string
}

// ---- Dinossauro ----
export interface Dinosaur {
  id: number
  name: string
  scientificName: string
  meaning: string
  classificationId: number
  cladeId: number
  familyId: number
  periodId: number
  epochId: number
  dietId: number
  habitatId: number
  /** Array de IDs de formação geológica. */
  formationId: number[]
  /** ATENÇÃO: escalar (um único ID), diferente de countryId/formationId. */
  continentId: number
  /** Array de IDs de países. */
  countryId: number[]
  discoveryId: number
  museumId: number
  imageId: number
  length: number
  height: number
  weight: number
  estimatedSpeed: number
  species: string
  genus: string
  status: string
  description: string
  characteristics: string[]
  curiosities: string[]
  sources: string[]
  /** URL Cloudinary da imagem completa. */
  imagem: string
  /** URL Cloudinary do thumbnail (400x300). */
  thumbnail: string
  imageAuthor: string
  imageLicense: string
}

// ---- Lookups ----
export interface Diet {
  id: number
  name: string
  description: string
}

export interface Family {
  id: number
  name: string
  description: string
}

export interface Clade {
  id: number
  name: string
  description: string
}

export interface Habitat {
  id: number
  name: string
  description: string
}

export interface Period {
  id: number
  name: string
  startMillionYears: number
  endMillionYears: number
  description: string
}

export interface Epoch {
  id: number
  name: string
  periodId: number
  description: string
}

export interface Classification {
  id: number
  name: string
  description: string
}

export interface Continent {
  id: number
  name: string
  code: string
  description: string
}

// ---- ViewModel enriquecido ----
export interface EnrichedDinosaur extends Dinosaur {
  diet: Diet | null
  period: Period | null
  family: Family | null
  clade: Clade | null
  habitat: Habitat | null
  epoch: Epoch | null
  classification: Classification | null
  continent: Continent | null
}
