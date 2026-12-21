import { describe, expect, it } from 'vitest'
import { ApiRequestError } from '../../src/lib/api'
import {
  cladesQueryOptions,
  classificationsQueryOptions,
  continentsQueryOptions,
  dietsQueryOptions,
  dinosaurQueryOptions,
  dinosaursQueryOptions,
  epochsQueryOptions,
  familiesQueryOptions,
  habitatsQueryOptions,
  periodsQueryOptions,
} from '../../src/lib/queries'

describe('queryOptions', () => {
  it('define as query keys esperadas', () => {
    expect(dinosaursQueryOptions({ limit: 100 }).queryKey).toEqual([
      'dinosaurs',
      { limit: 100 },
    ])
    expect(dinosaurQueryOptions(1).queryKey).toEqual(['dinosaur', 1])
    expect(dietsQueryOptions().queryKey).toEqual(['diets'])
    expect(periodsQueryOptions().queryKey).toEqual(['periods'])
    expect(familiesQueryOptions().queryKey).toEqual(['families'])
    expect(cladesQueryOptions().queryKey).toEqual(['clades'])
    expect(habitatsQueryOptions().queryKey).toEqual(['habitats'])
    expect(epochsQueryOptions().queryKey).toEqual(['epochs'])
    expect(classificationsQueryOptions().queryKey).toEqual(['classifications'])
    expect(continentsQueryOptions().queryKey).toEqual(['continents'])
  })

  it('não repete retry em 404, mas repete outros erros até 2 vezes', () => {
    const retry = dinosaurQueryOptions(1).retry as (
      failureCount: number,
      error: Error
    ) => boolean

    expect(retry(0, new ApiRequestError('não encontrado', 404))).toBe(false)
    expect(retry(0, new Error('network'))).toBe(true)
    expect(retry(1, new Error('network'))).toBe(true)
    expect(retry(2, new Error('network'))).toBe(false)
  })
})
