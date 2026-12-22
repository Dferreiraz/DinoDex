import { http, HttpResponse } from 'msw'
import type {
  Clade,
  Classification,
  Continent,
  Diet,
  Dinosaur,
  Epoch,
  Family,
  Habitat,
  Period,
} from '../../src/lib/types'

const image = (file: string) => `https://res.cloudinary.com/ckntndjo/image/upload/${file}`

export const mockDinosaurs: Dinosaur[] = [
  {
    id: 1,
    name: 'Tyrannosaurus Rex',
    scientificName: 'Tyrannosaurus rex',
    meaning: 'Lagarto Tirano',
    classificationId: 1,
    cladeId: 1,
    familyId: 1,
    periodId: 3,
    epochId: 1,
    dietId: 1,
    habitatId: 1,
    formationId: [1],
    continentId: 1,
    countryId: [1],
    discoveryId: 1,
    museumId: 1,
    imageId: 1,
    length: 12.3,
    height: 4,
    weight: 8400,
    estimatedSpeed: 27,
    species: 'T. rex',
    genus: 'Tyrannosaurus',
    status: 'Válido',
    description: 'Um dos maiores predadores terrestres de todos os tempos.',
    characteristics: ['Visão binocular avançada', 'Mandíbula extremamente poderosa'],
    curiosities: ['Sua mordida podia esmagar ossos.'],
    sources: ['American Museum of Natural History'],
    imagem: image('v1790730807/trex.jpg'),
    thumbnail: image('c_fill,w_400,h_300,f_auto,q_auto/trex.jpg'),
    imageAuthor: 'APK',
    imageLicense: 'Creative Commons Attribution 4.0',
  },
  {
    id: 2,
    name: 'Triceratops',
    scientificName: 'Triceratops horridus',
    meaning: 'Cara com três chifres',
    classificationId: 2,
    cladeId: 2,
    familyId: 2,
    periodId: 3,
    epochId: 1,
    dietId: 2,
    habitatId: 2,
    formationId: [2],
    continentId: 2,
    countryId: [2],
    discoveryId: 2,
    museumId: 2,
    imageId: 2,
    length: 9,
    height: 3,
    weight: 6000,
    estimatedSpeed: 20,
    species: 'T. horridus',
    genus: 'Triceratops',
    status: 'Válido',
    description: 'Herbívoro com três chifres e um grande escudo craniano.',
    characteristics: ['Escudo craniano', 'Três chifres'],
    curiosities: ['Seus fósseis são abundantes na América do Norte.'],
    sources: ['Paleobiology Database'],
    imagem: image('v1/triceratops.jpg'),
    thumbnail: image('c_fill,w_400,h_300,f_auto,q_auto/triceratops.jpg'),
    imageAuthor: 'Dino Artist',
    imageLicense: 'Creative Commons Attribution 4.0',
  },
  {
    id: 3,
    name: 'Velociraptor',
    scientificName: 'Velociraptor mongoliensis',
    meaning: 'Ladrão veloz',
    classificationId: 1,
    cladeId: 1,
    familyId: 3,
    periodId: 2,
    epochId: 2,
    dietId: 1,
    habitatId: 1,
    formationId: [3],
    continentId: 3,
    countryId: [3],
    discoveryId: 3,
    museumId: 3,
    imageId: 3,
    length: 2,
    height: 0.7,
    weight: 15,
    estimatedSpeed: 40,
    species: 'V. mongoliensis',
    genus: 'Velociraptor',
    status: 'Válido',
    description: 'Pequeno terópode ágil com uma garra em forma de foice.',
    characteristics: ['Garra em forma de foice', 'Cauda rígida'],
    curiosities: ['Provavelmente tinha penas.'],
    sources: ['American Museum of Natural History'],
    imagem: image('v1/velociraptor.jpg'),
    thumbnail: image('c_fill,w_400,h_300,f_auto,q_auto/velociraptor.jpg'),
    imageAuthor: 'Dino Artist',
    imageLicense: 'Creative Commons Attribution 4.0',
  },
]

export const mockDiets: Diet[] = [
  { id: 1, name: 'Carnívoro', description: 'Alimentação baseada no consumo de outros animais.' },
  { id: 2, name: 'Herbívoro', description: 'Alimentação baseada no consumo de plantas.' },
  { id: 3, name: 'Onívoro', description: 'Alimentação mista.' },
]

export const mockPeriods: Period[] = [
  {
    id: 1,
    name: 'Triássico',
    startMillionYears: 251.9,
    endMillionYears: 201.3,
    description: 'Primeiro período da Era Mesozoica.',
  },
  {
    id: 2,
    name: 'Jurássico',
    startMillionYears: 201.3,
    endMillionYears: 145,
    description: 'Auge dos grandes saurópodes.',
  },
  {
    id: 3,
    name: 'Cretáceo',
    startMillionYears: 145,
    endMillionYears: 66,
    description: 'Último período da Era Mesozoica.',
  },
]

export const mockFamilies: Family[] = [
  { id: 1, name: 'Tyrannosauridae', description: 'Grandes predadores bípedes.' },
  { id: 2, name: 'Ceratopsidae', description: 'Herbívoros com chifres.' },
  { id: 3, name: 'Dromaeosauridae', description: 'Pequenos terópodes ágeis.' },
]

export const mockClades: Clade[] = [
  { id: 1, name: 'Coelurosauria', description: 'Terópodes próximos das aves.' },
  { id: 2, name: 'Marginocephalia', description: 'Ornitísquios com franja craniana.' },
]

export const mockHabitats: Habitat[] = [
  { id: 1, name: 'Planícies de Inundação', description: 'Áreas ricas em vegetação e umidade.' },
  { id: 2, name: 'Florestas Abertas', description: 'Ambientes com vegetação dispersa.' },
]

export const mockEpochs: Epoch[] = [
  { id: 1, name: 'Cretáceo Superior', periodId: 3, description: 'Época final dos dinossauros.' },
  { id: 2, name: 'Jurássico Superior', periodId: 2, description: 'Apogeu dos saurópodes.' },
]

export const mockClassifications: Classification[] = [
  { id: 1, name: 'Theropoda', description: 'Dinossauros bípedes, a maioria carnívoros.' },
  { id: 2, name: 'Sauropodomorpha', description: 'Pescoço e cauda longos.' },
]

export const mockContinents: Continent[] = [
  { id: 1, name: 'América do Norte', code: 'NA', description: 'Lar de ícones como T. rex.' },
  { id: 2, name: 'América do Sul', code: 'SA', description: 'Grandes saurópodes.' },
]

const list = <T>(data: T[]) =>
  HttpResponse.json({
    success: true,
    data,
    meta: { page: 1, limit: 10, total: data.length, totalPages: 1 },
  })

export const handlers = [
  http.get('*/api/dinosaurs', ({ request }) => {
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 1)
    const limit = Number(url.searchParams.get('limit') ?? 10)

    return HttpResponse.json({
      success: true,
      data: mockDinosaurs,
      meta: { page, limit, total: mockDinosaurs.length, totalPages: 1 },
    })
  }),

  http.get('*/api/dinosaurs/:id', ({ params }) => {
    const dino = mockDinosaurs.find((item) => item.id === Number(params.id))

    if (!dino) {
      return HttpResponse.json(
        { success: false, message: 'Dinossauro não encontrado.' },
        { status: 404 }
      )
    }

    return HttpResponse.json({ success: true, data: dino })
  }),

  http.get('*/api/diets', () => list(mockDiets)),
  http.get('*/api/periods', () => list(mockPeriods)),
  http.get('*/api/families', () => list(mockFamilies)),
  http.get('*/api/clades', () => list(mockClades)),
  http.get('*/api/habitats', () => list(mockHabitats)),
  http.get('*/api/epochs', () => list(mockEpochs)),
  http.get('*/api/classifications', () => list(mockClassifications)),
  http.get('*/api/continents', () => list(mockContinents)),
]
