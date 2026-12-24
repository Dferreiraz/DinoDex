// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ErrorBoundary from '../../src/components/ui/ErrorBoundary'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function Bomb() {
  throw new Error('Falha de render')
}

describe('ErrorBoundary', () => {
  it('exibe fallback amigável com botão de recarregar', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText('Algo deu errado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recarregar página' })).toBeInTheDocument()
  })

  it('renderiza os filhos quando não há erro', () => {
    render(
      <ErrorBoundary>
        <p>Conteúdo normal</p>
      </ErrorBoundary>
    )

    expect(screen.getByText('Conteúdo normal')).toBeInTheDocument()
  })
})
