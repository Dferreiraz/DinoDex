// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadFile, formatFavoritesAsCsv, formatFavoritesAsJson } from '../../src/lib/export'
import { buildLookupMaps, enrichDinosaur } from '../../src/lib/lookups'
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

afterEach(() => {
  vi.restoreAllMocks()
})

const maps = buildLookupMaps(
  mockDiets,
  mockPeriods,
  mockFamilies,
  mockClades,
  mockHabitats,
  mockEpochs,
  mockClassifications,
  mockContinents
)

const tRex = enrichDinosaur(mockDinosaurs[0], maps)

describe('formatFavoritesAsJson', () => {
  it('exporta apenas os campos da coleção com JSON indentado', () => {
    const parsed = JSON.parse(formatFavoritesAsJson([tRex]))

    expect(parsed).toEqual([
      {
        id: 1,
        name: 'Tyrannosaurus Rex',
        scientificName: 'Tyrannosaurus rex',
        period: 'Cretáceo',
        diet: 'Carnívoro',
        family: 'Tyrannosauridae',
        habitat: 'Planícies de Inundação',
        length: 12.3,
        height: 4,
        weight: 8400,
      },
    ])
    expect(formatFavoritesAsJson([tRex])).toContain('\n  {')
  })

  it('retorna lista vazia e usa null para lookups ausentes', () => {
    expect(formatFavoritesAsJson([])).toBe('[]')

    const orphan = enrichDinosaur({ ...mockDinosaurs[0], dietId: 999, periodId: 999 }, maps)
    const [record] = JSON.parse(formatFavoritesAsJson([orphan]))

    expect(record.diet).toBeNull()
    expect(record.period).toBeNull()
  })
})

describe('formatFavoritesAsCsv', () => {
  it('gera cabeçalho e linha com escape de vírgulas, aspas e quebras de linha', () => {
    const messy = enrichDinosaur(
      { ...mockDinosaurs[0], name: 'T-Rex, "Rei"\nLinha nova' },
      maps
    )

    const csv = formatFavoritesAsCsv([messy])

    expect(csv).toBe(
      'id,name,scientificName,period,diet,family,habitat,length,height,weight\n' +
        '1,"T-Rex, ""Rei""\nLinha nova",Tyrannosaurus rex,Cretáceo,Carnívoro,Tyrannosauridae,Planícies de Inundação,12.3,4,8400'
    )
  })

  it('deixa campos de lookup ausentes vazios e retorna só cabeçalho sem itens', () => {
    const orphan = enrichDinosaur({ ...mockDinosaurs[0], dietId: 999, periodId: 999 }, maps)

    expect(formatFavoritesAsCsv([orphan]).split('\n')[1]).toBe(
      '1,Tyrannosaurus Rex,Tyrannosaurus rex,,,Tyrannosauridae,Planícies de Inundação,12.3,4,8400'
    )
    expect(formatFavoritesAsCsv([])).toBe(
      'id,name,scientificName,period,diet,family,habitat,length,height,weight'
    )
  })
})

describe('downloadFile', () => {
  it('cria Blob, dispara o download e revoga a URL', () => {
    const createObjectURL = vi.fn(() => 'blob:dinodex-test')
    const revokeObjectURL = vi.fn()
    const originalCreate = URL.createObjectURL
    const originalRevoke = URL.revokeObjectURL

    Object.defineProperty(URL, 'createObjectURL', {
      value: createObjectURL,
      configurable: true,
      writable: true,
    })
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: revokeObjectURL,
      configurable: true,
      writable: true,
    })

    let clickedDownload = ''
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        clickedDownload = this.download
      })

    try {
      downloadFile('{"id":1}', 'dinodex-favoritos.json', 'application/json')

      expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob))
      expect((createObjectURL.mock.calls[0][0] as Blob).type).toBe('application/json')
      expect(clickSpy).toHaveBeenCalledTimes(1)
      expect(clickedDownload).toBe('dinodex-favoritos.json')
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:dinodex-test')
      expect(document.querySelector('a[download]')).toBeNull()
    } finally {
      Object.defineProperty(URL, 'createObjectURL', {
        value: originalCreate,
        configurable: true,
        writable: true,
      })
      Object.defineProperty(URL, 'revokeObjectURL', {
        value: originalRevoke,
        configurable: true,
        writable: true,
      })
    }
  })
})
