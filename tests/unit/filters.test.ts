import { describe, expect, it } from 'vitest'
import { filterDinosaurs, paginate, sortDinosaurs } from '../../src/lib/filters'
import { buildLookupMaps, enrichDinosaur, enrichDinosaurs } from '../../src/lib/lookups'
import {
  mockClades,
  mockDiets,
  mockDinosaurs,
  mockFamilies,
  mockHabitats,
  mockPeriods,
} from '../mocks/handlers'

const maps = buildLookupMaps(mockDiets, mockPeriods, mockFamilies, mockClades, mockHabitats)
const dinos = enrichDinosaurs(mockDinosaurs, maps)

const baseFilters = { search: '', dietId: null, periodId: null }

describe('filterDinosaurs', () => {
  it('busca por nome sem diferenciar maiúsculas', () => {
    expect(filterDinosaurs(dinos, { ...baseFilters, search: 'TRICER' }).map((d) => d.id)).toEqual([
      2,
    ])
  })

  it('busca por nome científico e espécie', () => {
    expect(filterDinosaurs(dinos, { ...baseFilters, search: 'horridus' }).map((d) => d.id)).toEqual([
      2,
    ])
    expect(filterDinosaurs(dinos, { ...baseFilters, search: 'rex' }).map((d) => d.id)).toEqual([1])
  })

  it('busca é acento-insensível', () => {
    const accented = enrichDinosaur({ ...mockDinosaurs[0], name: 'Tyrannosaurus Ácido' }, maps)
    expect(filterDinosaurs([accented], { ...baseFilters, search: 'acido' })).toHaveLength(1)
  })

  it('filtra por dieta', () => {
    const result = filterDinosaurs(dinos, { ...baseFilters, dietId: 1 })
    expect(result.map((d) => d.name)).toEqual(['Tyrannosaurus Rex', 'Velociraptor'])
  })

  it('filtra por período', () => {
    const result = filterDinosaurs(dinos, { ...baseFilters, periodId: 2 })
    expect(result.map((d) => d.name)).toEqual(['Velociraptor'])
  })

  it('combina dieta e período com AND', () => {
    const result = filterDinosaurs(dinos, { ...baseFilters, dietId: 1, periodId: 3 })
    expect(result.map((d) => d.name)).toEqual(['Tyrannosaurus Rex'])
  })

  it('retorna a lista inteira sem filtros', () => {
    expect(filterDinosaurs(dinos, baseFilters)).toHaveLength(dinos.length)
  })

  it('trata busca vazia ou composta só por espaços como "sem filtro"', () => {
    expect(filterDinosaurs(dinos, { ...baseFilters, search: '' })).toHaveLength(dinos.length)
    expect(filterDinosaurs(dinos, { ...baseFilters, search: '   ' })).toHaveLength(dinos.length)
  })

  it('é case-insensitive com acentos mistos', () => {
    const accented = enrichDinosaur({ ...mockDinosaurs[0], name: 'Tyrannosaurus Ácido' }, maps)

    expect(filterDinosaurs([accented], { ...baseFilters, search: 'ÁCIDO' })).toHaveLength(1)
    expect(filterDinosaurs([accented], { ...baseFilters, search: 'acido' })).toHaveLength(1)
  })
})

describe('sortDinosaurs', () => {
  it('ordena por nome asc/desc', () => {
    expect(sortDinosaurs(dinos, 'name', 'asc').map((d) => d.name)).toEqual([
      'Triceratops',
      'Tyrannosaurus Rex',
      'Velociraptor',
    ])
    expect(sortDinosaurs(dinos, 'name', 'desc')[0].name).toBe('Velociraptor')
  })

  it('ordena por comprimento crescente', () => {
    expect(sortDinosaurs(dinos, 'length', 'asc').map((d) => d.length)).toEqual([2, 9, 12.3])
  })

  it('não muta o array original', () => {
    const original = dinos.map((d) => d.id)
    sortDinosaurs(dinos, 'weight', 'desc')
    expect(dinos.map((d) => d.id)).toEqual(original)
  })

  it('ordena por peso desc e velocidade asc', () => {
    expect(sortDinosaurs(dinos, 'weight', 'desc').map((d) => d.weight)).toEqual([8400, 6000, 15])
    expect(sortDinosaurs(dinos, 'estimatedSpeed', 'asc').map((d) => d.estimatedSpeed)).toEqual([
      20, 27, 40,
    ])
  })

  it('ordena por numeração (id) asc e desc', () => {
    expect(sortDinosaurs(dinos, 'id', 'asc').map((d) => d.id)).toEqual([1, 2, 3])
    expect(sortDinosaurs(dinos, 'id', 'desc').map((d) => d.id)).toEqual([3, 2, 1])
  })

  it('ordena comprimento, peso e altura asc', () => {
    expect(sortDinosaurs(dinos, 'length', 'asc').map((d) => d.length)).toEqual([2, 9, 12.3])
    expect(sortDinosaurs(dinos, 'weight', 'asc').map((d) => d.weight)).toEqual([15, 6000, 8400])
    expect(sortDinosaurs(dinos, 'height', 'asc').map((d) => d.height)).toEqual([0.7, 3, 4])
  })

  it('mantém medidas ausentes/inválidas no final em asc e desc', () => {
    const missing = {
      ...dinos[0],
      id: 99,
      length: null,
      weight: undefined,
      height: Number.NaN,
    } as unknown as (typeof dinos)[number]

    const withMissing = [...dinos, missing]

    for (const field of ['length', 'weight', 'height'] as const) {
      const asc = sortDinosaurs(withMissing, field, 'asc')
      const desc = sortDinosaurs(withMissing, field, 'desc')

      expect(asc[asc.length - 1].id).toBe(99)
      expect(desc[desc.length - 1].id).toBe(99)
    }
  })
})

describe('paginate', () => {
  it('fatia os itens por página', () => {
    const result = paginate(dinos, 1, 2)
    expect(result.items).toHaveLength(2)
    expect(result.total).toBe(3)
    expect(result.totalPages).toBe(2)
  })

  it('clampa páginas fora do intervalo', () => {
    expect(paginate(dinos, 99, 2).page).toBe(2)
    expect(paginate(dinos, 0, 2).page).toBe(1)
  })

  it('lida com lista vazia', () => {
    const result = paginate([], 1, 24)
    expect(result.items).toEqual([])
    expect(result.totalPages).toBe(1)
    expect(result.total).toBe(0)
  })
})
