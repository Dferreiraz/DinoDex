// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import FavoritesSidebar from '../../src/components/layout/FavoritesSidebar'
import { useFavoritesStore } from '../../src/stores/favorites'

afterEach(cleanup)

beforeEach(() => {
  localStorage.clear()
  useFavoritesStore.setState({ favorites: [] })
})

function DexStub() {
  const { id } = useParams()
  return <div>Dex {id} stub</div>
}

function renderSidebar(props: { defaultExpanded?: boolean } = {}, route = '/atlas') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/atlas" element={<FavoritesSidebar {...props} />} />
          <Route path="/dex/:id" element={<DexStub />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('FavoritesSidebar', () => {
  it('colapsado mostra apenas o contador', () => {
    useFavoritesStore.setState({ favorites: [1, 2, 3] })
    renderSidebar()

    expect(screen.getByRole('button', { name: 'Expandir favoritos (3)' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Tyrannosaurus Rex/ })).not.toBeInTheDocument()
  })

  it('expande ao clicar no toggle', async () => {
    const user = userEvent.setup()
    useFavoritesStore.setState({ favorites: [1, 2, 3] })
    renderSidebar()

    await user.click(screen.getByRole('button', { name: 'Expandir favoritos (3)' }))

    expect(screen.getByRole('button', { name: 'Recolher favoritos' })).toBeInTheDocument()
    expect(
      await screen.findByRole('link', { name: /Tyrannosaurus Rex/ })
    ).toBeInTheDocument()
  })

  it('lista os 3 favoritos quando defaultExpanded=true', async () => {
    useFavoritesStore.setState({ favorites: [1, 2, 3] })
    renderSidebar({ defaultExpanded: true })

    expect(
      await screen.findByRole('link', { name: /Tyrannosaurus Rex/ })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Triceratops/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Velociraptor/ })).toBeInTheDocument()
    expect(within(screen.getByRole('list')).getAllByRole('link')).toHaveLength(3)
  })

  it('clicar em um item navega para /dex/:id', async () => {
    const user = userEvent.setup()
    useFavoritesStore.setState({ favorites: [1] })
    renderSidebar({ defaultExpanded: true })

    await user.click(await screen.findByRole('link', { name: /Tyrannosaurus Rex/ }))

    expect(await screen.findByText('Dex 1 stub')).toBeInTheDocument()
  })

  it('limpa todos os favoritos com confirmação', async () => {
    const user = userEvent.setup()
    useFavoritesStore.setState({ favorites: [1, 2] })
    renderSidebar({ defaultExpanded: true })

    await screen.findByRole('link', { name: /Tyrannosaurus Rex/ })
    await user.click(screen.getByRole('button', { name: 'Limpar todos' }))
    expect(screen.getByText('Limpar todos os favoritos?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Confirmar' }))

    expect(useFavoritesStore.getState().favorites).toEqual([])
    expect(screen.getByText('Nenhum favorito ainda')).toBeInTheDocument()
  })

  it('mostra estado vazio com link para o Atlas', () => {
    renderSidebar({ defaultExpanded: true })

    expect(screen.getByText('Nenhum favorito ainda')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar Atlas' })).toBeInTheDocument()
  })

  it('link Comparar abre o comparador com até 3 favoritos', async () => {
    useFavoritesStore.setState({ favorites: [1, 2, 3] })
    renderSidebar({ defaultExpanded: true })

    await screen.findByRole('link', { name: /Tyrannosaurus Rex/ })
    expect(screen.getByRole('link', { name: 'Comparar' })).toHaveAttribute(
      'href',
      '/compare?ids=1,2,3'
    )
  })

  it('drawer mobile abre e fecha com Escape', async () => {
    const user = userEvent.setup()
    useFavoritesStore.setState({ favorites: [1] })
    renderSidebar()

    const trigger = screen.getByRole('button', { name: 'Abrir favoritos (1)' })
    await user.click(trigger)

    expect(screen.getByRole('dialog', { name: 'Favoritos' })).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog', { name: 'Favoritos' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})
