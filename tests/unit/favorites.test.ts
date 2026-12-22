// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { useFavoritesStore } from '../../src/stores/favorites'

describe('favorites store', () => {
  beforeEach(() => {
    localStorage.clear()
    useFavoritesStore.setState({ favorites: [] })
  })

  it('adiciona e remove favoritos com toggleFavorite', () => {
    useFavoritesStore.getState().toggleFavorite(1)
    expect(useFavoritesStore.getState().favorites).toEqual([1])

    useFavoritesStore.getState().toggleFavorite(1)
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  it('isFavorite reflete o estado atual', () => {
    expect(useFavoritesStore.getState().isFavorite(5)).toBe(false)

    useFavoritesStore.getState().toggleFavorite(5)
    expect(useFavoritesStore.getState().isFavorite(5)).toBe(true)

    useFavoritesStore.getState().toggleFavorite(5)
    expect(useFavoritesStore.getState().isFavorite(5)).toBe(false)
  })

  it('limpa todos os favoritos', () => {
    useFavoritesStore.getState().toggleFavorite(1)
    useFavoritesStore.getState().toggleFavorite(2)

    useFavoritesStore.getState().clearFavorites()

    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  it('persiste no localStorage e reidrata após reload', async () => {
    useFavoritesStore.getState().toggleFavorite(7)

    const stored = localStorage.getItem('dinodex-favorites')
    expect(stored).toContain('7')

    useFavoritesStore.setState({ favorites: [] })
    localStorage.setItem('dinodex-favorites', stored as string)
    await useFavoritesStore.persist.rehydrate()

    expect(useFavoritesStore.getState().favorites).toEqual([7])
  })
})
