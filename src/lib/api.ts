import type {
  ApiError,
  Clade,
  Classification,
  Continent,
  Diet,
  Dinosaur,
  Epoch,
  Family,
  Habitat,
  ItemResponse,
  ListResponse,
  Period,
} from './types'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'https://dinoatlasapi.onrender.com'
).replace(/\/$/, '')

const REQUEST_TIMEOUT_MS = 10_000

export type DinosaurSortField =
  | 'id'
  | 'name'
  | 'scientificName'
  | 'meaning'
  | 'classificationId'
  | 'cladeId'
  | 'familyId'
  | 'periodId'
  | 'epochId'
  | 'dietId'
  | 'habitatId'
  | 'continentId'
  | 'discoveryId'
  | 'museumId'
  | 'imageId'
  | 'length'
  | 'height'
  | 'weight'
  | 'estimatedSpeed'
  | 'species'
  | 'genus'
  | 'status'

export interface DinosaurListParams {
  page?: number
  limit?: number
  search?: string
  dietId?: number
  periodId?: number
  familyId?: number
  cladeId?: number
  habitatId?: number
  sort?: DinosaurSortField
  order?: 'asc' | 'desc'
}

export class ApiRequestError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
  }
}

const buildUrl = (path: string, params?: object) => {
  const url = new URL(`${API_BASE_URL}${path}`)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    })
  }

  return url.toString()
}

async function request<T>(path: string, params?: object): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(buildUrl(path, params), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    const payload = (await response.json().catch(() => null)) as T | ApiError | null

    if (!response.ok) {
      const message =
        payload && typeof payload === 'object' && 'message' in payload
          ? String(payload.message)
          : `Erro HTTP ${response.status}`
      throw new ApiRequestError(message, response.status)
    }

    if (payload === null) {
      throw new ApiRequestError('Resposta inválida da API.', response.status)
    }

    return payload as T
  } catch (error) {
    if (controller.signal.aborted) {
      throw new ApiRequestError(
        `A requisição excedeu o tempo limite de ${REQUEST_TIMEOUT_MS / 1000}s.`,
        408
      )
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

export const getDinosaurs = (params?: DinosaurListParams) =>
  request<ListResponse<Dinosaur>>('/api/dinosaurs', params)

export const getDinosaur = (id: number) => request<ItemResponse<Dinosaur>>(`/api/dinosaurs/${id}`)

export const getDiets = () => request<ListResponse<Diet>>('/api/diets')

export const getPeriods = () => request<ListResponse<Period>>('/api/periods')

export const getFamilies = () => request<ListResponse<Family>>('/api/families')

export const getClades = () => request<ListResponse<Clade>>('/api/clades')

export const getHabitats = () => request<ListResponse<Habitat>>('/api/habitats')

export const getEpochs = () => request<ListResponse<Epoch>>('/api/epochs')

export const getClassifications = () =>
  request<ListResponse<Classification>>('/api/classifications')

export const getContinents = () => request<ListResponse<Continent>>('/api/continents')
