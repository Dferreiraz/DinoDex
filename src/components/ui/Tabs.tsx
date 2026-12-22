import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export interface TabItem {
  id: string
  label: string
  content: ReactNode
}

interface TabsProps {
  tabs: TabItem[]
  defaultTab?: string
  ariaLabel?: string
  className?: string
  panelClassName?: string
}

export default function Tabs({
  tabs,
  defaultTab,
  ariaLabel = 'Abas',
  className = '',
  panelClassName = 'mt-4 rounded-atlas border border-ink-border bg-ink-card p-4 focus:outline-none sm:p-5',
}: TabsProps) {
  const initialTab = tabs.some((tab) => tab.id === defaultTab) ? defaultTab : tabs[0]?.id
  const [activeId, setActiveId] = useState<string | undefined>(initialTab)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const activate = (id: string) => {
    setActiveId(id)
    tabRefs.current[id]?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (tabs.length === 0) return

    let nextIndex: number | null = null

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % tabs.length
        break
      case 'ArrowLeft':
        nextIndex = (index - 1 + tabs.length) % tabs.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = tabs.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    event.stopPropagation()
    activate(tabs[nextIndex].id)
  }

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="grid grid-cols-2 gap-2 rounded-atlas border border-ink-border bg-ink-alt p-2"
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeId

          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[tab.id] = element
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`rounded-atlas-sm px-3 py-2 text-xs font-bold uppercase transition-colors ${
                isActive
                  ? 'bg-brand text-ink'
                  : 'border border-ink-border bg-ink-card text-paper-soft hover:bg-ink-card-alt hover:text-paper'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== activeId}
          tabIndex={0}
          className={panelClassName}
        >
          {tab.content}
        </div>
      ))}
    </div>
  )
}
