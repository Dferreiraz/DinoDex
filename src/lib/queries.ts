import { queryOptions } from '@tanstack/react-query'
import {
  ApiRequestError,
  getClades,
  getClassifications,
  getContinents,
  getDiets,
  getDinosaur,
  getDinosaurs,
  getEpochs,
  getFamilies,
  getHabitats,
  getPeriods,
  type DinosaurListParams,
} from './api'

const FIVE_MINUTES = 5 * 60 * 1000
const TEN_MINUTES = 10 * 60 * 1000

export const dinosaursQueryOptions = (params?: DinosaurListParams) =>
  queryOptions({
    queryKey: ['dinosaurs', params],
    queryFn: () => getDinosaurs(params),
    staleTime: FIVE_MINUTES,
    retry: 2,
  })

export const dinosaurQueryOptions = (id: number) =>
  queryOptions({
    queryKey: ['dinosaur', id],
    queryFn: () => getDinosaur(id),
    staleTime: FIVE_MINUTES,
    retry: (failureCount, error) => {
      if (error instanceof ApiRequestError && error.status === 404) return false
      return failureCount < 2
    },
  })

export const dietsQueryOptions = () =>
  queryOptions({
    queryKey: ['diets'],
    queryFn: getDiets,
    staleTime: TEN_MINUTES,
  })

export const periodsQueryOptions = () =>
  queryOptions({
    queryKey: ['periods'],
    queryFn: getPeriods,
    staleTime: TEN_MINUTES,
  })

export const familiesQueryOptions = () =>
  queryOptions({
    queryKey: ['families'],
    queryFn: getFamilies,
    staleTime: TEN_MINUTES,
  })

export const cladesQueryOptions = () =>
  queryOptions({
    queryKey: ['clades'],
    queryFn: getClades,
    staleTime: TEN_MINUTES,
  })

export const habitatsQueryOptions = () =>
  queryOptions({
    queryKey: ['habitats'],
    queryFn: getHabitats,
    staleTime: TEN_MINUTES,
  })

export const epochsQueryOptions = () =>
  queryOptions({
    queryKey: ['epochs'],
    queryFn: getEpochs,
    staleTime: TEN_MINUTES,
  })

export const classificationsQueryOptions = () =>
  queryOptions({
    queryKey: ['classifications'],
    queryFn: getClassifications,
    staleTime: TEN_MINUTES,
  })

export const continentsQueryOptions = () =>
  queryOptions({
    queryKey: ['continents'],
    queryFn: getContinents,
    staleTime: TEN_MINUTES,
  })
