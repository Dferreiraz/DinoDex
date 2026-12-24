import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDinoCatalog } from '../../hooks/useDinoCatalog'
import { useFavorites } from '../../hooks/useFavorites'
import { getUncroppedImageUrl } from '../../lib/utils'
import Skeleton from '../ui/Skeleton'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface FavoritesSidebarProps {
  defaultExpanded?: boolean
  expanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
}

export default function FavoritesSidebar({
  defaultExpanded = false,
  expanded,
  onExpandedChange,
}: FavoritesSidebarProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [confirmingClear, setConfirmingClear] = useState(false)
  const drawerTriggerRef = useRef<HTMLButtonElement>(null)
  const drawerCloseRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLElement>(null)

  const { favorites, toggleFavorite, clearFavorites } = useFavorites()
  const { dinosaurs, isLoading } = useDinoCatalog()
  const isExpanded = expanded ?? internalExpanded
  const favoriteCount = favorites.length

  const favoriteItems = useMemo(
    () =>
      favorites.map((id) => {
        const dino = dinosaurs.find((item) => item.id === id)
        return dino
          ? { id, name: dino.name, thumbnail: dino.thumbnail }
          : { id, name: `Espécime #${String(id).padStart(3, '0')}`, thumbnail: '' }
      }),
    [favorites, dinosaurs]
  )

  const setExpanded = (value: boolean) => {
    if (expanded === undefined) setInternalExpanded(value)
    onExpandedChange?.(value)
  }

  useEffect(() => {
    if (!isDrawerOpen) return

    drawerCloseRef.current?.focus()
    const trigger = drawerTriggerRef.current
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setIsDrawerOpen(false)
        return
      }

      if (event.key !== 'Tab') return

      const nodes = drawerRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      if (!nodes || nodes.length === 0) {
        event.preventDefault()
        return
      }

      const first = nodes[0]
      const last = nodes[nodes.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
      trigger?.focus()
    }
  }, [isDrawerOpen])

  const closeDrawer = () => setIsDrawerOpen(false)

  const renderContent = (variant: 'desktop' | 'drawer') => {
    const showBody = variant === 'drawer' || isExpanded

    return (
      <>
        <div className="flex items-center justify-between gap-2 border-b border-ink-border px-3 py-2.5">
          {variant === 'desktop' && !isExpanded ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="flex w-full flex-col items-center gap-1 py-1 text-paper transition-colors hover:text-brand"
            >
              <span className="sr-only">Expandir favoritos ({favoriteCount})</span>
              <span aria-hidden="true" className="text-lg leading-none">
                ♡
              </span>
              <span aria-hidden="true" className="font-mono text-[10px] leading-none">
                {favoriteCount}
              </span>
            </button>
          ) : (
            <>
              <p className="flex items-center gap-2 text-sm font-semibold text-paper">
                Favoritos
                <span className="rounded-full bg-brand px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-ink">
                  {favoriteCount}
                </span>
              </p>
              <button
                ref={variant === 'drawer' ? drawerCloseRef : undefined}
                type="button"
                onClick={() => (variant === 'drawer' ? closeDrawer() : setExpanded(false))}
                className="rounded-atlas-sm border border-ink-border bg-ink-alt px-2 py-0.5 text-sm text-paper-soft transition-colors hover:border-brand hover:text-paper"
              >
                <span className="sr-only">
                  {variant === 'drawer' ? 'Fechar favoritos' : 'Recolher favoritos'}
                </span>
                <span aria-hidden="true">{variant === 'drawer' ? '×' : '←'}</span>
              </button>
            </>
          )}
        </div>

        {showBody && (
          <>
            <div className="max-h-96 overflow-y-auto p-2">
              {favoriteCount === 0 ? (
                <div className="px-2 py-6 text-center">
                  <p className="text-xs text-paper-soft">Nenhum favorito ainda</p>
                  <Link
                    to="/atlas"
                    onClick={closeDrawer}
                    className="mt-2 inline-block text-xs font-medium text-brand underline underline-offset-2"
                  >
                    Explorar Atlas
                  </Link>
                </div>
              ) : isLoading ? (
                <div className="space-y-2 p-1" role="status" aria-busy="true">
                  <span className="sr-only">Carregando favoritos…</span>
                  {Array.from({ length: 3 }, (_, index) => (
                    <Skeleton key={index} className="h-10 w-full" />
                  ))}
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {favoriteItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-1.5 rounded-atlas-sm p-1.5 hover:bg-ink-alt"
                    >
                      <Link
                        to={`/dex/${item.id}`}
                        onClick={closeDrawer}
                        className="flex min-w-0 flex-1 items-center gap-2"
                      >
                        <span className="sr-only">Ir para </span>
                        {item.thumbnail ? (
                          <img
                            src={getUncroppedImageUrl(item.thumbnail)}
                            alt=""
                            width={32}
                            height={32}
                            loading="lazy"
                            decoding="async"
                            className="h-8 w-8 shrink-0 rounded object-cover"
                          />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-ink-alt font-mono text-[10px] text-fossil">
                            #{item.id}
                          </span>
                        )}
                        <span className="truncate text-xs text-paper">{item.name}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.id)}
                        className="rounded-full px-1.5 text-sm text-paper-soft transition-colors hover:text-brand"
                      >
                        <span className="sr-only">Remover {item.name} dos favoritos</span>
                        <span aria-hidden="true">×</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-ink-border p-2">
              {confirmingClear ? (
                <div className="space-y-2">
                  <p className="text-xs text-paper-soft">Limpar todos os favoritos?</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        clearFavorites()
                        setConfirmingClear(false)
                      }}
                      className="flex-1 rounded-atlas-sm bg-brand px-2 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-brand-light"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingClear(false)}
                      className="flex-1 rounded-atlas-sm border border-ink-border px-2 py-1.5 text-xs text-paper-soft transition-colors hover:border-brand hover:text-paper"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  {favoriteCount >= 2 ? (
                    <Link
                      to={`/compare?ids=${favorites.slice(0, 3).join(',')}`}
                      onClick={closeDrawer}
                      className="rounded-atlas-sm border border-ink-border px-2.5 py-1.5 text-xs font-medium text-paper transition-colors hover:border-brand hover:text-brand"
                    >
                      Comparar
                    </Link>
                  ) : (
                    <span />
                  )}
                  {favoriteCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setConfirmingClear(true)}
                      className="text-xs text-paper-soft transition-colors hover:text-brand"
                    >
                      Limpar todos
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </>
    )
  }

  return (
    <>
      {/* Desktop: sidebar flutuante fixa */}
      <aside
        aria-label="Favoritos"
        className={`fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-ink-border bg-ink-card shadow-lg transition-all duration-300 md:flex ${
          isExpanded ? 'w-64' : 'w-12'
        }`}
      >
        {renderContent('desktop')}
      </aside>

      {/* Mobile: botão + drawer sobreposto */}
      <button
        ref={drawerTriggerRef}
        type="button"
        onClick={() => setIsDrawerOpen(true)}
        aria-expanded={isDrawerOpen}
        aria-controls="favorites-drawer"
        className="fixed left-4 top-24 z-40 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-ink-border bg-ink-card px-3 py-2 text-paper shadow-lg transition-colors hover:border-brand md:hidden"
      >
        <span className="sr-only">Abrir favoritos ({favoriteCount})</span>
        <span aria-hidden="true">♡</span>
        <span aria-hidden="true" className="font-mono text-xs">
          {favoriteCount}
        </span>
      </button>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            aria-hidden="true"
            onClick={closeDrawer}
            className="absolute inset-0 bg-black/60"
          />
          <aside
            ref={drawerRef}
            id="favorites-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Favoritos"
            className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-r border-ink-border bg-ink-card shadow-xl"
          >
            {renderContent('drawer')}
          </aside>
        </div>
      )}
    </>
  )
}
