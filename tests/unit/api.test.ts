import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { ApiRequestError, getDinosaur, getDinosaurs, getDiets } from '../../src/lib/api'
import { mockDinosaurs } from '../mocks/handlers'
import { server } from '../mocks/server'

describe('api client', () => {
  it('getDinosaurs retorna a lista tipada', async () => {
    const response = await getDinosaurs()

    expect(response.success).toBe(true)
    expect(response.data).toHaveLength(3)
    expect(response.meta).toEqual({ page: 1, limit: 10, total: 3, totalPages: 1 })
  })

  it('getDinosaur(1) retorna o T-Rex', async () => {
    const response = await getDinosaur(1)

    expect(response.data.name).toBe('Tyrannosaurus Rex')
    expect(response.data.dietId).toBe(1)
  })

  it('getDiets retorna as dietas', async () => {
    const response = await getDiets()

    expect(response.data.map((diet) => diet.name)).toContain('Carnívoro')
  })

  it('lança ApiRequestError com a mensagem da API em 404', async () => {
    await expect(getDinosaur(999)).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Dinossauro não encontrado.',
      status: 404,
    })
    await expect(getDinosaur(999)).rejects.toBeInstanceOf(ApiRequestError)
  })

  it('propaga a mensagem da API em erro 500', async () => {
    server.use(
      http.get('*/api/dinosaurs', () =>
        HttpResponse.json(
          { success: false, message: 'Erro interno do servidor' },
          { status: 500 }
        )
      )
    )

    await expect(getDinosaurs()).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Erro interno do servidor',
      status: 500,
    })
  })

  it('lança ApiRequestError quando a API retorna success: false com HTTP 200', async () => {
    server.use(
      http.get('*/api/dinosaurs', () =>
        HttpResponse.json({ success: false, message: 'Falha lógica da API' })
      )
    )

    await expect(getDinosaurs()).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Falha lógica da API',
      status: 200,
    })
    await expect(getDinosaurs()).rejects.toBeInstanceOf(ApiRequestError)
  })

  it('rejeita resposta de lista com data que não é array', async () => {
    server.use(
      http.get('*/api/dinosaurs', () =>
        HttpResponse.json({
          success: true,
          data: { id: 1 },
          meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
        })
      )
    )

    await expect(getDinosaurs()).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Resposta inválida da API.',
    })
  })

  it('rejeita lookup com data que não é array', async () => {
    server.use(http.get('*/api/diets', () => HttpResponse.json({ success: true, data: null })))

    await expect(getDiets()).rejects.toThrow('Resposta inválida da API.')
  })

  it('rejeita itens inválidos na lista de dinossauros', async () => {
    server.use(
      http.get('*/api/dinosaurs', () =>
        HttpResponse.json({
          success: true,
          data: [{ ...mockDinosaurs[0], name: null }],
          meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
        })
      )
    )

    await expect(getDinosaurs()).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Resposta inválida da API.',
    })
  })

  it('rejeita dinossauro sem id numérico ou name string', async () => {
    const invalidPayloads = [
      { ...mockDinosaurs[0], id: '1' },
      { ...mockDinosaurs[0], name: 123 },
    ]

    for (const invalid of invalidPayloads) {
      server.use(
        http.get('*/api/dinosaurs/:id', () =>
          HttpResponse.json({ success: true, data: invalid })
        )
      )

      await expect(getDinosaur(1)).rejects.toMatchObject({
        name: 'ApiRequestError',
        message: 'Resposta inválida da API.',
      })
    }
  })

  it('valida continentId escalar e countryId/formationId como arrays', async () => {
    const invalidPayloads = [
      { ...mockDinosaurs[0], continentId: [1] },
      { ...mockDinosaurs[0], countryId: 1 },
      { ...mockDinosaurs[0], formationId: '1' },
    ]

    for (const invalid of invalidPayloads) {
      server.use(
        http.get('*/api/dinosaurs/:id', () =>
          HttpResponse.json({ success: true, data: invalid })
        )
      )

      await expect(getDinosaur(1)).rejects.toMatchObject({
        name: 'ApiRequestError',
        message: 'Resposta inválida da API.',
      })
    }
  })

  it('aborta a requisição após 10s de timeout', async () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'))
            })
          })
      )
    )

    try {
      const outcome = getDinosaurs().then(
        () => null,
        (error: unknown) => error
      )

      await vi.advanceTimersByTimeAsync(10_000)
      const error = await outcome

      expect(error).toMatchObject({ name: 'ApiRequestError', status: 408 })
      expect((error as Error).message).toContain('tempo limite')
    } finally {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    }
  })
})
