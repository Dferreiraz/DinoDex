import { describe, expect, it } from 'vitest'
import {
  buildLookupMaps,
  enrichDinosaur,
  enrichDinosaurs,
} from '../../src/lib/lookups'
import {
  mockClades,
  mockClassifications,
  mockContinents,
  mockDiets,
  mockDinosaurs,
  mockEpochs,
  mockFamilies,
  mockHabitats,
  mockPeriods,
} from '../mocks/handlers'

const maps = buildLookupMaps(mockDiets, mockPeriods, mockFamilies, mockClades, mockHabitats)

describe('buildLookupMaps', () => {
  it('indexa cada coleção por id', () => {
    expect(maps.dietsMap.get(1)?.name).toBe('Carnívoro')
    expect(maps.periodsMap.get(3)?.name).toBe('Cretáceo')
    expect(maps.familiesMap.get(1)?.name).toBe('Tyrannosauridae')
    expect(maps.cladesMap.get(1)?.name).toBe('Coelurosauria')
    expect(maps.habitatsMap.get(1)?.name).toBe('Planícies de Inundação')
  })

  it('mantém o tamanho das coleções originais', () => {
    expect(maps.dietsMap.size).toBe(mockDiets.length)
    expect(maps.periodsMap.size).toBe(mockPeriods.length)
    expect(maps.familiesMap.size).toBe(mockFamilies.length)
    expect(maps.cladesMap.size).toBe(mockClades.length)
    expect(maps.habitatsMap.size).toBe(mockHabitats.length)
  })
})

describe('enrichDinosaur', () => {
  it('resolve IDs válidos para os objetos de lookup', () => {
    const enriched = enrichDinosaur(mockDinosaurs[0], maps)

    expect(enriched.diet?.name).toBe('Carnívoro')
    expect(enriched.period?.name).toBe('Cretáceo')
    expect(enriched.family?.name).toBe('Tyrannosauridae')
    expect(enriched.clade?.name).toBe('Coelurosauria')
    expect(enriched.habitat?.name).toBe('Planícies de Inundação')
  })

  it('preserva os campos originais do dinossauro', () => {
    const enriched = enrichDinosaur(mockDinosaurs[0], maps)

    expect(enriched.id).toBe(1)
    expect(enriched.name).toBe('Tyrannosaurus Rex')
    expect(enriched.continentId).toBe(1)
    expect(enriched.countryId).toEqual([1])
  })

  it('retorna null para IDs inexistentes', () => {
    const enriched = enrichDinosaur({ ...mockDinosaurs[0], dietId: 999 }, maps)

    expect(enriched.diet).toBeNull()
    expect(enriched.period).not.toBeNull()
  })

  it('retorna null quando os mapas estão vazios', () => {
    const emptyMaps = buildLookupMaps([], [], [], [], [])
    const enriched = enrichDinosaur(mockDinosaurs[0], emptyMaps)

    expect(enriched.diet).toBeNull()
    expect(enriched.period).toBeNull()
    expect(enriched.family).toBeNull()
    expect(enriched.clade).toBeNull()
    expect(enriched.habitat).toBeNull()
    expect(enriched.epoch).toBeNull()
    expect(enriched.classification).toBeNull()
    expect(enriched.continent).toBeNull()
  })

  it('resolve apenas os mapas preenchidos', () => {
    const partialMaps = buildLookupMaps([mockDiets[0]], [], [], [], [])
    const enriched = enrichDinosaur(mockDinosaurs[0], partialMaps)

    expect(enriched.diet?.name).toBe('Carnívoro')
    expect(enriched.period).toBeNull()
  })

  it('resolve época, classificação e continente quando fornecidos', () => {
    const fullMaps = buildLookupMaps(
      mockDiets,
      mockPeriods,
      mockFamilies,
      mockClades,
      mockHabitats,
      mockEpochs,
      mockClassifications,
      mockContinents
    )
    const enriched = enrichDinosaur(mockDinosaurs[0], fullMaps)

    expect(enriched.epoch?.name).toBe('Cretáceo Superior')
    expect(enriched.classification?.name).toBe('Theropoda')
    expect(enriched.continent?.name).toBe('América do Norte')
  })
})

describe('enrichDinosaurs', () => {
  it('enriquece todos os itens do array', () => {
    const enriched = enrichDinosaurs(mockDinosaurs, maps)

    expect(enriched).toHaveLength(mockDinosaurs.length)
    expect(enriched.every((dino) => dino.period !== null)).toBe(true)
    expect(enriched.map((dino) => dino.id)).toEqual([1, 2, 3])
  })
})
