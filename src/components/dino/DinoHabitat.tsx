import type { EnrichedDinosaur } from '../../lib/types'

export default function DinoHabitat({ dinosaur }: { dinosaur: EnrichedDinosaur }) {
  return (
    <div className="space-y-5 text-sm">
      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-brand">
          Habitat
        </h2>
        <p className="font-medium text-paper">{dinosaur.habitat?.name ?? '--'}</p>
        {dinosaur.habitat?.description && (
          <p className="mt-1 text-paper-soft">{dinosaur.habitat.description}</p>
        )}
      </section>

      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-brand">
          Continente
        </h2>
        <p className="text-paper-soft">
          {dinosaur.continent?.name ??
            (dinosaur.continentId ? `Região #${dinosaur.continentId}` : 'Desconhecido')}
        </p>
      </section>

      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-brand">
          Fontes
        </h2>
        {dinosaur.sources.length > 0 ? (
          <ul className="list-inside list-disc text-paper-soft">
            {dinosaur.sources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
        ) : (
          <p className="text-paper-soft">Nenhuma fonte registrada.</p>
        )}
      </section>
    </div>
  )
}
