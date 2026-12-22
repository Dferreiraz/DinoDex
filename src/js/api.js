/* Utilitários compartilhados de acesso à DinoAtlasAPI */

const API_BASE_URL = 'https://dinoatlasapi.onrender.com'
const CACHE_KEY = 'dinodex_species_cache_v4'

const buildApiUrl = (path = '') => {
    const normalizedPath = String(path).startsWith('/') ? path : `/${path}`
    return `${API_BASE_URL}${normalizedPath}`
}

const extractListFromPayload = (payload) => {
    if (Array.isArray(payload)) return payload
    if (!payload || typeof payload !== 'object') return []
    return payload.data || payload.dinosaurs || payload.items || payload.results || []
}

const extractPaginationInfo = (payload, currentPage, pageSize) => {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return { hasMore: false, totalPages: currentPage }
    }

    const meta = payload.pagination || payload.meta || payload
    const totalPages = Number(meta.totalPages || meta.total_pages || meta.pages || 0)
    const totalItems = Number(meta.total || meta.totalItems || meta.total_items || meta.count || 0)

    if (totalPages > 0) {
        return { hasMore: currentPage < totalPages, totalPages }
    }

    if (totalItems > 0 && pageSize > 0) {
        const calculatedPages = Math.ceil(totalItems / pageSize)
        return { hasMore: currentPage < calculatedPages, totalPages: calculatedPages }
    }

    return { hasMore: Boolean(meta.hasNextPage || meta.nextPage || meta.next), totalPages: 0 }
}

const normalizeText = (value) => {
    if (!value) return ''
    return String(value)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
}

const extractText = (field, fallback = '') => {
    if (!field) return fallback
    if (Array.isArray(field)) return field.map((item) => extractText(item)).filter(Boolean).join(', ') || fallback
    if (typeof field === 'object') return field.name || field.nome || field.label || field.title || fallback
    return String(field)
}

const formatMeasurement = (value, unit) => {
    if (value === null || value === undefined || value === '') return '--'
    const text = String(value).trim()
    return /[a-zA-Z]/.test(text) ? text : `${text} ${unit}`
}

const formatSpecimenNumber = (num) => `#${String(num).padStart(3, '0')}`

const fetchAllDinosaurs = async () => {
    const firstRes = await fetch(buildApiUrl('/api/dinosaurs'))
    if (!firstRes.ok) throw new Error(`Falha ao consultar DinoAtlasAPI (HTTP ${firstRes.status})`)

    const firstPayload = await firstRes.json()
    const firstList = extractListFromPayload(firstPayload)
    if (firstList.length === 0) return []

    const combined = [...firstList]
    const seenIds = new Set(firstList.map((item, idx) => item.id ?? item.name ?? idx))
    const pageSize = firstList.length
    const { hasMore, totalPages } = extractPaginationInfo(firstPayload, 1, pageSize)

    if (totalPages > 1) {
        const pageNumbers = Array.from({ length: totalPages - 1 }, (_, i) => i + 2)
        const responses = await Promise.all(
            pageNumbers.map((page) => fetch(buildApiUrl(`/api/dinosaurs?page=${page}`)))
        )

        for (const res of responses) {
            if (!res.ok) continue
            const payload = await res.json()
            const list = extractListFromPayload(payload)
            list.forEach((item, idx) => {
                const key = item.id ?? item.name ?? `${combined.length}-${idx}`
                if (!seenIds.has(key)) {
                    seenIds.add(key)
                    combined.push(item)
                }
            })
        }
        return combined
    }

    if (!hasMore) return combined

    let page = 2
    while (page <= 50) {
        const res = await fetch(buildApiUrl(`/api/dinosaurs?page=${page}`))
        if (!res.ok) break

        const payload = await res.json()
        const list = extractListFromPayload(payload)
        if (list.length === 0) break

        let addedCount = 0
        list.forEach((item, idx) => {
            const key = item.id ?? item.name ?? `${page}-${idx}`
            if (!seenIds.has(key)) {
                seenIds.add(key)
                combined.push(item)
                addedCount += 1
            }
        })

        if (addedCount === 0) break
        page += 1
    }

    return combined
}

const readCachedDinosaurs = () => {
    const cached = sessionStorage.getItem(CACHE_KEY)
    if (!cached) return null

    try {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
        /* cache inválido: será descartado abaixo */
    }

    sessionStorage.removeItem(CACHE_KEY)
    return null
}

const writeCachedDinosaurs = (dinoList) => {
    if (Array.isArray(dinoList) && dinoList.length > 0) {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(dinoList))
    }
}
