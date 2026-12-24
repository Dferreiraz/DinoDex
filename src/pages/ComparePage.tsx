import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState'
import Skeleton from '../components/ui/Skeleton'
import { useDinoCatalog } from '../hooks/useDinoCatalog'
import type { EnrichedDinosaur } from '../lib/types'
import { formatMeasurement } from '../lib/utils'

const MAX_COMPARE = 3

const numberLabel = (dino: EnrichedDinosaur) => `#${String(dino.id).padStart(3, '0')}`

const parseCompareIds = (raw: string | null): number[] => {
  if (!raw) return []

  const ids: number[] = []

  raw.split(',').forEach((part) => {
    const parsed = Number(part.trim())

    if (
      Number.isInteger(parsed) &&
      parsed > 0 &&
      !ids.includes(parsed) &&
      ids.length < MAX_COMPARE
    ) {
      ids.push(parsed)
    }
  })

  return ids
}

export default function ComparePage() {
  const { dinosaurs, isLoading, isError, error, refetch } = useDinoCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const idsParam = searchParams.get('ids')
  const selectedIds = useMemo(() => parseCompareIds(idsParam), [idsParam])

  const selectedDinos = useMemo(
    () =>
      selectedIds
        .map((id) => dinosaurs.find((dino) => dino.id === id))
        .filter((dino): dino is EnrichedDinosaur => Boolean(dino)),
    [selectedIds, dinosaurs]
  )
  const available = useMemo(
    () => dinosaurs.filter((dino) => !selectedIds.includes(dino.id)),
    [dinosaurs, selectedIds]
  )
  const atLimit = selectedIds.length >= MAX_COMPARE

  const updateSelectedIds = (nextIds: number[]) => {
    const params = new URLSearchParams(searchParams)

    if (nextIds.length > 0) {
      params.set('ids', nextIds.join(','))
    } else {
      params.delete('ids')
    }

    setSearchParams(params, { replace: true })
  }

  const addSpecimen = (id: number) => {
    if (!id || atLimit || selectedIds.includes(id)) return
    updateSelectedIds([...selectedIds, id])
  }

  const removeSpecimen = (id: number) =>
    updateSelectedIds(selectedIds.filter((item) => item !== id))

  const textRows: { label: string; render: (dino: EnrichedDinosaur) => string }[] = [
    { label: 'Nome', render: (dino) => dino.name },
    { label: 'Nome Científico', render: (dino) => dino.scientificName },
    { label: 'Período', render: (dino) => dino.period?.name ?? '--' },
    { label: 'Dieta', render: (dino) => dino.diet?.name ?? '--' },
    { label: 'Família', render: (dino) => dino.family?.name ?? '--' },
  ]

  const metricRows: {
    label: string
    value: (dino: EnrichedDinosaur) => number
    format: (dino: EnrichedDinosaur) => string
  }[] = [
    {
      label: 'Comprimento',
      value: (dino) => dino.length,
      format: (dino) => formatMeasurement(dino.length, 'm'),
    },
    {
      label: 'Altura',
      value: (dino) => dino.height,
      format: (dino) => formatMeasurement(dino.height, 'm'),
    },
    {
      label: 'Peso',
      value: (dino) => dino.weight,
      format: (dino) => formatMeasurement(dino.weight, 'kg'),
    },
    {
      label: 'Velocidade',
      value: (dino) => dino.estimatedSpeed,
      format: (dino) => formatMeasurement(dino.estimatedSpeed, 'km/h'),
    },
  ]

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10">
      <header className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Comparador de Espécies
        </h1>
        <p className="text-sm text-paper-soft">{selectedIds.length}/3 selecionadas</p>
      </header>

      <div className="mb-4 flex flex-col gap-3 rounded-atlas border border-ink-border bg-ink-card p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="compare-select"
            className="mb-1 block font-mono text-xs uppercase text-fossil"
          >
            Adicionar espécie
          </label>
          <select
            id="compare-select"
            value=""
            disabled={isLoading || isError || atLimit}
            onChange={(event) => {
              addSpecimen(Number(event.target.value))
              event.target.value = ''
            }}
            className="w-full rounded-atlas-sm border border-ink-border bg-ink-alt px-3 py-2 text-sm text-paper focus:border-brand focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">
              {atLimit ? 'Máximo de 3 espécies' : 'Selecione um dinossauro...'}
            </option>
            {available.map((dino) => (
              <option key={dino.id} value={dino.id}>
                {numberLabel(dino)} {dino.name}
              </option>
            ))}
          </select>
        </div>

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => updateSelectedIds([])}
            className="rounded-atlas-sm border border-ink-border px-4 py-2 text-sm text-paper-soft transition-colors hover:border-brand hover:text-paper"
          >
            Limpar
          </button>
        )}
      </div>

      {selectedDinos.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {selectedDinos.map((dino) => (
            <span
              key={dino.id}
              className="inline-flex items-center gap-2 rounded-full border border-ink-border bg-ink-card px-3 py-1 text-xs text-paper"
            >
              {numberLabel(dino)} {dino.name}
              <button
                type="button"
                aria-label={`Remover ${dino.name} da comparação`}
                onClick={() => removeSpecimen(dino.id)}
                className="rounded-full text-paper-soft transition-colors hover:text-brand"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2" aria-busy="true">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {!isLoading && isError && (
        <EmptyState
          title="Erro ao carregar espécies"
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

      {!isLoading && !isError && selectedDinos.length < 2 && (
        <EmptyState
          title="Selecione 2-3 espécies para comparar"
          description={
            selectedDinos.length === 1
              ? 'Selecione mais uma espécie no seletor acima.'
              : 'Use o seletor acima para adicionar espécies ao comparador.'
          }
        />
      )}

      {!isLoading && !isError && selectedDinos.length >= 2 && (
        <div className="overflow-x-auto rounded-atlas border border-ink-border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="sr-only">Comparação entre as espécies selecionadas</caption>
            <thead>
              <tr className="border-b border-ink-border bg-ink-card">
                <th scope="col" className="p-3 font-mono text-xs uppercase text-fossil">
                  Atributo
                </th>
                {selectedDinos.map((dino) => (
                  <th
                    key={dino.id}
                    scope="col"
                    className="p-3 font-display text-base font-semibold text-brand"
                  >
                    {numberLabel(dino)} {dino.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {textRows.map((row) => (
                <tr key={row.label} className="border-b border-ink-border/60">
                  <th scope="row" className="p-3 font-mono text-xs uppercase text-paper-soft">
                    {row.label}
                  </th>
                  {selectedDinos.map((dino) => (
                    <td key={dino.id} className="p-3 text-paper">
                      {row.render(dino)}
                    </td>
                  ))}
                </tr>
              ))}

              {metricRows.map((row) => {
                const max = Math.max(...selectedDinos.map(row.value))

                return (
                  <tr key={row.label} className="border-b border-ink-border/60 last:border-b-0">
                    <th scope="row" className="p-3 font-mono text-xs uppercase text-paper-soft">
                      {row.label}
                    </th>
                    {selectedDinos.map((dino) => (
                      <td
                        key={dino.id}
                        className={`p-3 ${
                          row.value(dino) === max ? 'font-bold text-brand' : 'text-paper'
                        }`}
                      >
                        {row.format(dino)}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
