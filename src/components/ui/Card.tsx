import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react'

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick' | 'onKeyDown'> {
  children: ReactNode
  onClick?: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
}

export default function Card({
  children,
  className = '',
  onClick,
  onKeyDown,
  role,
  tabIndex,
  ...rest
}: CardProps) {
  const interactive = Boolean(onClick)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (!interactive || event.defaultPrevented) return

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onClick?.()
    }
  }

  return (
    <div
      {...rest}
      role={interactive ? (role ?? 'button') : role}
      tabIndex={interactive ? (tabIndex ?? 0) : tabIndex}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={`rounded-atlas border border-ink-border bg-ink-card transition hover:border-brand ${
        interactive ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}
