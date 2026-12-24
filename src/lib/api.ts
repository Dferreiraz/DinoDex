import type {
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

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

const isDinosaur = (value: unknown): value is Dinosaur => {
  if (!isRecord(value)) return false
  if (!isFiniteNumber(value.id) || typeof value.name !== 'string') return false

  if (value.continentId !== undefined && !isFiniteNumber(value.continentId)) return false

  if (
    value.countryId !== undefined &&
    (!Array.isArray(value.countryId) || !value.countryId.every(isFiniteNumber))
  ) {
    return false
  }

  if (
    value.formationId !== undefined &&
    (!Array.isArray(value.formationId) || !value.formationId.every(isFiniteNumber))
  ) {
    return false
  }

  return true
}

const isListResponse = (payload: unknown): boolean =>
  isRecord(payload) && payload.success === true && Array.isArray(payload.data)

const isDinosaurListResponse = (payload: unknown): boolean =>
  isListResponse(payload) && (payload as ListResponse<unknown>).data.every(isDinosaur)

const isDinosaurItemResponse = (payload: unknown): boolean =>
  isRecord(payload) && payload.success === true && isDinosaur(payload.data)

async function request<T>(
  path: string,
  params?: object,
  validate?: (payload: unknown) => boolean
): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(buildUrl(path, params), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    const payload = (await response.json().catch(() => null)) as unknown

    if (!response.ok) {
      const message =
        isRecord(payload) && 'message' in payload
          ? String(payload.message)
          : `Erro HTTP ${response.status}`
      throw new ApiRequestError(message, response.status)
    }

    if (payload === null) {
      throw new ApiRequestError('Resposta inválida da API.', response.status)
    }

    if (isRecord(payload) && payload.success === false) {
      const message =
        typeof payload.message === 'string' ? payload.message : 'Erro retornado pela API.'
      throw new ApiRequestError(message, response.status)
    }

    if (validate && !validate(payload)) {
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
  request<ListResponse<Dinosaur>>('/api/dinosaurs', params, isDinosaurListResponse)

export const getDinosaur = (id: number) =>
  request<ItemResponse<Dinosaur>>(`/api/dinosaurs/${id}`, undefined, isDinosaurItemResponse)

export const getDiets = () => request<ListResponse<Diet>>('/api/diets', undefined, isListResponse)

export const getPeriods = () =>
  request<ListResponse<Period>>('/api/periods', undefined, isListResponse)

export const getFamilies = () =>
  request<ListResponse<Family>>('/api/families', undefined, isListResponse)

export const getClades = () => request<ListResponse<Clade>>('/api/clades', undefined, isListResponse)

export const getHabitats = () =>
  request<ListResponse<Habitat>>('/api/habitats', undefined, isListResponse)

export const getEpochs = () => request<ListResponse<Epoch>>('/api/epochs', undefined, isListResponse)

export const getClassifications = () =>
  request<ListResponse<Classification>>('/api/classifications', undefined, isListResponse)

export const getContinents = () =>
  request<ListResponse<Continent>>('/api/continents', undefined, isListResponse)
