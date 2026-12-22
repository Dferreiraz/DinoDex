export const normalizeText = (text: string): string =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export const formatNumber = (num: number): string => new Intl.NumberFormat('pt-BR').format(num)

export const formatMeasurement = (value: number, unit: 'm' | 'kg' | 'km/h'): string => {
  if (!Number.isFinite(value)) return '--'

  const formatted = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value)
  return `${formatted} ${unit}`
}

/**
 * Cloudinary gera o thumbnail com `c_fill` (recorte). Trocar por `c_fit`
 * mantém a imagem inteira dentro das dimensões pedidas.
 */
export const getUncroppedImageUrl = (url: string): string =>
  url.includes('res.cloudinary.com') ? url.replace('c_fill', 'c_fit') : url

export const debounce = <Args extends unknown[]>(
  fn: (...args: Args) => void,
  ms: number
): ((...args: Args) => void) => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  return (...args: Args) => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), ms)
  }
}
