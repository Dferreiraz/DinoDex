// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import DexPage from '../../src/pages/DexPage'
import { mockDinosaurs } from '../mocks/handlers'
import { server } from '../mocks/server'

afterEach(cleanup)

function renderDex(route: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/dex" element={<DexPage />} />
          <Route path="/dex/:id" element={<DexPage />} />
          <Route path="/atlas" element={<div>Atlas stub</div>} />
          <Route path="/" element={<div>Home stub</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('DexPage', () => {
  it('renderiza o T-Rex em /dex/1 com as 4 abas', async () => {
    renderDex('/dex/1')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })
    ).toBeInTheDocument()
    expect(screen.getAllByRole('tab')).toHaveLength(4)
  })

  it('reutiliza o registro do catálogo sem chamar o endpoint de detalhe', async () => {
    let detailRequests = 0
    server.use(
      http.get('*/api/dinosaurs/:id', () => {
        detailRequests += 1
        return HttpResponse.json({ success: true, data: mockDinosaurs[0] })
      })
    )

    renderDex('/dex/1')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })
    ).toBeInTheDocument()
    expect(detailRequests).toBe(0)
  })

  it('renderiza NotFoundPage para /dex/999', async () => {
    renderDex('/dex/999')

    expect(await screen.findByRole('heading', { name: /404 - Dinossauro não encontrado/ })).toBeInTheDocument()
  })

  it('redireciona /dex?dino=1 para /dex/1', async () => {
    renderDex('/dex?dino=1')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })
    ).toBeInTheDocument()
  })

  it('navega para o próximo dinossauro e move o foco para o título', async () => {
    const user = userEvent.setup()
    renderDex('/dex/1')

    await screen.findByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })
    await user.click(screen.getByRole('button', { name: 'Dinossauro próximo' }))

    const heading = await screen.findByRole('heading', { level: 1, name: 'Triceratops' })
    await waitFor(() => expect(heading).toHaveFocus())
  })

  it('navega circularmente do último para o primeiro', async () => {
    const user = userEvent.setup()
    renderDex('/dex/3')

    await screen.findByRole('heading', { level: 1, name: 'Velociraptor' })
    await user.click(screen.getByRole('button', { name: 'Dinossauro próximo' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })
    ).toBeInTheDocument()
  })

  it('exibe o conteúdo das 4 abas', async () => {
    const user = userEvent.setup()
    renderDex('/dex/1')

    await screen.findByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Descrição')

    await user.click(screen.getByRole('tab', { name: 'Dimensões' }))
    expect(screen.getAllByRole('progressbar')).toHaveLength(4)

    await user.click(screen.getByRole('tab', { name: 'Taxonomia' }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Família')

    await user.click(screen.getByRole('tab', { name: 'Habitat' }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Fontes')
  })

  it('redireciona /dex (sem id) para /dex/1', async () => {
    renderDex('/dex')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })
    ).toBeInTheDocument()
  })

  it('busca rápida por número (#002) e por nome', async () => {
    const user = userEvent.setup()
    renderDex('/dex/1')

    await screen.findByRole('heading', { level: 1, name: 'Tyrannosaurus Rex' })
    const input = screen.getByLabelText('Buscar dinossauro por nome ou número')

    await user.type(input, '#002')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Triceratops' })
    ).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Buscar dinossauro por nome ou número'))
    await user.type(
      screen.getByLabelText('Buscar dinossauro por nome ou número'),
      'velociraptor'
    )
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Velociraptor' })
    ).toBeInTheDocument()
  })
})
