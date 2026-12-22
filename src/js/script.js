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
        elements.statPeriods.textContent = uniquePeriods.size || '—'
    }

    if (elements.statFamilies) {
        elements.statFamilies.textContent = uniqueFamilies.size || '—'
    }
}

const showMetricsError = () => {
    ;[elements.statSpecies, elements.statPeriods, elements.statFamilies].forEach((element) => {
        if (element) element.textContent = '—'
    })
}

const loadMetrics = async () => {
    const cached = readCachedDinosaurs()
    if (cached) {
        updateMetrics(cached)
        return
    }

    try {
        const dinoList = await fetchAllDinosaurs()
        if (dinoList.length === 0) {
            showMetricsError()
            return
        }
        updateMetrics(dinoList)
        writeCachedDinosaurs(dinoList)
    } catch (error) {
        console.error('Falha ao carregar métricas da DinoAtlasAPI:', error)
        showMetricsError()
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setFooterYear()
    loadMetrics()
})
