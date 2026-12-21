// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it } from 'vitest'
import { useDinoCatalog } from '../../src/hooks/useDinoCatalog'
import { server } from '../mocks/server'

afterEach(cleanup)

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return renderHook(() => useDinoCatalog(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  })
}

describe('useDinoCatalog', () => {
  it('começa em loading e resolve os dinossauros enriquecidos', async () => {
    const { result } = setup()

    expect(result.current.isLoading).toBe(true)

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.isError).toBe(false)
    expect(result.current.dinosaurs).toHaveLength(3)
    expect(result.current.dinosaurs[0].diet?.name).toBe('Carnívoro')
    expect(result.current.dinosaurs[0].continent?.name).toBe('América do Norte')
    expect(result.current.maps.dietsMap.size).toBe(3)
    expect(result.current.maps.epochsMap.size).toBe(2)
  })

  it('expõe o estado de erro quando a API falha', async () => {
    server.use(
      http.get('*/api/dinosaurs', () =>
        HttpResponse.json({ success: false, message: 'Falha na API' }, { status: 500 })
      )
    )

    const { result } = setup()

    await waitFor(() => expect(result.current.isError).toBe(true), { timeout: 6000 })

    expect(result.current.error?.message).toBe('Falha na API')
    expect(result.current.dinosaurs).toEqual([])
  })
})
