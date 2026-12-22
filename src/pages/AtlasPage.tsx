import { useMemo, useState } from 'react'
import DinoCard from '../components/dino/DinoCard'
import DinoModal from '../components/dino/DinoModal'
import FavoritesSidebar from '../components/layout/FavoritesSidebar'
import EmptyState from '../components/ui/EmptyState'
import FilterBar from '../components/ui/FilterBar'
import SearchBar from '../components/ui/SearchBar'
import Skeleton from '../components/ui/Skeleton'
import { useDinoCatalog } from '../hooks/useDinoCatalog'
import { useFilters } from '../hooks/useFilters'
import { filterDinosaurs, paginate, sortDinosaurs } from '../lib/filters'
import type { EnrichedDinosaur } from '../lib/types'

const PAGE_SIZE = 24

export default function AtlasPage() {
  const { dinosaurs, isLoading, isError, error, maps, refetch } = useDinoCatalog()
  const { filters, setFilters, setSearch, setDietId, setPeriodId, setPage, clearFilters } =
    useFilters()
  const [selectedDino, setSelectedDino] = useState<EnrichedDinosaur | null>(null)
  const [sidebarExpanded, setSidebarExpanded] = useState(true)

  const diets = useMemo(() => Array.from(maps.dietsMap.values()), [maps.dietsMap])
  const periods = useMemo(() => Array.from(maps.periodsMap.values()), [maps.periodsMap])

  const filtered = useMemo(() => filterDinosaurs(dinosaurs, filters), [dinosaurs, filters])
  const sorted = useMemo(
    () => sortDinosaurs(filtered, filters.sort, filters.order),
    [filtered, filters.sort, filters.order]
  )
  const pagination = useMemo(() => paginate(sorted, filters.page, PAGE_SIZE), [sorted, filters.page])

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.dietId !== null ||
    filters.periodId !== null ||
    filters.sort !== 'name' ||
    filters.order !== 'asc'

  const totalLabel = pagination.total === 1 ? 'dinossauro encontrado' : 'dinossauros encontrados'

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10">
      <FavoritesSidebar
        defaultExpanded
        expanded={sidebarExpanded}
        onExpandedChange={setSidebarExpanded}
      />

      <div
        className={`transition-[margin] duration-300 ${
          sidebarExpanded ? 'md:ml-72' : 'md:ml-16'
        }`}
      >
      <header className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">DinoAtlas</h1>
        <p className="text-sm text-paper-soft" aria-live="polite">
          {isLoading
            ? 'Carregando acervo…'
            : isError
              ? 'Falha ao carregar acervo'
              : `${pagination.total} ${totalLabel}`}
        </p>
      </header>

      <div className="mb-5 space-y-3">
        <SearchBar value={filters.search} onChange={setSearch} />
        <FilterBar
          diets={diets}
          periods={periods}
          selectedDiet={filters.dietId}
          selectedPeriod={filters.periodId}
          search={filters.search}
          sort={filters.sort}
          order={filters.order}
          totalResults={isLoading || isError ? undefined : pagination.total}
          onDietChange={setDietId}
          onPeriodChange={setPeriodId}
          onSortChange={(sort, order) => setFilters({ sort, order })}
          onClear={clearFilters}
        />
      </div>

      {isLoading && (
        <div
          role="status"
          aria-busy="true"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <span className="sr-only">Carregando dinossauros…</span>
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="rounded-atlas border border-ink-border bg-ink-card p-4">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-16" />
              </div>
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
        <EmptyState
          title="Erro ao carregar dinossauros"
          description={error?.message ?? 'Erro inesperado ao consultar a DinoAtlas API.'}
          action={
            <button
              type="button"
              onClick={refetch}
              className="rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
            >
              Tentar novamente
            </button>
          }
        />
      )}

      {!isLoading && !isError && pagination.total === 0 && (
        <EmptyState
          title="Nenhum dinossauro encontrado"
          description="Tente ajustar os filtros ou busca."
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
              >
                Limpar filtros
              </button>
            ) : undefined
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
      </div>
    </section>
  )
}
