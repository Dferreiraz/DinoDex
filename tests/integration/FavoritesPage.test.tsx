// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import FavoritesPage from '../../src/pages/FavoritesPage'
import { useFavoritesStore } from '../../src/stores/favorites'

afterEach(cleanup)

beforeEach(() => {
  localStorage.clear()
  useFavoritesStore.setState({ favorites: [] })
})

function renderFavorites() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/favorites']}>
        <Routes>
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/atlas" element={<div>Atlas stub</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('FavoritesPage', () => {
  it('mostra o estado vazio sem favoritos', async () => {
    renderFavorites()

    expect(await screen.findByText('Nenhum favorito ainda')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar o Atlas' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Comparar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Exportar JSON' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Exportar CSV' })).not.toBeInTheDocument()
  })

  it('renderiza os dinossauros favoritados', async () => {
    useFavoritesStore.setState({ favorites: [1, 2] })
    renderFavorites()

    expect(await screen.findByText('Tyrannosaurus Rex')).toBeInTheDocument()
    expect(screen.getByText('Triceratops')).toBeInTheDocument()
    expect(screen.getByText('2 espécies')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Comparar' })).toHaveAttribute(
      'href',
      '/compare?ids=1,2'
    )
    expect(screen.getByRole('button', { name: 'Exportar JSON' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Exportar CSV' })).toBeInTheDocument()
  })

  it('link Comparar leva até os 3 primeiros favoritos para o comparador', async () => {
    useFavoritesStore.setState({ favorites: [1, 2, 3] })
    renderFavorites()

    await screen.findByText('Tyrannosaurus Rex')
    expect(screen.getByRole('link', { name: 'Comparar' })).toHaveAttribute(
      'href',
      '/compare?ids=1,2,3'
    )
  })

  it('clicar no coração remove o favorito e volta ao estado vazio', async () => {
    const user = userEvent.setup()
    useFavoritesStore.setState({ favorites: [1] })
    renderFavorites()

    await screen.findByText('Tyrannosaurus Rex')
    await user.click(screen.getByRole('button', { name: 'Remover dos favoritos' }))

    expect(await screen.findByText('Nenhum favorito ainda')).toBeInTheDocument()
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })
})
