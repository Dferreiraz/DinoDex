import type { Page } from '@playwright/test'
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
} from '../../../src/lib/types'

const image = (slug: string) => `https://res.cloudinary.com/demo/image/upload/${slug}.jpg`

const baseDino: Dinosaur = {
  id: 1,
  name: 'Base',
  scientificName: 'Base species',
  meaning: 'Espécime base',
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
  length: 10,
  height: 3,
  weight: 1000,
  estimatedSpeed: 25,
  species: 'B. base',
  genus: 'Base',
  status: 'Válido',
  description: 'Espécime de teste do E2E.',
  characteristics: ['Característica A', 'Característica B'],
  curiosities: ['Curiosidade A'],
  sources: ['Fonte A'],
  imagem: image('base'),
  thumbnail: image('base-thumb'),
  imageAuthor: 'E2E',
  imageLicense: 'CC-BY-4.0',
}

/**
 * 100 dinossauros com os mesmos agregados reais: 40 carnívoros, 70 do Cretáceo
 * e 26 na interseção. Evita depender do rate limit da API durante o E2E.
 */
export const e2eDinosaurs: Dinosaur[] = Array.from({ length: 100 }, (_, index) => {
  const id = index + 1
  const dietId = id <= 40 ? 1 : id <= 70 ? 2 : 3
  const periodId = id <= 26 || (id >= 41 && id <= 84) ? 3 : 2
  const name =
    id === 1 ? 'Tyrannosaurus Rex' : id === 2 ? 'Triceratops' : `Espécime ${String(id).padStart(3, '0')}`

  return {
    ...baseDino,
    id,
    name,
    scientificName: `Dino species ${id}`,
    meaning: `Significado ${id}`,
    genus: `Genus${id}`,
    species: `sp. ${id}`,
    dietId,
    periodId,
    familyId: (id % 3) + 1,
    cladeId: (id % 2) + 1,
    habitatId: (id % 2) + 1,
    epochId: (id % 2) + 1,
    classificationId: (id % 2) + 1,
    continentId: (id % 2) + 1,
    imageId: id,
    length: id % 30,
    height: id % 10,
    weight: id * 100,
    estimatedSpeed: 10 + (id % 50),
    imagem: image(`dino-${id}`),
    thumbnail: image(`dino-${id}-thumb`),
  }
})

export const e2eDiets: Diet[] = [
  { id: 1, name: 'Carnívoro', description: 'Carne.' },
  { id: 2, name: 'Herbívoro', description: 'Plantas.' },
  { id: 3, name: 'Onívoro', description: 'Misto.' },
]

export const e2ePeriods: Period[] = [
  { id: 1, name: 'Triássico', startMillionYears: 251.9, endMillionYears: 201.3, description: 'Período inicial.' },
  { id: 2, name: 'Jurássico', startMillionYears: 201.3, endMillionYears: 145, description: 'Período médio.' },
  { id: 3, name: 'Cretáceo', startMillionYears: 145, endMillionYears: 66, description: 'Período final.' },
]

export const e2eFamilies: Family[] = [
  { id: 1, name: 'Tyrannosauridae', description: 'Predadores.' },
  { id: 2, name: 'Ceratopsidae', description: 'Chifres.' },
  { id: 3, name: 'Dromaeosauridae', description: 'Ágeis.' },
]

export const e2eClades: Clade[] = [
  { id: 1, name: 'Coelurosauria', description: 'Terópodes.' },
  { id: 2, name: 'Marginocephalia', description: 'Ornitísquios.' },
]

export const e2eHabitats: Habitat[] = [
  { id: 1, name: 'Planícies de Inundação', description: 'Úmidas.' },
  { id: 2, name: 'Florestas Abertas', description: 'Secas.' },
]

export const e2eEpochs: Epoch[] = [
  { id: 1, name: 'Cretáceo Superior', periodId: 3, description: 'Final.' },
  { id: 2, name: 'Jurássico Superior', periodId: 2, description: 'Médio.' },
]

export const e2eClassifications: Classification[] = [
  { id: 1, name: 'Theropoda', description: 'Bípedes.' },
  { id: 2, name: 'Ornithischia', description: 'Herbívoros.' },
]

export const e2eContinents: Continent[] = [
  { id: 1, name: 'América do Norte', code: 'NA', description: 'Norte.' },
  { id: 2, name: 'América do Sul', code: 'SA', description: 'Sul.' },
]

export async function seedFavorites(page: Page, ids: number[]) {
  await page.addInitScript((favorites) => {
    localStorage.setItem(
      'dinodex-favorites',
      JSON.stringify({ state: { favorites }, version: 1 })
    )
  }, ids)
}

export async function mockApi(page: Page) {
  await page.route('**/res.cloudinary.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#1B3127"/></svg>',
    })
  )

  await page.route('**/api/**', (route) => {
    const url = new URL(route.request().url())
    const path = url.pathname
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
    const list = <T>(data: T[]) =>
      json({ success: true, data, meta: { page: 1, limit: 10, total: data.length, totalPages: 1 } })

    if (path === '/api/dinosaurs') {
      const limit = Number(url.searchParams.get('limit') ?? 10)
      return json({
        success: true,
        data: e2eDinosaurs,
        meta: {
          page: Number(url.searchParams.get('page') ?? 1),
          limit,
          total: e2eDinosaurs.length,
          totalPages: Math.ceil(e2eDinosaurs.length / limit),
        },
      })
    }

    const detail = path.match(/^\/api\/dinosaurs\/(\d+)$/)
    if (detail) {
      const dino = e2eDinosaurs.find((item) => item.id === Number(detail[1]))
      return dino
        ? json({ success: true, data: dino })
        : json({ success: false, message: 'Dinossauro não encontrado.' }, 404)
    }

    if (path === '/api/diets') return list(e2eDiets)
    if (path === '/api/periods') return list(e2ePeriods)
    if (path === '/api/families') return list(e2eFamilies)
    if (path === '/api/clades') return list(e2eClades)
    if (path === '/api/habitats') return list(e2eHabitats)
    if (path === '/api/epochs') return list(e2eEpochs)
    if (path === '/api/classifications') return list(e2eClassifications)
    if (path === '/api/continents') return list(e2eContinents)

    return json({ success: false, message: 'Rota não encontrada.' }, 404)
  })
}
