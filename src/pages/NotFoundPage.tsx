import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-24 text-center">
      <p className="font-mono text-sm uppercase tracking-widest text-fossil">Erro 404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        404 - Dinossauro não encontrado
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-paper-soft">
        Este registro não existe no acervo ou foi extinto da URL.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex rounded-atlas-sm bg-brand px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
      >
        Voltar à página inicial
      </Link>
    </section>
  )
}
