// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AtlasPage from '../../src/pages/AtlasPage'
import type { Dinosaur } from '../../src/lib/types'
import { mockDinosaurs } from '../mocks/handlers'
import { server } from '../mocks/server'

afterEach(cleanup)

/**
 * Fixture determinística de 100 dinossauros que reproduz os agregados reais:
 * 40 carnívoros, 70 do Cretáceo e 26 na interseção (dieta 1 + período 3).
 */
const dinosaurs: Dinosaur[] = Array.from({ length: 100 }, (_, index) => {
  const id = index + 1
  const dietId = id <= 40 ? 1 : id <= 70 ? 2 : 3
  const periodId = id <= 26 || (id >= 41 && id <= 84) ? 3 : 2
  const base = mockDinosaurs[index % mockDinosaurs.length]

  return {
    ...base,
    id,
    name: id === 1 ? 'Triceratops' : `Espécime ${String(id).padStart(3, '0')}`,
    scientificName: `Dino species ${id}`,
    genus: `Genus${id}`,
    species: `sp. ${id}`,
    dietId,
    periodId,
    familyId: (id % 3) + 1,
    cladeId: (id % 2) + 1,
    habitatId: (id % 2) + 1,
    imageId: id,
  }
})

beforeEach(() => {
  server.use(
    http.get('*/api/dinosaurs', ({ request }) => {
      const url = new URL(request.url)

      return HttpResponse.json({
        success: true,
        data: dinosaurs,
        meta: {
          page: Number(url.searchParams.get('page') ?? 1),
          limit: Number(url.searchParams.get('limit') ?? 10),
          total: dinosaurs.length,
          totalPages: 1,
        },
      })
    })
  )
})

function DexStub() {
  const { id } = useParams()
  return <div>Dex page {id}</div>
}

function renderAtlas(route = '/atlas') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/atlas" element={<AtlasPage />} />
          <Route path="/dex/:id" element={<DexStub />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

const getCards = () => screen.findAllByRole('button', { name: /Ver detalhes de/ })

describe('AtlasPage', () => {
  it('renderiza 24 cards na primeira página', async () => {
    renderAtlas()

    expect(await getCards()).toHaveLength(24)
    expect(await screen.findAllByText('100 dinossauros encontrados')).not.toHaveLength(0)
    expect(screen.getByText('Página 1 de 5')).toBeInTheDocument()
  })

  it('filtra pela busca (search=triceratops → 1 resultado)', async () => {
    renderAtlas('/atlas?search=triceratops')

    expect(await getCards()).toHaveLength(1)
    expect(await screen.findAllByText('1 dinossauro encontrado')).not.toHaveLength(0)
    expect(screen.getByRole('heading', { name: 'Triceratops' })).toBeInTheDocument()
  })

  it('combina filtros de dieta e período (dietId=1&periodId=3 → 26 resultados)', async () => {
    renderAtlas('/atlas?dietId=1&periodId=3')

    expect(await screen.findAllByText('26 dinossauros encontrados')).not.toHaveLength(0)
    expect(await getCards()).toHaveLength(24)
    expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()
  })

  it('navega para a próxima página', async () => {
    const user = userEvent.setup()
    renderAtlas()

    await getCards()
    await user.click(screen.getByRole('button', { name: 'Próxima página' }))

    expect(await screen.findByText('Página 2 de 5')).toBeInTheDocument()
    expect(await getCards()).toHaveLength(24)
  })

  it('expõe 12 opções de ordenação e restaura sort/order da URL', async () => {
    renderAtlas('/atlas?sort=id&order=desc')

    const select = screen.getByLabelText('Ordenar por')
    expect(select).toHaveValue('id:desc')
    expect(within(select).getAllByRole('option')).toHaveLength(12)
    expect((await getCards())[0]).toHaveAccessibleName(/Espécime 100/)
  })

  it('abre o modal ao clicar em um card e fecha com ESC', async () => {
    const user = userEvent.setup()
    renderAtlas()

    const cards = await getCards()
    await user.click(cards[0])

    expect(await screen.findByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('navega para o Scanner a partir do modal', async () => {
    const user = userEvent.setup()
    renderAtlas()

    const cards = await getCards()
    await user.click(cards[0])
    await user.click(await screen.findByRole('link', { name: /no Scanner/ }))

    expect(await screen.findByText('Dex page 2')).toBeInTheDocument()
  })
})
