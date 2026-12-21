import { useMemo, useState } from 'react'
import DinoCard from '../components/dino/DinoCard'
import DinoModal from '../components/dino/DinoModal'
import EmptyState from '../components/ui/EmptyState'
import FilterBar from '../components/ui/FilterBar'
import SearchBar from '../components/ui/SearchBar'
import Skeleton from '../components/ui/Skeleton'
import { useDinoCatalog } from '../hooks/useDinoCatalog'
import { useFilters } from '../hooks/useFilters'
import {
  filterDinosaurs,
  paginate,
  sortDinosaurs,
  type DinoSortField,
  type SortOrder,
} from '../lib/filters'
import type { EnrichedDinosaur } from '../lib/types'

const PAGE_SIZE = 24

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: 'name:asc', label: 'Nome (A–Z)' },
  { value: 'name:desc', label: 'Nome (Z–A)' },
  { value: 'length:desc', label: 'Comprimento (maior)' },
  { value: 'weight:desc', label: 'Peso (maior)' },
  { value: 'height:desc', label: 'Altura (maior)' },
  { value: 'estimatedSpeed:desc', label: 'Velocidade (maior)' },
]

export default function AtlasPage() {
  const { dinosaurs, isLoading, isError, error, maps, refetch } = useDinoCatalog()
  const { filters, setFilters, setSearch, setDietId, setPeriodId, setPage, clearFilters } =
    useFilters()
  const [selectedDino, setSelectedDino] = useState<EnrichedDinosaur | null>(null)

  const diets = useMemo(() => Array.from(maps.dietsMap.values()), [maps.dietsMap])
  const periods = useMemo(() => Array.from(maps.periodsMap.values()), [maps.periodsMap])

  const filtered = useMemo(() => filterDinosaurs(dinosaurs, filters), [dinosaurs, filters])
  const sorted = useMemo(
    () => sortDinosaurs(filtered, filters.sort, filters.order),
    [filtered, filters.sort, filters.order]
  )
  const pagination = useMemo(
    () => paginate(sorted, filters.page, PAGE_SIZE),
    [sorted, filters.page]
  )

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          DinoAtlas
        </h1>
        <p className="mt-1 text-sm text-paper-soft">
          Catálogo completo de espécies da DinoAtlas API.
        </p>
      </header>

      <div className="mb-5 space-y-3">
        <SearchBar value={filters.search} onChange={setSearch} />
        <FilterBar
          diets={diets}
          periods={periods}
          selectedDiet={filters.dietId}
          selectedPeriod={filters.periodId}
          onDietChange={setDietId}
          onPeriodChange={setPeriodId}
          onClear={clearFilters}
        />
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ink-border pb-3 text-xs font-mono text-fossil">
        <p aria-live="polite">
          {isLoading ? 'Carregando…' : `${pagination.total} dinossauro(s)`}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="sort-dinos" className="uppercase">
            Ordenar
          </label>
          <select
            id="sort-dinos"
            aria-label="Ordenar dinossauros"
            value={`${filters.sort}:${filters.order}`}
            onChange={(event) => {
              const [sort, order] = event.target.value.split(':') as [DinoSortField, SortOrder]
              setFilters({ sort, order })
            }}
            className="rounded-atlas-sm border border-ink-border bg-ink-card px-3 py-1.5 text-xs text-paper focus:border-brand focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && (
        <div
          aria-label="Carregando dinossauros"
          aria-busy="true"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="rounded-atlas border border-ink-border bg-ink-card p-4"
            >
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="my-3 h-40 w-full" />
              <Skeleton className="h-6 w-2/3" />
              <div className="mt-2 flex gap-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-20" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && isError && (
        <div
          role="alert"
          className="rounded-atlas border border-ink-border bg-ink-card p-8 text-center"
        >
          <p className="font-display text-xl text-paper">Não foi possível carregar o catálogo</p>
          <p className="mt-2 text-sm text-paper-soft">
            {error?.message ?? 'Erro inesperado ao consultar a DinoAtlas API.'}
          </p>
          <button
            type="button"
            onClick={refetch}
            className="mt-5 rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!isLoading && !isError && pagination.total === 0 && (
        <EmptyState
          title="Nenhum dinossauro encontrado"
          description="Tente buscar por outro nome ou limpar os filtros selecionados."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
            >
              Limpar filtros
            </button>
          }
        />
      )}

      {!isLoading && !isError && pagination.total > 0 && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pagination.items.map((dino) => (
              <DinoCard key={dino.id} dinosaur={dino} onClick={() => setSelectedDino(dino)} />
            ))}
          </div>

          <nav
            aria-label="Paginação do catálogo"
            className="mt-8 flex items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={() => setPage(pagination.page - 1)}
              disabled={pagination.page <= 1}
              aria-label="Página anterior"
              className="rounded-atlas-sm border border-ink-border px-4 py-2 text-sm text-paper transition-colors enabled:hover:border-brand disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Anterior
            </button>
            <span className="font-mono text-xs text-paper-soft" aria-live="polite">
              Página {pagination.page} de {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              aria-label="Próxima página"
              className="rounded-atlas-sm border border-ink-border px-4 py-2 text-sm text-paper transition-colors enabled:hover:border-brand disabled:cursor-not-allowed disabled:opacity-40"
            >
              Próxima →
            </button>
          </nav>
        </>
      )}

      <DinoModal dinosaur={selectedDino} onClose={() => setSelectedDino(null)} />
    </section>
  )
}
