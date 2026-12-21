import type { ReactNode } from 'react'
import type { EnrichedDinosaur } from '../../lib/types'
import Badge from '../ui/Badge'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink-border py-2 last:border-b-0">
      <dt className="font-mono text-[11px] uppercase text-paper-soft">{label}</dt>
      <dd className="text-right font-medium text-brand">{children}</dd>
    </div>
  )
}

export default function DinoTaxonomy({ dinosaur }: { dinosaur: EnrichedDinosaur }) {
  return (
    <dl className="text-sm">
      <Row label="Família">
        {dinosaur.family ? (
          <Badge>{dinosaur.family.name}</Badge>
        ) : (
          `#${dinosaur.familyId}`
        )}
      </Row>
      <Row label="Clado">{dinosaur.clade?.name ?? `#${dinosaur.cladeId}`}</Row>
      <Row label="Período">
        {dinosaur.period ? (
          <Badge variant="fossil">{dinosaur.period.name}</Badge>
        ) : (
          `#${dinosaur.periodId}`
        )}
      </Row>
      <Row label="Época">{dinosaur.epoch?.name ?? `#${dinosaur.epochId}`}</Row>
      <Row label="Classificação">
        {dinosaur.classification?.name ?? `#${dinosaur.classificationId}`}
      </Row>
    </dl>
  )
}
