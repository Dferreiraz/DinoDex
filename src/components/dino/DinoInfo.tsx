import type { EnrichedDinosaur } from '../../lib/types'
import Badge from '../ui/Badge'

export default function DinoInfo({ dinosaur }: { dinosaur: EnrichedDinosaur }) {
  return (
    <div className="space-y-5 text-sm">
      <div>
        <p className="italic text-ink/70">{dinosaur.scientificName}</p>
        <p className="text-ink/70">Significado: {dinosaur.meaning}</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {dinosaur.diet && <Badge variant="brand">{dinosaur.diet.name}</Badge>}
        {dinosaur.period && <Badge variant="fossil">{dinosaur.period.name}</Badge>}
        {dinosaur.status && <Badge variant="moss">{dinosaur.status}</Badge>}
      </div>

      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-moss">
          Descrição
        </h2>
        <p className="text-ink/75">{dinosaur.description}</p>
      </section>

      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-moss">
          Características
        </h2>
        <ul className="list-inside list-disc text-ink/75">
          {dinosaur.characteristics.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-moss">
          Curiosidades
        </h2>
        <ul className="list-inside list-disc text-ink/75">
          {dinosaur.curiosities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
