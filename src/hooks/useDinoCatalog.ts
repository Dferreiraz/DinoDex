import { useQueries, useQuery, type UseQueryResult } from '@tanstack/react-query'
import { useMemo } from 'react'
import { buildLookupMaps, enrichDinosaurs, type LookupMaps } from '../lib/lookups'
import {
  cladesQueryOptions,
  classificationsQueryOptions,
  continentsQueryOptions,
  dietsQueryOptions,
  dinosaursQueryOptions,
  epochsQueryOptions,
  familiesQueryOptions,
  habitatsQueryOptions,
  periodsQueryOptions,
} from '../lib/queries'
import type {
  Clade,
  Classification,
  Continent,
  Diet,
  EnrichedDinosaur,
  Epoch,
  Family,
  Habitat,
  ListResponse,
  Period,
} from '../lib/types'

interface DinoCatalogResult {
  dinosaurs: EnrichedDinosaur[]
  isLoading: boolean
  isError: boolean
  error: Error | null
  maps: LookupMaps
  refetch: () => void
}

export const useDinoCatalog = (): DinoCatalogResult => {
  const dinosaursQuery = useQuery(dinosaursQueryOptions({ limit: 100 }))
  // A ordem do array define os tipos abaixo; useQueries não preserva a tupla
  // quando as queryOptions vêm de factories distintas.
  const [
    dietsQuery,
    periodsQuery,
    familiesQuery,
    cladesQuery,
    habitatsQuery,
    epochsQuery,
    classificationsQuery,
    continentsQuery,
  ] = useQueries({
    queries: [
      dietsQueryOptions(),
      periodsQueryOptions(),
      familiesQueryOptions(),
      cladesQueryOptions(),
      habitatsQueryOptions(),
      epochsQueryOptions(),
      classificationsQueryOptions(),
      continentsQueryOptions(),
    ],
  }) as [
    UseQueryResult<ListResponse<Diet>>,
    UseQueryResult<ListResponse<Period>>,
    UseQueryResult<ListResponse<Family>>,
    UseQueryResult<ListResponse<Clade>>,
    UseQueryResult<ListResponse<Habitat>>,
    UseQueryResult<ListResponse<Epoch>>,
    UseQueryResult<ListResponse<Classification>>,
    UseQueryResult<ListResponse<Continent>>,
  ]

  const maps = useMemo(
    () =>
      buildLookupMaps(
        dietsQuery.data?.data ?? [],
        periodsQuery.data?.data ?? [],
        familiesQuery.data?.data ?? [],
        cladesQuery.data?.data ?? [],
        habitatsQuery.data?.data ?? [],
        epochsQuery.data?.data ?? [],
        classificationsQuery.data?.data ?? [],
        continentsQuery.data?.data ?? []
      ),
    [
      dietsQuery.data,
      periodsQuery.data,
      familiesQuery.data,
      cladesQuery.data,
      habitatsQuery.data,
      epochsQuery.data,
      classificationsQuery.data,
      continentsQuery.data,
    ]
  )

  const dinosaurs = useMemo(
    () => (dinosaursQuery.data ? enrichDinosaurs(dinosaursQuery.data.data, maps) : []),
    [dinosaursQuery.data, maps]
  )

  const lookupResults = [
    dietsQuery,
    periodsQuery,
    familiesQuery,
    cladesQuery,
    habitatsQuery,
    epochsQuery,
    classificationsQuery,
    continentsQuery,
  ]
  const isLoading = dinosaursQuery.isLoading || lookupResults.some((query) => query.isLoading)
  const isError = dinosaursQuery.isError || lookupResults.some((query) => query.isError)
  const error = dinosaursQuery.error ?? lookupResults.find((query) => query.error)?.error ?? null

  const refetch = () => {
    void dinosaursQuery.refetch()
    lookupResults.forEach((query) => void query.refetch())
  }

  return { dinosaurs, isLoading, isError, error, maps, refetch }
}
