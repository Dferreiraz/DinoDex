import type { Diet, Period } from '../../lib/types'

interface FilterBarProps {
  diets: Diet[]
  periods: Period[]
  selectedDiet?: number | null
  selectedPeriod?: number | null
  onDietChange?: (dietId: number | null) => void
  onPeriodChange?: (periodId: number | null) => void
  onClear?: () => void
}

const selectClass =
  'rounded-atlas-sm border border-ink-border bg-ink-card px-3 py-2 text-sm text-paper focus:border-brand focus:outline-none'

export default function FilterBar({
  diets,
  periods,
  selectedDiet = null,
  selectedPeriod = null,
  onDietChange,
  onPeriodChange,
  onClear,
}: FilterBarProps) {
  const hasFilters = selectedDiet !== null || selectedPeriod !== null

  return (
    <div className="flex flex-wrap items-center gap-3">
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

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="rounded-atlas-sm border border-ink-border px-3 py-2 text-xs font-medium text-paper-soft transition-colors hover:border-brand hover:text-paper"
        >
          Limpar filtros
        </button>
      )}
    </div>
  )
}
