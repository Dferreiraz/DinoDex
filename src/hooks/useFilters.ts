import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { DinoSortField, SortOrder } from '../lib/filters'

export interface DinoFilters {
  search: string
  dietId: number | null
  periodId: number | null
  sort: DinoSortField
  order: SortOrder
  page: number
}

const SORT_FIELDS: DinoSortField[] = ['id', 'name', 'length', 'weight', 'height', 'estimatedSpeed']

const parseNumber = (value: string | null): number | null => {
  if (value === null) return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const parseSort = (value: string | null): DinoSortField =>
  SORT_FIELDS.includes(value as DinoSortField) ? (value as DinoSortField) : 'name'

const parseOrder = (value: string | null): SortOrder => (value === 'desc' ? 'desc' : 'asc')

const parsePage = (value: string | null): number => {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1
}

export const useFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo<DinoFilters>(
    () => ({
      search: searchParams.get('search') ?? '',
      dietId: parseNumber(searchParams.get('dietId')),
      periodId: parseNumber(searchParams.get('periodId')),
      sort: parseSort(searchParams.get('sort')),
      order: parseOrder(searchParams.get('order')),
      page: parsePage(searchParams.get('page')),
    }),
    [searchParams]
  )

  const setFilters = (patch: Partial<DinoFilters>) => {
    const next = new URLSearchParams(searchParams)

    Object.entries(patch).forEach(([key, value]) => {
      const isDefault =
        value === undefined ||
        value === null ||
        value === '' ||
        (key === 'sort' && value === 'name') ||
        (key === 'order' && value === 'asc') ||
        (key === 'page' && value === 1)

      if (isDefault) {
        next.delete(key)
      } else {
        next.set(key, String(value))
      }
    })

    // Qualquer mudança que não seja de página volta para a primeira.
    if (!('page' in patch)) next.delete('page')

    setSearchParams(next, { replace: true })
  }

  const clearFilters = () => setSearchParams(new URLSearchParams(), { replace: true })

  return {
    filters,
    setFilters,
    setSearch: (search: string) => setFilters({ search }),
    setDietId: (dietId: number | null) => setFilters({ dietId }),
    setPeriodId: (periodId: number | null) => setFilters({ periodId }),
    setSort: (sort: DinoSortField) => setFilters({ sort }),
    setOrder: (order: SortOrder) => setFilters({ order }),
    setPage: (page: number) => setFilters({ page }),
    clearFilters,
  }
}
