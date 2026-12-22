import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/branding/dinodex-mark.webp'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-atlas-sm px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand text-ink' : 'text-paper-soft hover:bg-ink-card hover:text-paper'
  }`

export default function Header() {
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

        <nav aria-label="Navegação principal" className="flex items-center gap-1.5 sm:gap-2">
          <NavLink to="/atlas" className={navLinkClass}>
            Atlas
          </NavLink>
          <NavLink to="/dex" className={navLinkClass}>
            Dex
          </NavLink>
          <a
            href="https://dinoatlasapi.onrender.com/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-atlas-sm border border-ink-border bg-ink-card px-2.5 py-1.5 text-xs font-medium text-paper transition-colors hover:border-brand hover:text-brand sm:px-3 sm:text-sm"
          >
            API Docs
            <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>
    </header>
  )
}
