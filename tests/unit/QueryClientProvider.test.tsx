// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import QueryClientProvider from '../../src/lib/QueryClientProvider'

afterEach(cleanup)

describe('QueryClientProvider', () => {
  it('renderiza os children', () => {
    render(
      <QueryClientProvider>
        <span>conteúdo</span>
      </QueryClientProvider>
    )

    expect(screen.getByText('conteúdo')).toBeInTheDocument()
  })
})
