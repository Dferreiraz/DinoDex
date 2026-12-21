import type { EnrichedDinosaur } from './types'
import { normalizeText } from './utils'

export type DinoSortField = 'name' | 'length' | 'weight' | 'height' | 'estimatedSpeed'
export type SortOrder = 'asc' | 'desc'

export interface DinoFilterState {
  search: string
  dietId: number | null
  periodId: number | null
  sort?: DinoSortField
  order?: SortOrder
}

const SEARCHABLE_FIELDS: (keyof EnrichedDinosaur)[] = ['name', 'scientificName', 'genus', 'species']

export const filterDinosaurs = (
  dinosaurs: EnrichedDinosaur[],
  { search, dietId, periodId }: DinoFilterState
): EnrichedDinosaur[] => {
  const term = normalizeText(search)

  return dinosaurs.filter((dino) => {
    if (dietId !== null && dino.dietId !== dietId) return false
    if (periodId !== null && dino.periodId !== periodId) return false
    if (!term) return true

    return SEARCHABLE_FIELDS.some((field) => normalizeText(String(dino[field] ?? '')).includes(term))
  })
}

export const sortDinosaurs = (
  dinosaurs: EnrichedDinosaur[],
  sort: DinoSortField = 'name',
  order: SortOrder = 'asc'
): EnrichedDinosaur[] => {
  const direction = order === 'asc' ? 1 : -1

  return [...dinosaurs].sort((a, b) => {
    if (sort === 'name') {
      return a.name.localeCompare(b.name, 'pt-BR') * direction
    }

    return ((a[sort] as number) - (b[sort] as number)) * direction
  })
}

export interface Pagination<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export const paginate = <T>(items: T[], page: number, pageSize: number): Pagination<T> => {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize

  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    pageSize,
    total: items.length,
    totalPages,
  }
}
