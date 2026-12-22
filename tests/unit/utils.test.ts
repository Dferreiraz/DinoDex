import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  debounce,
  formatMeasurement,
  formatNumber,
  getUncroppedImageUrl,
  normalizeText,
} from '../../src/lib/utils'

afterEach(() => {
  vi.useRealTimers()
})

describe('normalizeText', () => {
  it('converte para minúsculas e remove espaços nas pontas', () => {
    expect(normalizeText('Tyrannosaurus')).toBe('tyrannosaurus')
    expect(normalizeText('Velociraptor')).toBe('velociraptor')
    expect(normalizeText('  DinoDex  ')).toBe('dinodex')
  })

  it('remove acentos', () => {
    expect(normalizeText('Cretáceo')).toBe('cretaceo')
    expect(normalizeText('Carnívoro')).toBe('carnivoro')
    expect(normalizeText('Jurássico')).toBe('jurassico')
  })
})

describe('formatNumber', () => {
  it('formata com separador de milhar pt-BR', () => {
    expect(formatNumber(1000)).toBe('1.000')
    expect(formatNumber(8400)).toBe('8.400')
    expect(formatNumber(42)).toBe('42')
  })
})

describe('formatMeasurement', () => {
  it('formata valores com unidade', () => {
    expect(formatMeasurement(12.3, 'm')).toBe('12,3 m')
    expect(formatMeasurement(8400, 'kg')).toBe('8.400 kg')
  })

  it('retorna placeholder para valores inválidos', () => {
    expect(formatMeasurement(Number.NaN, 'm')).toBe('--')
  })
})

describe('getUncroppedImageUrl', () => {
  it('troca c_fill por c_fit em URLs do Cloudinary', () => {
    const url =
      'https://res.cloudinary.com/demo/image/upload/c_fill,w_400,h_300,f_auto,q_auto/trex.jpg'

    expect(getUncroppedImageUrl(url)).toBe(
      'https://res.cloudinary.com/demo/image/upload/c_fit,w_400,h_300,f_auto,q_auto/trex.jpg'
    )
  })

  it('mantém URLs de outras origens', () => {
    const url = 'https://example.com/images/trex.jpg'
    expect(getUncroppedImageUrl(url)).toBe(url)
  })
})

describe('debounce', () => {
  it('executa apenas a última chamada após o atraso', () => {
    vi.useFakeTimers()
    const calls: string[] = []
    const fn = debounce((value: string) => calls.push(value), 20)

    fn('a')
    fn('b')
    fn('c')

    expect(calls).toEqual([])
    vi.advanceTimersByTime(19)
    expect(calls).toEqual([])
    vi.advanceTimersByTime(1)
    expect(calls).toEqual(['c'])
  })
})
