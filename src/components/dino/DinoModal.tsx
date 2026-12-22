import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { EnrichedDinosaur } from '../../lib/types'
import { formatMeasurement } from '../../lib/utils'
import Badge from '../ui/Badge'
import Modal from '../ui/Modal'
import FavoriteButton from './FavoriteButton'

interface DinoModalProps {
  dinosaur: EnrichedDinosaur | null
  onClose: () => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 font-display text-sm font-semibold uppercase tracking-wide text-brand">
        {title}
      </h3>
      {children}
    </section>
  )
}

export default function DinoModal({ dinosaur, onClose }: DinoModalProps) {
  return (
    <Modal
      isOpen={Boolean(dinosaur)}
      onClose={onClose}
      title={dinosaur?.name ?? 'Detalhes'}
      headerAction={
        dinosaur ? (
          <FavoriteButton
            id={dinosaur.id}
            className="border border-ink-border bg-ink-alt p-1.5 text-paper"
          />
        ) : null
      }
    >
      {dinosaur && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-atlas-sm border border-ink-border bg-ink-alt p-3">
              <img
                src={dinosaur.imagem}
                alt={dinosaur.name}
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <p className="mt-2 font-mono text-[11px] text-paper-soft">
              Imagem: {dinosaur.imageAuthor} · {dinosaur.imageLicense}
            </p>

            <div className="mt-4">
              <Section title="Dimensões">
                <dl className="grid grid-cols-2 gap-2 text-sm">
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
                    <dd className="font-bold">
                      {formatMeasurement(dinosaur.estimatedSpeed, 'km/h')}
                    </dd>
                  </div>
                </dl>
              </Section>
            </div>
          </div>

          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap gap-1.5">
              {dinosaur.diet && <Badge variant="brand">{dinosaur.diet.name}</Badge>}
              {dinosaur.period && <Badge variant="fossil">{dinosaur.period.name}</Badge>}
              {dinosaur.family && <Badge>{dinosaur.family.name}</Badge>}
              {dinosaur.status && <Badge variant="moss">{dinosaur.status}</Badge>}
            </div>

            <Section title="Identificação">
              <p className="italic text-paper">{dinosaur.scientificName}</p>
              <p className="text-paper-soft">Significado: {dinosaur.meaning}</p>
            </Section>

            <Section title="Descrição">
              <p className="text-paper-soft">{dinosaur.description}</p>
            </Section>

            <Section title="Taxonomia">
              <dl className="space-y-1 text-paper-soft">
                <div className="flex justify-between gap-3 border-b border-ink-border pb-1">
                  <dt className="font-mono text-[11px] uppercase text-fossil">Família</dt>
                  <dd>{dinosaur.family?.name ?? '--'}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-ink-border pb-1">
                  <dt className="font-mono text-[11px] uppercase text-fossil">Clado</dt>
                  <dd>{dinosaur.clade?.name ?? '--'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="font-mono text-[11px] uppercase text-fossil">Período</dt>
                  <dd>{dinosaur.period?.name ?? '--'}</dd>
                </div>
              </dl>
            </Section>

            <Section title="Habitat">
              <p className="text-paper-soft">{dinosaur.habitat?.name ?? '--'}</p>
            </Section>

            <Section title="Características">
              <ul className="list-inside list-disc text-paper-soft">
                {dinosaur.characteristics.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>

            <Section title="Curiosidades">
              <ul className="list-inside list-disc text-paper-soft">
                {dinosaur.curiosities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>

            {dinosaur.sources.length > 0 && (
              <Section title="Fontes">
                <ul className="list-inside list-disc text-paper-soft">
                  {dinosaur.sources.map((source) => (
                    <li key={source}>{source}</li>
                  ))}
                </ul>
              </Section>
            )}

            <Link
              to={`/dex/${dinosaur.id}`}
              aria-label={`Ver ${dinosaur.name} no Scanner`}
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
