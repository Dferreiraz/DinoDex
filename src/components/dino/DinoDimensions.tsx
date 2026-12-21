import type { EnrichedDinosaur } from '../../lib/types'
import ScaleBar from './ScaleBar'

export default function DinoDimensions({ dinosaur }: { dinosaur: EnrichedDinosaur }) {
  return (
    <div className="space-y-5">
      <ScaleBar label="Comprimento" value={dinosaur.length} unit="m" max={40} />
      <ScaleBar label="Altura" value={dinosaur.height} unit="m" max={20} />
      <ScaleBar label="Peso" value={dinosaur.weight} unit="kg" max={100000} />
      <ScaleBar
        label="Velocidade estimada"
        value={dinosaur.estimatedSpeed}
        unit="km/h"
        max={60}
        color="bg-fossil"
      />
    </div>
  )
}
