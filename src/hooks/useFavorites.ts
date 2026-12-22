import { useFavoritesStore } from '../stores/favorites'

export const useFavorites = () => ({
  favorites: useFavoritesStore((state) => state.favorites),
  toggleFavorite: useFavoritesStore((state) => state.toggleFavorite),
  isFavorite: useFavoritesStore((state) => state.isFavorite),
  clearFavorites: useFavoritesStore((state) => state.clearFavorites),
})
