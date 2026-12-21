export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-ink-border bg-ink-alt py-6">
      <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-3 px-4 text-xs text-paper-soft sm:flex-row">
        <p>
          DinoDex © {year} — Desenvolvido por{' '}
          <a
            href="https://github.com/Dferreiraz"
            target="_blank"
            rel="noopener noreferrer"
            className="text-paper underline underline-offset-4 hover:text-brand"
          >
            Dferreiraz
          </a>
          .
        </p>
        <p className="font-mono text-fossil">
          Powered by{' '}
          <a
            href="https://dinoatlasapi.onrender.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-brand"
          >
            DinoAtlas API
          </a>
        </p>
      </div>
    </footer>
  )
}
