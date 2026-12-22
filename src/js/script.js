const API_BASE_URL = 'https://dinoatlasapi.onrender.com/'
const CACHE_KEY = 'dinodex_species_cache_v4'

const elements = {
    currentYear: document.getElementById('current-year'),
    statSpecies: document.getElementById('stat-species'),
    statPeriods: document.getElementById('stat-periods'),
    statFamilies: document.getElementById('stat-families')
}

const setFooterYear = () => {
    if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear()
    }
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

const fetchAllDinosaurs = async () => {
    const firstRes = await fetch(`${API_BASE_URL}/api/dinosaurs`)
    if (!firstRes.ok) throw new Error('Falha ao consultar DinoAtlasAPI')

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
            pageNumbers.map((page) => fetch(`${API_BASE_URL}/api/dinosaurs?page=${page}`))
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

    if (hasMore || firstList.length === 10) {
        let page = 2
        while (page <= 50) {
            const res = await fetch(`${API_BASE_URL}/api/dinosaurs?page=${page}`)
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

            if (addedCount === 0 || list.length < pageSize) break
            page += 1
        }
    }

    return combined
}

const normalizePeriod = (rawPeriod) => {
    if (!rawPeriod) return null
    const value = String(rawPeriod).toLowerCase()

    if (value.includes('triass') || value.includes('triáss')) return 'triassico'
    if (value.includes('jurass') || value.includes('juráss')) return 'jurassico'
    if (value.includes('cretac') || value.includes('cretác')) return 'cretaceo'

    return value.trim()
}

const extractPeriod = (dino) => {
    const period =
        dino?.period ||
        dino?.periodo ||
        dino?.era ||
        dino?.geologicalPeriod

    return normalizePeriod(period)
}

const extractFamily = (dino) => {
    const family =
        dino?.family ||
        dino?.familia ||
        dino?.taxonomy?.family ||
        dino?.taxonomia?.familia

    return family ? String(family).trim().toLowerCase() : null
}

const updateMetrics = (dinoList) => {
    if (!Array.isArray(dinoList) || dinoList.length === 0) return

    const uniquePeriods = new Set(dinoList.map(extractPeriod).filter(Boolean))
    const uniqueFamilies = new Set(dinoList.map(extractFamily).filter(Boolean))

    if (elements.statSpecies) {
        elements.statSpecies.textContent = dinoList.length
    }

    if (elements.statPeriods) {
        elements.statPeriods.textContent = uniquePeriods.size || 3
    }

    if (elements.statFamilies) {
        elements.statFamilies.textContent = uniqueFamilies.size || 16
    }
}

const loadMetrics = async () => {
    const cached = sessionStorage.getItem(CACHE_KEY)
    if (cached) {
        try {
            const parsed = JSON.parse(cached)
            if (Array.isArray(parsed) && parsed.length > 0) {
                updateMetrics(parsed)
                return
            }
        } catch {
            sessionStorage.removeItem(CACHE_KEY)
        }
    }

    try {
        const dinoList = await fetchAllDinosaurs()
        if (dinoList.length > 0) {
            updateMetrics(dinoList)
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(dinoList))
        }
    } catch {}
}

document.addEventListener('DOMContentLoaded', () => {
    setFooterYear()
    loadMetrics()
})