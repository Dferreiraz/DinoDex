import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/branding/dinodex-mark.webp'
import { useFavorites } from '../../hooks/useFavorites'

const NAV_ITEMS = [
  { to: '/atlas', label: 'Atlas' },
  { to: '/dex', label: 'Dex' },
  { to: '/favorites', label: 'Favoritos' },
  { to: '/compare', label: 'Comparador' },
]

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center rounded-atlas-sm px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand text-ink' : 'text-paper-soft hover:bg-ink-card hover:text-paper'
  }`

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center justify-between rounded-atlas-sm px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand text-ink' : 'text-paper-soft hover:bg-ink-card hover:text-paper'
  }`

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { favorites } = useFavorites()
  const favoriteCount = favorites.length

  const favoriteBadge =
    favoriteCount > 0 ? (
      <span className="ml-1.5 rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold leading-none text-ink">
        {favoriteCount}
      </span>
    ) : null

  return (
    <header className="sticky top-0 z-40 border-b border-ink-border bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2.5">
          <Link to="/" className="flex items-center gap-2.5" aria-label="DinoDex — página inicial">
            <img
              src={logo}
              alt="Logo DinoDex"
              width={36}
              height={36}
              decoding="async"
              className="h-9 w-9 rounded-atlas-sm border border-ink-border object-cover"
            />
            <span className="font-display text-xl font-semibold tracking-tight">
              Dino<span className="text-brand">Dex</span>
            </span>
          </Link>
          <span className="hidden rounded-atlas-sm border border-ink-border bg-ink-card px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-fossil sm:inline-block">
            DinoAtlasAPI
          </span>
        </div>

        <nav aria-label="Navegação principal" className="hidden items-center gap-1.5 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass}>
              {item.label}
              {item.to === '/favorites' && favoriteBadge}
            </NavLink>
          ))}
          <a
            href="https://dinoatlasapi.onrender.com/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-atlas-sm border border-ink-border bg-ink-card px-3 py-1.5 text-sm font-medium text-paper transition-colors hover:border-brand hover:text-brand"
          >
            API Docs
            <span aria-hidden="true">↗</span>
          </a>
        </nav>

        <button
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav"
          aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setIsMenuOpen((open) => !open)}
          className="rounded-atlas-sm border border-ink-border bg-ink-card p-2 text-paper transition-colors hover:border-brand md:hidden"
        >
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            {isMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Navegação mobile"
        className={`${isMenuOpen ? 'block' : 'hidden'} border-t border-ink-border bg-ink md:hidden`}
      >
        <div className="mx-auto flex max-w-[1180px] flex-col gap-1 px-4 py-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={mobileLinkClass}
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
              {item.to === '/favorites' && favoriteBadge}
            </NavLink>
          ))}
          <a
            href="https://dinoatlasapi.onrender.com/docs"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center justify-between rounded-atlas-sm px-3 py-2 text-sm font-medium text-paper-soft transition-colors hover:bg-ink-card hover:text-paper"
          >
            API Docs
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </nav>
    </header>
  )
}
