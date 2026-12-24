import { useEffect, useState } from 'react'
import type { EnrichedDinosaur } from '../../lib/types'
import { getUncroppedImageUrl } from '../../lib/utils'
import Skeleton from '../ui/Skeleton'

type DinoImageEntity = Pick<EnrichedDinosaur, 'id' | 'name' | 'imagem' | 'thumbnail'>
type ImageStage = 'full' | 'thumbnail' | 'failed'
type ImageStatus = 'loading' | 'loaded' | 'failed'

const getInitialStage = (imagem: string, thumbnail: string): ImageStage =>
  imagem ? 'full' : thumbnail ? 'thumbnail' : 'failed'

interface DinoImageWithFallbackProps {
  dinosaur: DinoImageEntity
  alt?: string
  width?: number
  height?: number
  className?: string
  placeholderClassName?: string
  loading?: 'eager' | 'lazy'
  decoding?: 'async' | 'sync' | 'auto'
  priority?: boolean
  onStatusChange?: (status: ImageStatus) => void
}

export function DinoImageWithFallback({
  dinosaur,
  alt,
  width,
  height,
  className = '',
  placeholderClassName = 'text-sm text-paper-soft',
  loading = 'lazy',
  decoding = 'async',
  priority = false,
  onStatusChange,
}: DinoImageWithFallbackProps) {
  const { id, imagem, thumbnail } = dinosaur
  const [stage, setStage] = useState<ImageStage>(() => getInitialStage(imagem, thumbnail))
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setStage(getInitialStage(imagem, thumbnail))
    setLoaded(false)
  }, [id, imagem, thumbnail])

  const status: ImageStatus = stage === 'failed' ? 'failed' : loaded ? 'loaded' : 'loading'

  useEffect(() => {
    onStatusChange?.(status)
  }, [onStatusChange, status])

  if (stage === 'failed') {
    return <p className={placeholderClassName}>Imagem indisponível</p>
  }

  const src =
    stage === 'full' ? getUncroppedImageUrl(imagem) : getUncroppedImageUrl(thumbnail)

  return (
    <img
      src={src}
      alt={alt ?? dinosaur.name}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      ref={(element) => {
        if (priority) element?.setAttribute('fetchpriority', 'high')
      }}
      className={className}
      onLoad={() => setLoaded(true)}
      onError={() => {
        setLoaded(false)
        setStage((current) => (current === 'full' && thumbnail ? 'thumbnail' : 'failed'))
      }}
    />
  )
}

export default function DinoImage({ dinosaur }: { dinosaur: EnrichedDinosaur }) {
  const { id, imagem, thumbnail } = dinosaur
  const [status, setStatus] = useState<ImageStatus>(() =>
    getInitialStage(imagem, thumbnail) === 'failed' ? 'failed' : 'loading'
  )

  useEffect(() => {
    setStatus(getInitialStage(imagem, thumbnail) === 'failed' ? 'failed' : 'loading')
  }, [id, imagem, thumbnail])

  return (
    <figure>
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-atlas border border-ink-border bg-ink-alt p-3">
        {status === 'loading' && <Skeleton className="absolute inset-0 h-full w-full" />}

        <DinoImageWithFallback
          dinosaur={dinosaur}
          width={800}
          height={600}
          priority
          className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
          onStatusChange={setStatus}
        />
      </div>
      <figcaption className="mt-2 font-mono text-[11px] text-ink/70">
        Imagem: {dinosaur.imageAuthor} — {dinosaur.imageLicense}
      </figcaption>
    </figure>
  )
}
