import type {
  Clade,
  Classification,
  Continent,
  Diet,
  Dinosaur,
  EnrichedDinosaur,
  Epoch,
  Family,
  Habitat,
  Period,
} from './types'

export interface LookupMaps {
  dietsMap: Map<number, Diet>
  periodsMap: Map<number, Period>
  familiesMap: Map<number, Family>
  cladesMap: Map<number, Clade>
  habitatsMap: Map<number, Habitat>
  epochsMap: Map<number, Epoch>
  classificationsMap: Map<number, Classification>
  continentsMap: Map<number, Continent>
}

const toMap = <T extends { id: number }>(items: T[]): Map<number, T> =>
  new Map(items.map((item) => [item.id, item]))

export const buildLookupMaps = (
  diets: Diet[],
  periods: Period[],
  families: Family[],
  clades: Clade[],
  habitats: Habitat[],
  epochs: Epoch[] = [],
  classifications: Classification[] = [],
  continents: Continent[] = []
): LookupMaps => ({
  dietsMap: toMap(diets),
  periodsMap: toMap(periods),
  familiesMap: toMap(families),
  cladesMap: toMap(clades),
  habitatsMap: toMap(habitats),
  epochsMap: toMap(epochs),
  classificationsMap: toMap(classifications),
  continentsMap: toMap(continents),
})

export const enrichDinosaur = (dino: Dinosaur, maps: LookupMaps): EnrichedDinosaur => ({
  ...dino,
  diet: maps.dietsMap.get(dino.dietId) ?? null,
  period: maps.periodsMap.get(dino.periodId) ?? null,
  family: maps.familiesMap.get(dino.familyId) ?? null,
  clade: maps.cladesMap.get(dino.cladeId) ?? null,
  habitat: maps.habitatsMap.get(dino.habitatId) ?? null,
  epoch: maps.epochsMap.get(dino.epochId) ?? null,
  classification: maps.classificationsMap.get(dino.classificationId) ?? null,
  continent: maps.continentsMap.get(dino.continentId) ?? null,
})

export const enrichDinosaurs = (dinos: Dinosaur[], maps: LookupMaps): EnrichedDinosaur[] =>
  dinos.map((dino) => enrichDinosaur(dino, maps))
