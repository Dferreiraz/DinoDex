// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import ComparePage from '../../src/pages/ComparePage'

afterEach(cleanup)

function renderCompare() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/compare']}>
        <Routes>
          <Route path="/compare" element={<ComparePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

const getSelect = () => screen.getByLabelText('Adicionar espécie')

describe('ComparePage', () => {
  it('compara 2 dinossauros em tabela', async () => {
    const user = userEvent.setup()
    renderCompare()

    await screen.findByRole('option', { name: '#001 Tyrannosaurus Rex' })
    await user.selectOptions(getSelect(), '1')
    await user.selectOptions(getSelect(), '2')

    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Tyrannosaurus Rex/ })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Triceratops/ })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Comprimento' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Dieta' })).toBeInTheDocument()
  })

  it('limita a comparação a 3 dinossauros', async () => {
    const user = userEvent.setup()
    renderCompare()

    await screen.findByRole('option', { name: '#001 Tyrannosaurus Rex' })
    await user.selectOptions(getSelect(), '1')
    await user.selectOptions(getSelect(), '2')
    await user.selectOptions(getSelect(), '3')

    expect(getSelect()).toBeDisabled()
    expect(screen.getByText('3/3 selecionadas')).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(4)
  })

  it('remove um dinossauro pelo badge', async () => {
    const user = userEvent.setup()
    renderCompare()

    await screen.findByRole('option', { name: '#001 Tyrannosaurus Rex' })
    await user.selectOptions(getSelect(), '1')
    await user.selectOptions(getSelect(), '2')
    await user.selectOptions(getSelect(), '3')

    await user.click(screen.getByRole('button', { name: 'Remover Tyrannosaurus Rex da comparação' }))

    expect(screen.queryByRole('columnheader', { name: /Tyrannosaurus Rex/ })).not.toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Triceratops/ })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Velociraptor/ })).toBeInTheDocument()
    expect(getSelect()).not.toBeDisabled()
  })
})
