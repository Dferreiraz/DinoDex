import { useNavigate } from 'react-router-dom'
import logoExtended from '../assets/branding/dinodex-logoextended.svg'
import Card from '../components/ui/Card'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-12 sm:py-16">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <img
          src={logoExtended}
          alt="DinoDex"
          width={420}
          height={140}
          className="h-auto w-full max-w-md"
        />
        <h1 className="mt-6 font-display text-5xl font-semibold tracking-tight text-brand">
          DinoDex
        </h1>
        <p className="mt-3 text-lg text-paper-soft">Sua enciclopédia de dinossauros</p>
        <p className="mt-2 max-w-xl text-sm text-paper-soft">
          Explore o acervo paleontológico em dois formatos: catálogo completo ou scanner
          individual.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card
          role="link"
          aria-label="Abrir DinoAtlas: explore o catálogo completo"
          onClick={() => navigate('/atlas')}
          className="group p-6 transition-transform hover:scale-105 hover:border-brand focus-visible:scale-105"
        >
          <p className="font-mono text-xs uppercase tracking-widest text-fossil">Modo Catálogo</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-brand">DinoAtlas</h2>
          <p className="mt-2 text-sm text-paper-soft">Explore o catálogo completo</p>
          <span
            aria-hidden="true"
            className="mt-6 inline-flex text-sm font-bold text-paper transition-colors group-hover:text-brand"
          >
            Abrir Atlas →
          </span>
        </Card>

        <Card
          role="link"
          aria-label="Abrir DinoDex: scanner individual com detalhes"
          onClick={() => navigate('/dex')}
          className="group p-6 transition-transform hover:scale-105 hover:border-brand focus-visible:scale-105"
        >
          <p className="font-mono text-xs uppercase tracking-widest text-fossil">Modo Scanner</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-brand">DinoDex</h2>
          <p className="mt-2 text-sm text-paper-soft">Scanner individual com detalhes</p>
          <span
            aria-hidden="true"
            className="mt-6 inline-flex text-sm font-bold text-paper transition-colors group-hover:text-brand"
          >
            Abrir Scanner →
          </span>
        </Card>
      </div>
    </section>
  )
}
