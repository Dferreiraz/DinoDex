const API_BASE_URL = 'https://dinoatlasapi.onrender.com/'
const CACHE_KEY = 'dinodex_species_cache_v4'

const ACTIVE_TAB_CLASSES = ['bg-dino-laranja', 'text-dino-forest', 'font-bold']
const INACTIVE_TAB_CLASSES = ['bg-dino-card', 'hover:bg-dino-card-alt', 'border', 'border-dino-borda', 'text-dino-bone-suave', 'font-medium']

const elements = {
    currentYear: document.getElementById('current-year'),
    searchForm: document.getElementById('search-form'),
    searchInput: document.getElementById('search-input'),
    loadingLeft: document.getElementById('loading-left'),
    loadingRight: document.getElementById('loading-right'),
    dinoNum: document.getElementById('dino-num'),
    dinoPeriod: document.getElementById('dino-period'),
    dinoName: document.getElementById('dino-name'),
    imgPlaceholder: document.getElementById('img-placeholder'),
    dinoImg: document.getElementById('dino-img'),
    typeRow: document.getElementById('type-row'),
    statLength: document.getElementById('stat-length'),
    statWeight: document.getElementById('stat-weight'),
    statEra: document.getElementById('stat-era'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn'),
    miniScreen: document.getElementById('mini-screen'),
    tabList: document.getElementById('tab-list'),
    infoName: document.getElementById('info-name'),
    infoNum: document.getElementById('info-num'),
    infoDiet: document.getElementById('info-diet'),
    infoDimensions: document.getElementById('info-dimensions'),
    infoDesc: document.getElementById('info-desc'),
    statsContainer: document.getElementById('stats-container'),
    taxonomyContainer: document.getElementById('taxonomy-container'),
    traitsContainer: document.getElementById('traits-container'),
    regionVal: document.getElementById('region-val'),
    periodVal: document.getElementById('period-val'),
    habitatVal: document.getElementById('habitat-val'),
    discoveryVal: document.getElementById('discovery-val'),
    tagsList: document.getElementById('tags-list'),
    navAbout: document.getElementById('nav-about'),
    aboutModal: document.getElementById('about-modal'),
    closeAboutBtn: document.getElementById('close-about-btn')
}

let allDinosaurs = []
let currentIndex = 0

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

const formatNumber = (num) => `#${String(num).padStart(3, '0')}`

const formatMeasurement = (value, unit) => {
    if (value === null || value === undefined || value === '') return '--'
    const text = String(value).trim()
    return /[a-zA-Z]/.test(text) ? text : `${text} ${unit}`
}

const parseNumericValue = (value) => {
    if (typeof value === 'number') return value
    if (!value) return 0
    const parsed = parseFloat(String(value).replace(',', '.').replace(/[^\d.]/g, ''))
    return Number.isFinite(parsed) ? parsed : 0
}

const normalizeDino = (raw, index) => {
    const number = Number(raw.id ?? raw.number ?? raw.numero ?? index + 1)
    const name = extractText(raw.name || raw.nome, `Espécime ${number}`)

    return {
        id: raw.id ?? number,
        number,
        name,
        diet: extractText(raw.diet || raw.dieta || raw.dietType, 'Desconhecida'),
        period: extractText(raw.period || raw.periodo || raw.era || raw.geologicalPeriod, 'Mesozoico'),
        era: extractText(raw.era || raw.epoch || raw.epoca || raw.period || raw.periodo, '--'),
        family: extractText(raw.family || raw.familia || raw.taxonomy?.family, '--'),
        order: extractText(raw.order || raw.ordem || raw.taxonomy?.order, '--'),
        clade: extractText(raw.clade || raw.clado || raw.suborder || raw.subordem, '--'),
        genus: extractText(raw.genus || raw.genero, name ? String(name).split(' ')[0] : '--'),
        length: raw.length ?? raw.comprimento ?? raw.dimensions?.length ?? '',
        height: raw.height ?? raw.altura ?? raw.dimensions?.height ?? '',
        weight: raw.weight ?? raw.peso ?? raw.dimensions?.weight ?? '',
        locomotion: extractText(raw.locomotion || raw.locomocao || raw.posture || raw.postura, '--'),
        features: raw.features || raw.caracteristicas || raw.traits || [],
        region: extractText(raw.region || raw.regiao || raw.location || raw.localizacao, '--'),
        habitat: extractText(raw.habitat || raw.environment || raw.ambiente, '--'),
        discoveredBy: extractText(raw.discoveredBy || raw.descobertoPor || raw.year || raw.ano, '--'),
        description: extractText(raw.description || raw.descricao || raw.about, 'Registro paleontológico consultado via DinoAtlasAPI.'),
        image: raw.image || raw.imageUrl || raw.image_url || raw.img || raw.imagem || ''
    }
}

const setFooterYear = () => {
    if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear()
    }
}

const setLoading = (isLoading) => {
    elements.loadingLeft?.classList.toggle('hidden', !isLoading)
    elements.loadingRight?.classList.toggle('hidden', !isLoading)
}

const createBadge = (text, variant = 'diet') => {
    const badge = document.createElement('span')
    const baseClasses = 'px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase'
    const variantClasses =
        variant === 'diet'
            ? 'bg-dino-laranja text-dino-forest'
            : 'bg-dino-green text-dino-bone'

    badge.className = `${baseClasses} ${variantClasses}`
    badge.textContent = text
    return badge
}

const renderScaleBars = (dino) => {
    if (!elements.statsContainer) return

    const lengthNum = parseNumericValue(dino.length)
    const heightNum = parseNumericValue(dino.height)
    const weightNum = parseNumericValue(dino.weight)

    const metrics = [
        {
            label: 'Comprimento estimado',
            display: formatMeasurement(dino.length, 'm'),
            percent: Math.min(100, Math.round((lengthNum / 35) * 100))
        },
        {
            label: 'Altura estimada',
            display: formatMeasurement(dino.height, 'm'),
            percent: Math.min(100, Math.round((heightNum / 18) * 100))
        },
        {
            label: 'Massa corporal',
            display: formatMeasurement(dino.weight, 'kg'),
            percent: Math.min(100, Math.round((weightNum / 50000) * 100))
        }
    ]

    elements.statsContainer.innerHTML = ''
    metrics.forEach((item) => {
        const row = document.createElement('div')
        row.className = 'stat-row space-y-1'

        const header = document.createElement('div')
        header.className = 'flex justify-between text-xs font-mono'

        const name = document.createElement('span')
        name.className = 'text-dino-green font-bold uppercase'
        name.textContent = item.label

        const val = document.createElement('span')
        val.className = 'text-dino-forest font-bold'
        val.textContent = item.display

        header.appendChild(name)
        header.appendChild(val)

        const track = document.createElement('div')
        track.className = 'w-full h-2.5 rounded-full bg-dino-forest/15 overflow-hidden'

        const fill = document.createElement('div')
        fill.className = 'h-full rounded-full bg-dino-laranja transition-all duration-300'
        fill.style.width = `${item.display === '--' ? 0 : Math.max(8, item.percent)}%`

        track.appendChild(fill)
        row.appendChild(header)
        row.appendChild(track)
        elements.statsContainer.appendChild(row)
    })
}

const renderKeyValueList = (container, rows) => {
    if (!container) return
    container.innerHTML = ''

    rows.forEach(({ label, value }) => {
        const item = document.createElement('div')
        item.className = 'flex items-center justify-between py-1.5 border-b border-dino-forest/10 last:border-b-0'

        const keyEl = document.createElement('span')
        keyEl.className = 'text-xs font-mono uppercase text-dino-green'
        keyEl.textContent = label

        const valEl = document.createElement('span')
        valEl.className = 'text-xs font-bold text-dino-forest text-right'
        valEl.textContent = value || '--'

        item.appendChild(keyEl)
        item.appendChild(valEl)
        container.appendChild(item)
    })
}

const renderDino = (index) => {
    if (allDinosaurs.length === 0) return

    currentIndex = (index + allDinosaurs.length) % allDinosaurs.length
    const dino = allDinosaurs[currentIndex]

    const formattedNum = formatNumber(dino.number)
    const lengthText = formatMeasurement(dino.length, 'm')
    const weightText = formatMeasurement(dino.weight, 'kg')

    elements.dinoNum.textContent = `Nº ${String(dino.number).padStart(3, '0')}`
    elements.dinoPeriod.textContent = dino.period
    elements.dinoName.textContent = dino.name
    elements.miniScreen.textContent = `${formattedNum} ${dino.name} // dados carregados`

    if (dino.image) {
        elements.dinoImg.src = dino.image
        elements.dinoImg.alt = dino.name
        elements.dinoImg.classList.remove('hidden')
        elements.imgPlaceholder.classList.add('hidden')
        elements.dinoImg.onerror = () => {
            elements.dinoImg.classList.add('hidden')
            elements.imgPlaceholder.classList.remove('hidden')
        }
    } else {
        elements.dinoImg.classList.add('hidden')
        elements.imgPlaceholder.classList.remove('hidden')
    }

    elements.typeRow.innerHTML = ''
    if (dino.diet) elements.typeRow.appendChild(createBadge(dino.diet, 'diet'))
    if (dino.period) elements.typeRow.appendChild(createBadge(dino.period, 'period'))

    elements.statLength.textContent = lengthText
    elements.statWeight.textContent = weightText
    elements.statEra.textContent = dino.period

    elements.infoName.textContent = dino.name
    elements.infoNum.textContent = formattedNum
    elements.infoDiet.textContent = dino.diet
    elements.infoDimensions.textContent = `${lengthText} / ${weightText}`
    elements.infoDesc.textContent = dino.description

    renderScaleBars(dino)

    renderKeyValueList(elements.taxonomyContainer, [
        { label: 'Ordem', value: dino.order },
        { label: 'Clado / Subordem', value: dino.clade },
        { label: 'Família', value: dino.family },
        { label: 'Gênero', value: dino.genus }
    ])

    const featuresText = Array.isArray(dino.features) && dino.features.length > 0
        ? dino.features.join(', ')
        : typeof dino.features === 'string' && dino.features
            ? dino.features
            : 'Estrutura esquelética típica do grupo'

    renderKeyValueList(elements.traitsContainer, [
        { label: 'Locomoção', value: dino.locomotion },
        { label: 'Alimentação', value: dino.diet },
        { label: 'Altura', value: formatMeasurement(dino.height, 'm') },
        { label: 'Características', value: featuresText }
    ])

    elements.regionVal.textContent = dino.region
    elements.periodVal.textContent = dino.period
    elements.habitatVal.textContent = dino.habitat
    elements.discoveryVal.textContent = dino.discoveredBy

    elements.tagsList.innerHTML = ''
    ;[dino.diet, dino.period, dino.family]
        .filter((tag) => tag && tag !== '--')
        .forEach((tag) => {
            elements.tagsList.appendChild(createBadge(tag, 'period'))
        })
}

const switchTab = (tabName) => {
    const buttons = elements.tabList?.querySelectorAll('.tab-btn') || []
    const panes = document.querySelectorAll('.tab-pane')

    buttons.forEach((btn) => {
        const isSelected = btn.dataset.tab === tabName
        btn.setAttribute('aria-selected', String(isSelected))
        btn.classList.remove(...ACTIVE_TAB_CLASSES, ...INACTIVE_TAB_CLASSES)
        btn.classList.add(...(isSelected ? ACTIVE_TAB_CLASSES : INACTIVE_TAB_CLASSES))
    })

    panes.forEach((pane) => {
        const isTarget = pane.id === `pane-${tabName}`
        pane.classList.toggle('hidden', !isTarget)
        pane.classList.toggle('active', isTarget)
    })
}

const searchSpecimen = (query) => {
    const term = normalizeText(query).replace(/^#/, '')
    if (!term || allDinosaurs.length === 0) return

    const foundIndex = allDinosaurs.findIndex((dino) => {
        const byNumber = String(dino.number) === term || String(dino.id) === term
        const byName = normalizeText(dino.name).includes(term)
        return byNumber || byName
    })

    if (foundIndex !== -1) {
        renderDino(foundIndex)
    } else if (elements.miniScreen) {
        elements.miniScreen.textContent = `Espécime "${query}" não encontrado`
    }
}

const loadScannerData = async () => {
    setLoading(true)

    try {
        const cached = sessionStorage.getItem(CACHE_KEY)
        let rawList = null

        if (cached) {
            try {
                const parsed = JSON.parse(cached)
                if (Array.isArray(parsed) && parsed.length > 0) {
                    rawList = parsed
                }
            } catch {
                sessionStorage.removeItem(CACHE_KEY)
            }
        }

        if (!rawList) {
            rawList = await fetchAllDinosaurs()
            if (rawList.length > 0) {
                sessionStorage.setItem(CACHE_KEY, JSON.stringify(rawList))
            }
        }

        allDinosaurs = rawList.map(normalizeDino)

        const params = new URLSearchParams(window.location.search)
        const requestedDino = params.get('dino')

        if (requestedDino) {
            const targetIndex = allDinosaurs.findIndex(
                (d) => String(d.number) === requestedDino || normalizeText(d.name) === normalizeText(requestedDino)
            )
            renderDino(targetIndex !== -1 ? targetIndex : 0)
        } else {
            renderDino(0)
        }
    } catch {
        if (elements.miniScreen) {
            elements.miniScreen.textContent = 'Erro de conexão com DinoAtlasAPI'
        }
    } finally {
        setLoading(false)
    }
}

const bindEvents = () => {
    elements.searchForm?.addEventListener('submit', (event) => {
        event.preventDefault()
        searchSpecimen(elements.searchInput?.value || '')
    })

    elements.prevBtn?.addEventListener('click', () => renderDino(currentIndex - 1))
    elements.nextBtn?.addEventListener('click', () => renderDino(currentIndex + 1))

    elements.tabList?.addEventListener('click', (event) => {
        const button = event.target.closest('.tab-btn')
        if (!button) return
        switchTab(button.dataset.tab)
    })

    elements.navAbout?.addEventListener('click', () => {
        elements.aboutModal?.classList.remove('hidden')
    })

    elements.closeAboutBtn?.addEventListener('click', () => {
        elements.aboutModal?.classList.add('hidden')
    })

    elements.aboutModal?.addEventListener('click', (event) => {
        if (event.target === elements.aboutModal) {
            elements.aboutModal.classList.add('hidden')
        }
    })

    document.addEventListener('keydown', (event) => {
        if (document.activeElement === elements.searchInput) return

        if (event.key === 'ArrowLeft') renderDino(currentIndex - 1)
        if (event.key === 'ArrowRight') renderDino(currentIndex + 1)
        if (event.key === 'Escape') elements.aboutModal?.classList.add('hidden')
    })
}

document.addEventListener('DOMContentLoaded', () => {
    setFooterYear()
    bindEvents()
    loadScannerData()
})