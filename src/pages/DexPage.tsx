import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import DinoDimensions from '../components/dino/DinoDimensions'
import DinoHabitat from '../components/dino/DinoHabitat'
import DinoImage from '../components/dino/DinoImage'
import DinoInfo from '../components/dino/DinoInfo'
import DinoTaxonomy from '../components/dino/DinoTaxonomy'
import EmptyState from '../components/ui/EmptyState'
import Skeleton from '../components/ui/Skeleton'
import Tabs from '../components/ui/Tabs'
import { useDinoCatalog } from '../hooks/useDinoCatalog'
import { ApiRequestError } from '../lib/api'
import { enrichDinosaur } from '../lib/lookups'
import { dinosaurQueryOptions } from '../lib/queries'
import NotFoundPage from './NotFoundPage'

export default function DexPage() {
  const { id: idParam } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const titleRef = useRef<HTMLHeadingElement>(null)

  const legacyId = searchParams.get('dino')
  const id = Number(idParam)
  const isValidId = Number.isInteger(id) && id > 0

  useEffect(() => {
    if (legacyId) navigate(`/dex/${legacyId}`, { replace: true })
  }, [legacyId, navigate])

  const dinosaurQuery = useQuery({
    ...dinosaurQueryOptions(id),
    enabled: isValidId,
  })
  const { dinosaurs, maps } = useDinoCatalog()

  const rawDino = dinosaurQuery.data?.data
  const currentDino = useMemo(() => (rawDino ? enrichDinosaur(rawDino, maps) : undefined), [rawDino, maps])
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

  if (legacyId) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-16 text-sm text-paper-soft">
        Redirecionando para /dex/{legacyId}…
      </section>
    )
  }

  if (!isValidId) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-16">
        <EmptyState
          title="Nenhum espécime selecionado"
          description="Escolha um dinossauro no Atlas para abrir o scanner."
          action={
            <Link
              to="/atlas"
              className="rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
            >
              Abrir Atlas
            </Link>
          }
        />
      </section>
    )
  }

  if (dinosaurQuery.isLoading) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-10" aria-busy="true">
        <Skeleton className="mb-6 h-5 w-40" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full" />
          <div>
            <Skeleton className="mb-4 h-9 w-2/3" />
            <Skeleton className="mb-4 h-11 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </section>
    )
  }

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

  if (!currentDino) {
    return <NotFoundPage />
  }

  const tabs = [
    { id: 'info', label: 'Info', content: <DinoInfo dinosaur={currentDino} /> },
    {
      id: 'dimensions',
      label: 'Dimensões',
      content: <DinoDimensions dinosaur={currentDino} />,
    },
    {
      id: 'taxonomy',
      label: 'Taxonomia',
      content: <DinoTaxonomy dinosaur={currentDino} />,
    },
    { id: 'habitat', label: 'Habitat', content: <DinoHabitat dinosaur={currentDino} /> },
  ]

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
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

      <div className="grid gap-6 md:grid-cols-2">
        <DinoImage dinosaur={currentDino} />

        <div>
          <h1
            ref={titleRef}
            tabIndex={-1}
            aria-live="polite"
            className="mb-4 font-display text-3xl font-semibold tracking-tight text-brand focus:outline-none"
          >
            {currentDino.name}
          </h1>
          <Tabs tabs={tabs} ariaLabel="Informações do dinossauro" />
        </div>
      </div>

      <nav
        aria-label="Navegação entre espécimes"
        className="mt-8 flex items-center justify-between gap-4 border-t border-ink-border pt-5"
      >
        <button
          type="button"
          onClick={() => prevId !== null && navigate(`/dex/${prevId}`)}
          disabled={prevId === null}
          aria-label="Dinossauro anterior"
          className="rounded-atlas-sm border border-ink-border px-4 py-2 text-sm text-paper transition-colors enabled:hover:border-brand disabled:cursor-not-allowed disabled:opacity-40"
        >
          ← Anterior
        </button>

        <span className="font-mono text-xs text-paper-soft">
          {currentIndex >= 0 ? currentIndex + 1 : '?'} / {ids.length || '?'}
        </span>

        <button
          type="button"
          onClick={() => nextId !== null && navigate(`/dex/${nextId}`)}
          disabled={nextId === null}
          aria-label="Dinossauro próximo"
          className="rounded-atlas-sm border border-ink-border px-4 py-2 text-sm text-paper transition-colors enabled:hover:border-brand disabled:cursor-not-allowed disabled:opacity-40"
        >
          Próximo →
        </button>
      </nav>
    </section>
  )
}
