export default function HomePage() {
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-16">
      <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-ink-border bg-ink-card px-3 py-1 font-mono text-xs uppercase text-fossil">
        <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
        Arquivo paleontológico interativo
      </p>
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Bem-vindo ao <span className="text-brand">DinoDex v2</span>
      </h1>
      <p className="mt-4 max-w-2xl text-paper-soft">
        A enciclopédia interativa de dinossauros está sendo reconstruída em React, TypeScript e
        Tailwind CSS.
      </p>
    </section>
  )
}
