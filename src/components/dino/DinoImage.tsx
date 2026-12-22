import { useEffect, useState } from 'react'
import type { EnrichedDinosaur } from '../../lib/types'
import Skeleton from '../ui/Skeleton'

export default function DinoImage({ dinosaur }: { dinosaur: EnrichedDinosaur }) {
  const [src, setSrc] = useState(dinosaur.imagem)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setSrc(dinosaur.imagem)
    setLoaded(false)
    setFailed(false)
  }, [dinosaur.id, dinosaur.imagem])

  return (
    <figure>
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-atlas border border-ink-border bg-ink-alt p-3">
        {!loaded && !failed && <Skeleton className="absolute inset-0 h-full w-full" />}

        {failed ? (
          <p className="text-sm text-paper-soft">Imagem indisponível</p>
        ) : (
          <img
            src={src}
            alt={dinosaur.name}
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            ref={(element) => {
              // React 18 não conhece a prop fetchPriority; o atributo é aplicado no DOM.
              element?.setAttribute('fetchpriority', 'high')
            }}
            className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setLoaded(true)}
            onError={() => {
              if (src !== dinosaur.thumbnail) {
                setSrc(dinosaur.thumbnail)
                setLoaded(false)
              } else {
                setFailed(true)
              }
            }}
          />
        )}
      </div>
      <figcaption className="mt-2 font-mono text-[11px] text-ink/70">
        Imagem: {dinosaur.imageAuthor} — {dinosaur.imageLicense}
      </figcaption>
    </figure>
  )
}
