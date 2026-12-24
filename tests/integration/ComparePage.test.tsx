// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import ComparePage from '../../src/pages/ComparePage'

afterEach(cleanup)

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="location-search">{location.search}</div>
}

function renderCompare(route = '/compare') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route
            path="/compare"
            element={
              <>
                <ComparePage />
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

const getSelect = () => screen.getByLabelText('Adicionar espécie')
const getIdsParam = () => {
  const search = screen.getByTestId('location-search').textContent ?? ''
  return new URLSearchParams(search).get('ids')
}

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
    expect(getIdsParam()).toBe('2,3')
  })

  it('lê ?ids= da URL ignorando inválidos, duplicados e excedentes', async () => {
    renderCompare('/compare?ids=1,abc,1,2,0,-3,3,4')

    expect(
      await screen.findByRole('columnheader', { name: /Tyrannosaurus Rex/ })
    ).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Triceratops/ })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Velociraptor/ })).toBeInTheDocument()
    expect(screen.getByText('3/3 selecionadas')).toBeInTheDocument()
    expect(getSelect()).toBeDisabled()
    expect(screen.getAllByRole('columnheader')).toHaveLength(4)
  })

  it('escreve ?ids= na URL ao adicionar, remover e limpar', async () => {
    const user = userEvent.setup()
    renderCompare()

    await screen.findByRole('option', { name: '#001 Tyrannosaurus Rex' })
    await user.selectOptions(getSelect(), '1')
    expect(getIdsParam()).toBe('1')

    await user.selectOptions(getSelect(), '3')
    expect(getIdsParam()).toBe('1,3')

    await user.click(screen.getByRole('button', { name: 'Remover Tyrannosaurus Rex da comparação' }))
    expect(getIdsParam()).toBe('3')

    await user.click(screen.getByRole('button', { name: 'Limpar' }))
    expect(getIdsParam()).toBeNull()
  })
})
