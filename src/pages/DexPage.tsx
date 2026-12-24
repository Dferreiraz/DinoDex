import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import DinoDimensions from '../components/dino/DinoDimensions'
import DinoHabitat from '../components/dino/DinoHabitat'
import DinoImage from '../components/dino/DinoImage'
import DinoInfo from '../components/dino/DinoInfo'
import DinoTaxonomy from '../components/dino/DinoTaxonomy'
import FavoriteButton from '../components/dino/FavoriteButton'
import FavoritesSidebar from '../components/layout/FavoritesSidebar'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'
import Skeleton from '../components/ui/Skeleton'
import Tabs from '../components/ui/Tabs'
import { useDinoCatalog } from '../hooks/useDinoCatalog'
import { ApiRequestError } from '../lib/api'
import { filterDinosaurs } from '../lib/filters'
import { enrichDinosaur } from '../lib/lookups'
import { dinosaurQueryOptions } from '../lib/queries'
import { formatMeasurement, normalizeText } from '../lib/utils'
import NotFoundPage from './NotFoundPage'

/**
 * Decisão de layout: no Dex o FavoritesSidebar é SOBREPOSTO e começa colapsado
 * (defaultExpanded={false}), em vez de empurrar o conteúdo. Isso preserva a
 * proporção do visor duplo da Pokédex; no Atlas o sidebar empurra o grid.
 */
function ScannerSkeleton() {
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10" aria-busy="true">
      <Skeleton className="mb-6 h-5 w-40" />
      <div className="grid gap-4 xl:grid-cols-2">
        <Skeleton className="h-[520px] w-full" />
        <Skeleton className="h-[520px] w-full" />
      </div>
    </section>
  )
}

export default function DexPage() {
  const { id: idParam } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchFeedback, setSearchFeedback] = useState('')

  const legacyId = searchParams.get('dino')
  const id = Number(idParam)
  const isValidId = Number.isInteger(id) && id > 0
  const isBaseRoute = !idParam && !legacyId

  useEffect(() => {
    if (legacyId) navigate(`/dex/${legacyId}`, { replace: true })
  }, [legacyId, navigate])

  const {
    dinosaurs,
    maps,
    isLoading: isCatalogLoading,
  } = useDinoCatalog()

  const catalogDino = useMemo(
    () => dinosaurs.find((dino) => dino.id === id),
    [dinosaurs, id]
  )

  const dinosaurQuery = useQuery({
    ...dinosaurQueryOptions(id),
    enabled: isValidId && !catalogDino && !isCatalogLoading,
    placeholderData: catalogDino
      ? { success: true as const, data: catalogDino }
      : undefined,
  })

  // /dex sem id: vai para o primeiro espécime do catálogo (ou 1 como fallback).
  useEffect(() => {
    if (!isBaseRoute) return

    if (dinosaurs.length > 0) {
      navigate(`/dex/${dinosaurs[0].id}`, { replace: true })
    } else if (!isCatalogLoading) {
      navigate('/dex/1', { replace: true })
    }
  }, [isBaseRoute, dinosaurs, isCatalogLoading, navigate])

  const rawDino = dinosaurQuery.data?.data ?? catalogDino
  const currentDino = useMemo(
    () => (rawDino ? enrichDinosaur(rawDino, maps) : undefined),
    [rawDino, maps]
  )
  const currentDinoId = currentDino?.id

  const ids = useMemo(
    () => dinosaurs.map((dino) => dino.id).sort((a, b) => a - b),
    [dinosaurs]
  )
  const currentIndex = currentDinoId !== undefined ? ids.indexOf(currentDinoId) : -1
  const safeIndex = currentIndex >= 0 ? currentIndex : 0
  const nextId = ids.length > 0 ? ids[(safeIndex + 1) % ids.length] : null
  const prevId = ids.length > 0 ? ids[(safeIndex - 1 + ids.length) % ids.length] : null

  // Foco no título ao trocar de espécime (leitor de tela anuncia a mudança).
  useEffect(() => {
    if (currentDinoId !== undefined) titleRef.current?.focus()
  }, [currentDinoId])

  // Atalhos: setas navegam entre espécimes, exceto dentro de abas/formulários.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('[role="tablist"], input, select, textarea, [contenteditable="true"]')) {
        return
      }

      if (event.key === 'ArrowLeft' && prevId !== null) {
        event.preventDefault()
        navigate(`/dex/${prevId}`)
      } else if (event.key === 'ArrowRight' && nextId !== null) {
        event.preventDefault()
        navigate(`/dex/${nextId}`)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [navigate, nextId, prevId])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const raw = searchTerm.trim()
    if (!raw) return

    const term = normalizeText(raw).replace(/^#/, '')

    if (/^\d+$/.test(term)) {
      setSearchFeedback('')
      navigate(`/dex/${Number(term)}`)
      return
    }

    const [found] = filterDinosaurs(dinosaurs, {
      search: raw,
      dietId: null,
      periodId: null,
    })

    if (found) {
      setSearchFeedback('')
      navigate(`/dex/${found.id}`)
    } else {
      setSearchFeedback(`Espécime "${raw}" não encontrado`)
    }
  }

  if (legacyId) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-16 text-sm text-paper-soft">
        Redirecionando para /dex/{legacyId}…
      </section>
    )
  }

  if (isBaseRoute) return <ScannerSkeleton />

  if (!isValidId) return <NotFoundPage />

  if ((isCatalogLoading && !catalogDino) || dinosaurQuery.isLoading) return <ScannerSkeleton />

  if (dinosaurQuery.error instanceof ApiRequestError && dinosaurQuery.error.status === 404) {
    return <NotFoundPage />
  }

  if (dinosaurQuery.isError) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-16">
        <EmptyState
          title="Erro ao carregar dinossauro"
          description={dinosaurQuery.error?.message ?? 'Erro inesperado ao consultar a API.'}
          action={
            <button
              type="button"
              onClick={() => dinosaurQuery.refetch()}
              className="rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
            >
              Tentar novamente
            </button>
          }
        />
      </section>
    )
  }

  if (!currentDino) return <NotFoundPage />

  const displayNumber = `#${String(currentDino.id).padStart(3, '0')}`
  const tabs = [
    { id: 'info', label: 'Info', content: <DinoInfo dinosaur={currentDino} /> },
    { id: 'dimensions', label: 'Dimensões', content: <DinoDimensions dinosaur={currentDino} /> },
    { id: 'taxonomy', label: 'Taxonomia', content: <DinoTaxonomy dinosaur={currentDino} /> },
    { id: 'habitat', label: 'Habitat', content: <DinoHabitat dinosaur={currentDino} /> },
  ]
  const quickStats = [
    { label: 'Comprimento', value: formatMeasurement(currentDino.length, 'm') },
    { label: 'Peso', value: formatMeasurement(currentDino.weight, 'kg') },
    { label: 'Período', value: currentDino.period?.name ?? '--' },
  ]

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10">
      <FavoritesSidebar defaultExpanded={false} />

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/atlas"
            className="text-sm font-medium text-paper-soft transition-colors hover:text-brand"
          >
            ← Voltar ao Atlas
          </Link>
          <span className="font-mono text-xs uppercase tracking-widest text-fossil">
            DinoDex Scanner
          </span>
        </div>

        <form role="search" onSubmit={handleSearch} className="flex w-full gap-2 lg:max-w-md">
          <label htmlFor="dex-search" className="sr-only">
            Buscar dinossauro por nome ou número
          </label>
          <input
            id="dex-search"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar por nome ou número (ex.: 001, #001, T-Rex)"
            className="w-full rounded-atlas-sm border border-ink-border bg-ink-card px-3.5 py-2 text-sm text-paper placeholder:text-paper-soft/60 focus:border-brand focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
          >
            Buscar
          </button>
        </form>
      </div>

      {searchFeedback && (
        <p role="status" className="mb-4 text-sm text-brand-light">
          {searchFeedback}
        </p>
      )}

      <div className="rounded-atlas border-2 border-ink-border bg-ink-card p-3 shadow-card sm:p-5">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_14px_1fr] xl:items-stretch xl:gap-3">
          {/* Painel esquerdo */}
          <section
            aria-label="Tela principal da DinoDex"
            className="flex flex-col rounded-atlas border border-ink-border bg-ink-alt p-4 sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-ink-border pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border-4 border-paper/80 bg-brand shadow-inner">
                  <div className="h-3 w-3 -translate-x-1 -translate-y-1 rounded-full bg-brand-light" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full border border-black/40 bg-brand-dark" />
                  <span className="h-3 w-3 rounded-full border border-black/40 bg-brand-light" />
                  <span className="h-3 w-3 rounded-full border border-black/40 bg-fossil" />
                </div>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-fossil">
                DinoDex MK-I
              </span>
            </div>

            <div className="flex flex-1 flex-col rounded-atlas border-4 border-ink-border bg-paper p-4 text-ink">
              <div className="flex items-center justify-between font-mono text-xs font-bold uppercase text-moss">
                <span>{displayNumber}</span>
                <span>{currentDino.period?.name ?? 'Era -'}</span>
              </div>

              <div className="mb-3 mt-1 flex items-center gap-2">
                <h1
                  ref={titleRef}
                  tabIndex={-1}
                  aria-live="polite"
                  className="truncate font-display text-2xl font-semibold text-ink focus:outline-none sm:text-3xl"
                >
                  {currentDino.name}
                </h1>
                <FavoriteButton
                  id={currentDino.id}
                  className="shrink-0 border border-ink/20 bg-ink/5 p-1.5 text-ink"
                />
              </div>

              <DinoImage dinosaur={currentDino} />

              <div className="my-3 flex flex-wrap items-center gap-2">
                {currentDino.diet && <Badge variant="brand">{currentDino.diet.name}</Badge>}
                {currentDino.period && <Badge variant="fossil">{currentDino.period.name}</Badge>}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {quickStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-atlas-sm border border-ink/15 bg-ink/5 px-2 py-2 text-center"
                  >
                    <span className="block font-mono text-[10px] uppercase text-moss">
                      {stat.label}
                    </span>
                    <strong className="block truncate font-mono text-sm font-bold text-ink">
                      {stat.value}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => prevId !== null && navigate(`/dex/${prevId}`)}
                  disabled={prevId === null}
                  aria-label="Dinossauro anterior"
                  className="rounded-atlas-sm bg-ink px-3 py-2.5 font-mono text-xs font-bold uppercase text-paper transition-colors enabled:hover:bg-moss disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ◄ Anterior
                </button>
                <button
                  type="button"
                  onClick={() => nextId !== null && navigate(`/dex/${nextId}`)}
                  disabled={nextId === null}
                  aria-label="Dinossauro próximo"
                  className="rounded-atlas-sm bg-ink px-3 py-2.5 font-mono text-xs font-bold uppercase text-paper transition-colors enabled:hover:bg-moss disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Próximo ►
                </button>
              </div>
            </div>
          </section>

          {/* Dobradiça */}
          <div
            aria-hidden="true"
            className="hidden flex-col items-center justify-between rounded-full border border-ink-border bg-ink-alt py-6 xl:flex"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-ink-border" />
            <span className="my-3 w-1 flex-1 rounded-full bg-ink-border/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-border" />
          </div>

          {/* Painel direito */}
          <section
            aria-label="Painel de controle da DinoDex"
            className="flex flex-col gap-4 rounded-atlas border border-ink-border bg-ink-alt p-4 sm:p-5"
          >
            <div className="flex items-center gap-3 rounded-atlas-sm border border-ink-border bg-ink px-3.5 py-2.5">
              <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-fossil" />
              <p className="flex-1 truncate font-mono text-xs text-fossil">
                {displayNumber} {currentDino.name} // dados carregados
              </p>
            </div>

            <Tabs
              tabs={tabs}
              ariaLabel="Informações do dinossauro"
              className="flex flex-1 flex-col"
              panelClassName="mt-4 flex-1 rounded-atlas border border-ink/20 bg-paper p-4 text-ink shadow-sm focus:outline-none sm:p-5"
            />
          </section>
        </div>
      </div>

      <p className="mt-4 text-center font-mono text-[11px] text-paper-soft">
        {currentIndex >= 0 ? currentIndex + 1 : '?'} / {ids.length || '?'} espécimes no acervo
      </p>
    </section>
  )
}
