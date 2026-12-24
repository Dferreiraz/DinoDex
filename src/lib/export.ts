import type { EnrichedDinosaur } from './types'

const CSV_HEADERS = [
  'id',
  'name',
  'scientificName',
  'period',
  'diet',
  'family',
  'habitat',
  'length',
  'height',
  'weight',
] as const

type CsvHeader = (typeof CSV_HEADERS)[number]

interface FavoriteExportRecord {
  id: number
  name: string
  scientificName: string
  period: string | null
  diet: string | null
  family: string | null
  habitat: string | null
  length: number
  height: number
  weight: number
}

const toExportRecord = (dino: EnrichedDinosaur): FavoriteExportRecord => ({
  id: dino.id,
  name: dino.name,
  scientificName: dino.scientificName,
  period: dino.period?.name ?? null,
  diet: dino.diet?.name ?? null,
  family: dino.family?.name ?? null,
  habitat: dino.habitat?.name ?? null,
  length: dino.length,
  height: dino.height,
  weight: dino.weight,
})

const escapeCsvValue = (value: unknown): string => {
  const text = value === null || value === undefined ? '' : String(value)

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }

  return text
}

export const formatFavoritesAsJson = (dinosaurs: EnrichedDinosaur[]): string =>
  JSON.stringify(dinosaurs.map(toExportRecord), null, 2)

export const formatFavoritesAsCsv = (dinosaurs: EnrichedDinosaur[]): string => {
  const rows = dinosaurs.map((dino) => {
    const record = toExportRecord(dino)
    return CSV_HEADERS.map((header: CsvHeader) => escapeCsvValue(record[header])).join(',')
  })

  return [CSV_HEADERS.join(','), ...rows].join('\n')
}

export const downloadFile = (content: string, filename: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
