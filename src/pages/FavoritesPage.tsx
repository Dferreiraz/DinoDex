import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DinoCard from '../components/dino/DinoCard'
import DinoModal from '../components/dino/DinoModal'
import EmptyState from '../components/ui/EmptyState'
import Skeleton from '../components/ui/Skeleton'
import { useDinoCatalog } from '../hooks/useDinoCatalog'
import { useFavorites } from '../hooks/useFavorites'
import type { EnrichedDinosaur } from '../lib/types'

export default function FavoritesPage() {
  const { dinosaurs, isLoading, isError, error, refetch } = useDinoCatalog()
  const { favorites } = useFavorites()
  const [selectedDino, setSelectedDino] = useState<EnrichedDinosaur | null>(null)

  const favoriteSet = useMemo(() => new Set(favorites), [favorites])
  const favoriteDinos = useMemo(
    () => dinosaurs.filter((dino) => favoriteSet.has(dino.id)),
    [dinosaurs, favoriteSet]
  )
  const countLabel =
    favoriteDinos.length === 1 ? '1 espécie' : `${favoriteDinos.length} espécies`

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10">
      <header className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Meus Favoritos
        </h1>
        <p className="text-sm text-paper-soft" aria-live="polite">
          {countLabel}
        </p>
      </header>

      {isLoading && (
        <div
          role="status"
          aria-busy="true"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <span className="sr-only">Carregando favoritos…</span>
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="rounded-atlas border border-ink-border bg-ink-card p-4">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="my-3 h-40 w-full" />
              <Skeleton className="h-6 w-2/3" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && isError && (
        <EmptyState
          title="Erro ao carregar favoritos"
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

      {!isLoading && !isError && favoriteDinos.length === 0 && (
        <EmptyState
          title="Nenhum favorito ainda"
          description="Toque no coração de um dinossauro para guardá-lo aqui."
          action={
            <Link
              to="/atlas"
              className="rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
            >
              Explorar o Atlas
            </Link>
          }
        />
      )}

      {!isLoading && !isError && favoriteDinos.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favoriteDinos.map((dino) => (
            <DinoCard key={dino.id} dinosaur={dino} onClick={() => setSelectedDino(dino)} />
          ))}
        </div>
      )}

      <DinoModal dinosaur={selectedDino} onClose={() => setSelectedDino(null)} />
    </section>
  )
}
