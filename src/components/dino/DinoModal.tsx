import { Link } from 'react-router-dom'
import { formatMeasurement } from '../../lib/utils'
import type { EnrichedDinosaur } from '../../lib/types'
import Badge from '../ui/Badge'
import Modal from '../ui/Modal'

interface DinoModalProps {
  dinosaur: EnrichedDinosaur | null
  onClose: () => void
}

export default function DinoModal({ dinosaur, onClose }: DinoModalProps) {
  return (
    <Modal isOpen={Boolean(dinosaur)} onClose={onClose} title={dinosaur?.name ?? 'Detalhes'}>
      {dinosaur && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-atlas-sm border border-ink-border bg-ink-alt">
              <img
                src={dinosaur.imagem}
                alt={dinosaur.name}
                width={640}
                height={480}
                className="h-full w-full object-cover"
              />
            </div>

            <p className="mt-2 font-mono text-[11px] text-paper-soft">
              Imagem: {dinosaur.imageAuthor} · {dinosaur.imageLicense}
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-atlas-sm border border-ink-border bg-ink-alt p-2.5">
                <dt className="font-mono text-[10px] uppercase text-fossil">Comprimento</dt>
                <dd className="font-bold">{formatMeasurement(dinosaur.length, 'm')}</dd>
              </div>
              <div className="rounded-atlas-sm border border-ink-border bg-ink-alt p-2.5">
                <dt className="font-mono text-[10px] uppercase text-fossil">Peso</dt>
                <dd className="font-bold">{formatMeasurement(dinosaur.weight, 'kg')}</dd>
              </div>
              <div className="rounded-atlas-sm border border-ink-border bg-ink-alt p-2.5">
                <dt className="font-mono text-[10px] uppercase text-fossil">Altura</dt>
                <dd className="font-bold">{formatMeasurement(dinosaur.height, 'm')}</dd>
              </div>
              <div className="rounded-atlas-sm border border-ink-border bg-ink-alt p-2.5">
                <dt className="font-mono text-[10px] uppercase text-fossil">Velocidade</dt>
                <dd className="font-bold">{formatMeasurement(dinosaur.estimatedSpeed, 'km/h')}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <p className="font-mono text-[11px] uppercase text-fossil">Nome científico</p>
              <p className="italic text-paper">{dinosaur.scientificName}</p>
              <p className="text-paper-soft">Significado: {dinosaur.meaning}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {dinosaur.family && <Badge>{dinosaur.family.name}</Badge>}
              {dinosaur.clade && <Badge variant="moss">{dinosaur.clade.name}</Badge>}
              {dinosaur.habitat && <Badge variant="fossil">{dinosaur.habitat.name}</Badge>}
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase text-fossil">Descrição</p>
              <p className="text-paper-soft">{dinosaur.description}</p>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase text-fossil">Características</p>
              <ul className="list-inside list-disc text-paper-soft">
                {dinosaur.characteristics.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase text-fossil">Curiosidades</p>
              <ul className="list-inside list-disc text-paper-soft">
                {dinosaur.curiosities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <Link
              to={`/dex/${dinosaur.id}`}
              className="inline-flex rounded-atlas-sm bg-brand px-4 py-2 text-xs font-bold uppercase text-ink transition-colors hover:bg-brand-light"
            >
              Ver no Scanner
            </Link>
          </div>
        </div>
      )}
    </Modal>
  )
}
