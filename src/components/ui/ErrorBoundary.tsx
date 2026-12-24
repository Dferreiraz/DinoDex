import { Component, type ErrorInfo, type ReactNode } from 'react'
import EmptyState from './EmptyState'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erro não tratado na aplicação:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="mx-auto max-w-[1180px] px-4 py-16" role="alert">
          <EmptyState
            title="Algo deu errado"
            description="Não foi possível exibir esta página. Recarregue para continuar explorando o acervo."
            action={
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-atlas-sm bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-light"
              >
                Recarregar página
              </button>
            }
          />
        </section>
      )
    }

    return this.props.children
  }
}
