import type { DinoSortField, SortOrder } from '../../lib/filters'
import type { Diet, Period } from '../../lib/types'

interface FilterBarProps {
  diets: Diet[]
  periods: Period[]
  selectedDiet?: number | null
  selectedPeriod?: number | null
  search?: string
  sort?: DinoSortField
  order?: SortOrder
  totalResults?: number
  onDietChange?: (dietId: number | null) => void
  onPeriodChange?: (periodId: number | null) => void
  onSortChange?: (sort: DinoSortField, order: SortOrder) => void
  onClear?: () => void
}

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: 'id:asc', label: 'Numeração (#001 → #100)' },
  { value: 'id:desc', label: 'Numeração (#100 → #001)' },
  { value: 'name:asc', label: 'Nome (A-Z)' },
  { value: 'name:desc', label: 'Nome (Z-A)' },
  { value: 'length:desc', label: 'Comprimento (maior→menor)' },
  { value: 'length:asc', label: 'Comprimento (menor→maior)' },
  { value: 'weight:desc', label: 'Peso (maior→menor)' },
  { value: 'weight:asc', label: 'Peso (menor→maior)' },
  { value: 'height:desc', label: 'Altura (maior→menor)' },
  { value: 'height:asc', label: 'Altura (menor→maior)' },
  { value: 'estimatedSpeed:desc', label: 'Velocidade (maior→menor)' },
  { value: 'estimatedSpeed:asc', label: 'Velocidade (menor→maior)' },
]

const selectClass =
  'rounded-atlas-sm border border-ink-border bg-ink-card px-3 py-2 text-sm text-paper focus:border-brand focus:outline-none'

export default function FilterBar({
  diets,
  periods,
  selectedDiet = null,
  selectedPeriod = null,
  search = '',
  sort = 'name',
  order = 'asc',
  totalResults,
  onDietChange,
  onPeriodChange,
  onSortChange,
  onClear,
}: FilterBarProps) {
  const hasFilters =
    search.trim() !== '' ||
    selectedDiet !== null ||
    selectedPeriod !== null ||
    sort !== 'name' ||
    order !== 'asc'

  const totalLabel = totalResults === 1 ? 'dinossauro encontrado' : 'dinossauros encontrados'

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div aria-live="polite" className="sr-only">
        {totalResults !== undefined ? `${totalResults} ${totalLabel}` : ''}
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="filter-diet" className="font-mono text-xs uppercase text-fossil">
          Dieta
        </label>
        <select
          id="filter-diet"
          aria-label="Filtrar por dieta"
          className={selectClass}
          value={selectedDiet ?? ''}
          onChange={(event) =>
            onDietChange?.(event.target.value === '' ? null : Number(event.target.value))
          }
        >
          <option value="">Todos</option>
          {diets.map((diet) => (
            <option key={diet.id} value={diet.id}>
              {diet.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="filter-period" className="font-mono text-xs uppercase text-fossil">
          Período
        </label>
        <select
          id="filter-period"
          aria-label="Filtrar por período geológico"
          className={selectClass}
          value={selectedPeriod ?? ''}
          onChange={(event) =>
            onPeriodChange?.(event.target.value === '' ? null : Number(event.target.value))
          }
        >
          <option value="">Todos</option>
          {periods.map((period) => (
            <option key={period.id} value={period.id}>
              {period.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="sort-dinos" className="font-mono text-xs uppercase text-fossil">
          Ordenar
        </label>
        <select
          id="sort-dinos"
          aria-label="Ordenar por"
          className={selectClass}
          value={`${sort}:${order}`}
          onChange={(event) => {
            const [nextSort, nextOrder] = event.target.value.split(':') as [
              DinoSortField,
              SortOrder,
            ]
            onSortChange?.(nextSort, nextOrder)
          }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 rounded-atlas-sm border border-ink-border px-3 py-2 text-xs font-medium text-paper-soft transition-colors hover:border-brand hover:text-paper"
        >
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
          Limpar
        </button>
      )}
    </div>
  )
}
