// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { useFilters } from '../../src/hooks/useFilters'

afterEach(cleanup)

function renderFilters(route = '/atlas') {
  return renderHook(() => ({ filters: useFilters(), location: useLocation() }), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    ),
  })
}

describe('useFilters', () => {
  it('retorna os valores padrão', () => {
    const { result } = renderFilters()

    expect(result.current.filters.filters).toEqual({
      search: '',
      dietId: null,
      periodId: null,
      sort: 'name',
      order: 'asc',
      page: 1,
    })
  })

  it('sincroniza busca, dieta e período com a URL', () => {
    const { result } = renderFilters()

    act(() => result.current.filters.setSearch('trex'))
    expect(result.current.location.search).toBe('?search=trex')

    act(() => result.current.filters.setDietId(1))
    expect(result.current.location.search).toBe('?search=trex&dietId=1')

    act(() => result.current.filters.setPeriodId(3))
    expect(result.current.location.search).toBe('?search=trex&dietId=1&periodId=3')
  })

  it('limpa todos os filtros', () => {
    const { result } = renderFilters('/atlas?search=rex&dietId=1&page=2')

    act(() => result.current.filters.clearFilters())

    expect(result.current.location.search).toBe('')
    expect(result.current.filters.filters.search).toBe('')
    expect(result.current.filters.filters.dietId).toBeNull()
    expect(result.current.filters.filters.page).toBe(1)
  })

  it('volta para a página 1 ao mudar um filtro', () => {
    const { result } = renderFilters()

    act(() => result.current.filters.setPage(3))
    expect(result.current.location.search).toBe('?page=3')

    act(() => result.current.filters.setSearch('rex'))
    expect(result.current.location.search).toBe('?search=rex')
  })

  it('restaura o estado a partir da URL', () => {
    const { result } = renderFilters('/atlas?sort=length&order=desc&page=2&dietId=1')

    expect(result.current.filters.filters).toEqual({
      search: '',
      dietId: 1,
      periodId: null,
      sort: 'length',
      order: 'desc',
      page: 2,
    })
  })

  it('restaura as novas opções de ordenação da URL', () => {
    const cases: [string, string, string][] = [
      ['/atlas?sort=id&order=asc', 'id', 'asc'],
      ['/atlas?sort=id&order=desc', 'id', 'desc'],
      ['/atlas?sort=length&order=asc', 'length', 'asc'],
      ['/atlas?sort=weight&order=asc', 'weight', 'asc'],
      ['/atlas?sort=height&order=asc', 'height', 'asc'],
    ]

    for (const [route, sort, order] of cases) {
      const { result, unmount } = renderFilters(route)
      expect(result.current.filters.filters.sort).toBe(sort)
      expect(result.current.filters.filters.order).toBe(order)
      unmount()
    }
  })
})
