import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
}

export default function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-atlas border border-ink-border bg-ink-card px-6 py-12 text-center text-paper-soft">
      <p className="font-display text-xl text-paper">{title}</p>
      {description && <p className="mx-auto mt-2 max-w-md text-sm">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}
