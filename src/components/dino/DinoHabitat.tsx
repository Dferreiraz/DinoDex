import type { EnrichedDinosaur } from '../../lib/types'

export default function DinoHabitat({ dinosaur }: { dinosaur: EnrichedDinosaur }) {
  return (
    <div className="space-y-5 text-sm">
      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-moss">
          Habitat
        </h2>
        <p className="font-medium text-ink">{dinosaur.habitat?.name ?? '--'}</p>
        {dinosaur.habitat?.description && (
          <p className="mt-1 text-ink/75">{dinosaur.habitat.description}</p>
        )}
      </section>

      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-moss">
          Continente
        </h2>
        <p className="text-ink/75">
          {dinosaur.continent?.name ??
            (dinosaur.continentId ? `Região #${dinosaur.continentId}` : 'Desconhecido')}
        </p>
      </section>

      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-moss">
          Fontes
        </h2>
        {dinosaur.sources.length > 0 ? (
          <ul className="list-inside list-disc text-ink/75">
            {dinosaur.sources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
        ) : (
          <p className="text-ink/75">Nenhuma fonte registrada.</p>
        )}
      </section>
    </div>
  )
}
