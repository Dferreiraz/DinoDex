import { useFavorites } from '../../hooks/useFavorites'

interface FavoriteButtonProps {
  id: number
  className?: string
}

export default function FavoriteButton({ id, className = '' }: FavoriteButtonProps) {
  const { favorites, toggleFavorite } = useFavorites()
  const isActive = favorites.includes(id)

  return (
    <button
      type="button"
      aria-pressed={isActive}
      aria-label={isActive ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      onClick={(event) => {
        event.stopPropagation()
        toggleFavorite(id)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') event.stopPropagation()
      }}
      className={`inline-flex items-center justify-center rounded-full border transition-transform hover:scale-110 active:scale-125 ${className}`}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        {isActive ? '♥' : '♡'}
      </span>
    </button>
  )
}
