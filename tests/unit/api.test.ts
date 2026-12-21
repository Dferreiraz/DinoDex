import { describe, expect, it } from 'vitest'
import { ApiRequestError, getDinosaur, getDinosaurs, getDiets } from '../../src/lib/api'

describe('api client', () => {
  it('getDinosaurs retorna a lista tipada', async () => {
    const response = await getDinosaurs()

    expect(response.success).toBe(true)
    expect(response.data).toHaveLength(3)
    expect(response.meta).toEqual({ page: 1, limit: 10, total: 3, totalPages: 1 })
  })

  it('getDinosaur(1) retorna o T-Rex', async () => {
    const response = await getDinosaur(1)

    expect(response.data.name).toBe('Tyrannosaurus Rex')
    expect(response.data.dietId).toBe(1)
  })

  it('getDiets retorna as dietas', async () => {
    const response = await getDiets()

    expect(response.data.map((diet) => diet.name)).toContain('Carnívoro')
  })

  it('lança ApiRequestError com a mensagem da API em 404', async () => {
    await expect(getDinosaur(999)).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Dinossauro não encontrado.',
      status: 404,
    })
    await expect(getDinosaur(999)).rejects.toBeInstanceOf(ApiRequestError)
  })
})
