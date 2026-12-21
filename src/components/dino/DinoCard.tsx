import type { EnrichedDinosaur } from '../../lib/types'
import Badge from '../ui/Badge'
import Card from '../ui/Card'

interface DinoCardProps {
  dinosaur: EnrichedDinosaur
  onClick: () => void
}

export default function DinoCard({ dinosaur, onClick }: DinoCardProps) {
  return (
    <Card
      className="group flex flex-col overflow-hidden p-4"
      onClick={onClick}
    >
      <span className="sr-only">Ver detalhes de {dinosaur.name}</span>
      <div className="flex items-center justify-between font-mono text-xs text-fossil">
        <span>#{String(dinosaur.id).padStart(3, '0')}</span>
        <span>{dinosaur.period?.name ?? 'Período desconhecido'}</span>
      </div>

      <div className="my-3 flex h-40 items-center justify-center overflow-hidden rounded-atlas-sm bg-ink-alt">
        <img
          src={dinosaur.thumbnail}
          alt={dinosaur.name}
          loading="lazy"
          decoding="async"
          width={400}
          height={300}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <h2 className="truncate font-display text-lg font-semibold text-brand">{dinosaur.name}</h2>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {dinosaur.diet && <Badge variant="brand">{dinosaur.diet.name}</Badge>}
        {dinosaur.period && <Badge variant="fossil">{dinosaur.period.name}</Badge>}
      </div>
    </Card>
  )
}
