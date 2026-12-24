import { Link } from 'react-router-dom'
import logoExtended from '../assets/branding/dinodex-logoextended.webp'
import Skeleton from '../components/ui/Skeleton'
import { useDinoCatalog } from '../hooks/useDinoCatalog'
import { useFavorites } from '../hooks/useFavorites'

const MINI_CARDS = [
  { num: '#001', bar: 'bg-brand/85' },
  { num: '#002', bar: 'bg-fossil/85' },
  { num: '#003', bar: 'bg-brand-light/85' },
  { num: '#004', bar: 'bg-fossil/70' },
]

export default function HomePage() {
  const { dinosaurs, isLoading, isError } = useDinoCatalog()
  const { favorites } = useFavorites()
  const favoriteCount = favorites.length

  const metrics = [
    { label: 'Espécies', value: dinosaurs.length, color: 'text-brand' },
    {
      label: 'Períodos',
      value: new Set(dinosaurs.map((dino) => dino.periodId)).size,
      color: 'text-paper',
    },
    {
      label: 'Famílias',
      value: new Set(dinosaurs.map((dino) => dino.familyId)).size,
      color: 'text-fossil',
    },
  ]

  return (
    <>
      <section className="mx-auto w-full max-w-[1180px] px-4 pb-10 pt-12 sm:pb-12 sm:pt-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink-border bg-ink-card px-3 py-1 font-mono text-xs uppercase text-fossil">
              <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
              Arquivo paleontológico interativo
            </p>

            <h1 className="mb-5 font-display text-3xl font-semibold leading-[1.15] tracking-tight text-paper sm:text-5xl">
              Explore a era dos dinossauros em{' '}
              <span className="text-brand">dois formatos</span> distintos.
            </h1>

            <p className="mb-8 max-w-2xl text-base text-paper-soft sm:text-lg">
              A <strong className="font-bold text-paper">DinoDex</strong> conecta-se à{' '}
              <span className="font-mono text-sm text-fossil">DinoAtlasAPI</span> para catalogar
              espécies do Triássico, Jurássico e Cretáceo. Escolha como deseja investigar os
              registros fósseis, dietas, dimensões e habitats.
            </p>

            <div className="grid max-w-md grid-cols-3 gap-4 border-t border-ink-border pt-5 sm:gap-8">
              {metrics.map((metric) => (
                <div key={metric.label}>
                  <p className="font-mono text-[10px] uppercase text-fossil">{metric.label}</p>
                  {isLoading ? (
                    <Skeleton className="mt-1 h-7 w-12" />
                  ) : (
                    <p className={`mt-0.5 font-mono text-xl font-bold sm:text-2xl ${metric.color}`}>
                      {isError ? '—' : metric.value}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-atlas border border-ink-border bg-ink-alt p-3 shadow-card">
              <img
                src={logoExtended}
                alt="DinoDex"
                width={420}
                height={174}
                decoding="async"
                className="h-auto w-full rounded-atlas-sm"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="modos" className="mx-auto w-full max-w-[1180px] px-4 pb-20">
        <h2 className="mb-6 font-mono text-xs uppercase tracking-widest text-fossil">
          Selecione a interface de exploração
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2">
          <article className="flex flex-col overflow-hidden rounded-atlas border border-ink-border bg-ink-card shadow-card transition-colors hover:border-brand">
            <div className="p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="mb-5 rounded-atlas-sm border border-ink-border bg-ink-alt p-4"
              >
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-brand ring-2 ring-brand/30" />
                  <span className="h-2 w-2 rounded-full bg-brand-dark" />
                  <span className="h-2 w-2 rounded-full bg-brand-light" />
                  <span className="h-2 w-2 rounded-full bg-fossil" />
                  <span className="ml-auto rounded-atlas-sm border border-moss bg-moss/30 px-2 py-0.5 font-mono text-[9px] uppercase text-fossil">
                    #001 T-Rex // Dados carregados
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-atlas-sm border border-ink-border bg-ink-card p-3">
                    <div className="flex justify-between font-mono text-[9px] uppercase text-fossil">
                      <span>Nº 001</span>
                      <span>Cretáceo</span>
                    </div>
                    <div className="my-3 flex h-16 items-center justify-center rounded-atlas-sm border border-dashed border-ink-border bg-ink font-mono text-[10px] text-brand-light">
                      [Visor Espécime]
                    </div>
                    <div className="flex gap-1.5">
                      <span className="h-2 w-10 rounded-full bg-brand/85" />
                      <span className="h-2 w-8 rounded-full bg-fossil/85" />
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-2">
                    <div className="grid grid-cols-2 gap-1.5">
                      <span className="flex h-6 items-center justify-center rounded-atlas-sm bg-brand font-mono text-[9px] font-bold text-ink">
                        Informações
                      </span>
                      {['Estatísticas', 'Dieta', 'Habitat'].map((label) => (
                        <span
                          key={label}
                          className="flex h-6 items-center justify-center rounded-atlas-sm border border-ink-border bg-ink-card-alt font-mono text-[9px] text-paper-soft"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-1 flex-col justify-center gap-1.5 rounded-atlas-sm border border-ink-border bg-ink-card p-2.5">
                      <span className="h-1.5 w-3/4 rounded bg-paper/40" />
                      <span className="h-1.5 w-full rounded bg-fossil/30" />
                      <span className="h-1.5 w-2/3 rounded bg-fossil/30" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-semibold text-paper">
                  Modo DinoDex 
                </h3>
                <span className="shrink-0 rounded-atlas-sm border border-brand/30 bg-brand/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-brand-light">
                  Visor Duplo
                </span>
              </div>
              <p className="mt-2 text-sm text-paper-soft">
                Experiência de dispositivo de campo: navegue espécime por espécime com visor
                dedicado, abas de informações, dimensões, taxonomia e habitat.
              </p>
            </div>

            <div className="mt-auto px-5 pb-5 sm:px-6 sm:pb-6">
              <Link
                to="/dex"
                className="inline-flex w-full items-center justify-center gap-2 rounded-atlas-sm bg-brand px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
              >
                Abrir Modo DinoDex →
              </Link>
            </div>
          </article>

          <article className="flex flex-col overflow-hidden rounded-atlas border border-ink-border bg-ink-card shadow-card transition-colors hover:border-fossil">
            <div className="p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="mb-5 rounded-atlas-sm border border-ink-border bg-ink-alt p-4"
              >
                <div className="mb-2.5 flex h-6 items-center justify-between rounded-atlas-sm border border-ink-border bg-ink-card px-2.5">
                  <span className="font-mono text-[9px] text-paper-soft/70">
                    Buscar por nome ou período...
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full border border-fossil" />
                </div>

                <div className="mb-3 flex gap-1.5 overflow-hidden">
                  <span className="rounded-full bg-fossil px-2 py-0.5 text-[9px] font-bold uppercase text-ink">
                    Todos
                  </span>
                  {['Carnívoro', 'Herbívoro', 'Jurássico'].map((label) => (
                    <span
                      key={label}
                      className="whitespace-nowrap rounded-full border border-ink-border bg-ink-card px-2 py-0.5 text-[9px] uppercase text-paper-soft"
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {MINI_CARDS.map((card) => (
                    <div
                      key={card.num}
                      className="flex flex-col items-center rounded-atlas-sm border border-ink-border bg-ink-card p-2"
                    >
                      <span className="self-end font-mono text-[8px] text-fossil">{card.num}</span>
                      <div className="my-1 h-8 w-8 rounded-atlas-sm border border-ink-border bg-ink" />
                      <span className="mb-1 h-1.5 w-10 rounded bg-paper/50" />
                      <span className={`h-1.5 w-6 rounded ${card.bar}`} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-semibold text-paper">
                  Modo Catálogo
                </h3>
                <span className="shrink-0 rounded-atlas-sm border border-moss bg-moss/40 px-2.5 py-0.5 font-mono text-[10px] uppercase text-fossil">
                  Busca &amp; Filtros
                </span>
              </div>
              <p className="mt-2 text-sm text-paper-soft">
                Visão geral do acervo em grade responsiva: pesquise por nome, combine filtros de
                dieta e período e compare várias espécies ao mesmo tempo.
              </p>
            </div>

            <div className="mt-auto px-5 pb-5 sm:px-6 sm:pb-6">
              <Link
                to="/atlas"
                className="inline-flex w-full items-center justify-center gap-2 rounded-atlas-sm bg-moss px-5 py-3 text-sm font-bold text-paper transition-colors hover:bg-fossil hover:text-ink"
              >
                Abrir Catálogo em Lista
              </Link>
            </div>
          </article>
        </div>

        <section aria-labelledby="tools-title" className="mt-8 border-t border-ink-border pt-6">
          <h2
            id="tools-title"
            className="mb-3 font-mono text-xs uppercase tracking-widest text-fossil"
          >
            Ferramentas
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              to="/favorites"
              className="group flex min-h-[44px] items-center gap-4 rounded-lg border border-ink-border bg-ink-card p-4 transition hover:-translate-y-0.5 hover:border-brand"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-atlas-sm bg-ink-alt text-lg text-brand"
              >
                ♡
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-paper">Favoritos</span>
                <span className="block text-sm text-paper-soft">Sua coleção pessoal</span>
              </span>
              {favoriteCount > 0 && (
                <span className="rounded-full bg-brand px-2 py-0.5 font-mono text-[10px] font-bold leading-none text-ink">
                  {favoriteCount}
                </span>
              )}
              <span
                aria-hidden="true"
                className="text-brand opacity-60 transition-opacity group-hover:opacity-100"
              >
                →
              </span>
            </Link>

            <Link
              to="/compare"
              className="group flex min-h-[44px] items-center gap-4 rounded-lg border border-ink-border bg-ink-card p-4 transition hover:-translate-y-0.5 hover:border-brand"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-atlas-sm bg-ink-alt text-lg text-brand"
              >
                ⚖
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-paper">Comparador</span>
                <span className="block text-sm text-paper-soft">Até 3 espécies lado a lado</span>
              </span>
              <span
                aria-hidden="true"
                className="text-brand opacity-60 transition-opacity group-hover:opacity-100"
              >
                →
              </span>
            </Link>

            <Link
              to="/quiz"
              className="group flex min-h-[44px] items-center gap-4 rounded-lg border border-ink-border bg-ink-card p-4 transition hover:-translate-y-0.5 hover:border-brand"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-atlas-sm bg-ink-alt text-lg font-bold text-brand"
              >
                ?
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-paper">Quiz</span>
                <span className="block text-sm text-paper-soft">Quem é este dinossauro?</span>
              </span>
              <span
                aria-hidden="true"
                className="text-brand opacity-60 transition-opacity group-hover:opacity-100"
              >
                →
              </span>
            </Link>
          </div>
        </section>
      </section>
    </>
  )
}
