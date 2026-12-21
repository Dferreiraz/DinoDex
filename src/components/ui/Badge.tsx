import type { ReactNode } from 'react'

type BadgeVariant = 'default' | 'brand' | 'moss' | 'fossil'

const variants: Record<BadgeVariant, string> = {
  default: 'border border-ink-border bg-ink-alt text-paper-soft',
  brand: 'bg-brand text-ink',
  moss: 'bg-moss text-paper',
  fossil: 'bg-fossil text-ink',
}

export default function Badge({
  children,
  variant = 'default',
}: {
  children: ReactNode
  variant?: BadgeVariant
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[variant]}`}
    >
      {children}
    </span>
  )
}
