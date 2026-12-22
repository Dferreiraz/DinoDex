const ACTIVE_PILL_CLASSES = ['bg-dino-laranja', 'text-dino-forest', 'font-bold']
const INACTIVE_PILL_CLASSES = ['bg-dino-card', 'hover:bg-dino-card-alt', 'border', 'border-dino-borda', 'text-dino-bone-suave', 'hover:text-dino-bone', 'font-medium']

const elements = {
    currentYear: document.getElementById('current-year'),
    statSpecies: document.getElementById('stat-species'),
    statFamilies: document.getElementById('stat-families'),
    statPeriods: document.getElementById('stat-periods'),
    searchInput: document.getElementById('search-input'),
    filterBar: document.getElementById('filter-bar'),
    resultsCount: document.getElementById('results-count'),
    loadingStatus: document.getElementById('loading-status'),
    dinoGrid: document.getElementById('dino-grid'),
    emptyState: document.getElementById('empty-state'),
    clearFiltersBtn: document.getElementById('clear-filters-btn'),
    dinoModal: document.getElementById('dino-modal'),
    modalCard: document.getElementById('dino-modal-card'),
    closeModalBtn: document.getElementById('close-modal-btn'),
    modalNum: document.getElementById('modal-num'),
    modalName: document.getElementById('modal-name'),
    modalImg: document.getElementById('modal-img'),
    modalBadges: document.getElementById('modal-badges'),
    modalLength: document.getElementById('modal-length'),
    modalWeight: document.getElementById('modal-weight'),
    modalRegion: document.getElementById('modal-region'),
    modalDesc: document.getElementById('modal-desc'),
    modalScannerLink: document.getElementById('modal-scanner-link')
}

let allDinosaurs = []
let activeFilter = 'todos'
let searchTerm = ''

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

const normalizeDino = (raw, index) => {
    const number = Number(raw.id ?? raw.number ?? raw.numero ?? index + 1)
    const name = extractText(raw.name || raw.nome, `Espécime ${number}`)
    const diet = extractText(raw.diet || raw.dieta || raw.dietType, 'Desconhecida')
    const period = extractText(raw.period || raw.periodo || raw.era || raw.geologicalPeriod, 'Mesozoico')
    const family = extractText(raw.family || raw.familia || raw.taxonomy?.family, '')
    const length = raw.length ?? raw.comprimento ?? raw.dimensions?.length ?? ''
    const weight = raw.weight ?? raw.peso ?? raw.dimensions?.weight ?? ''
    const region = extractText(raw.region || raw.regiao || raw.location || raw.localizacao, '--')
    const description = extractText(raw.description || raw.descricao || raw.about, 'Registro paleontológico catalogado na DinoAtlasAPI.')
    const image = raw.image || raw.imageUrl || raw.image_url || raw.img || raw.imagem || '../assets/branding/dinodex-logo.svg'

    return {
        id: raw.id ?? number,
        number,
        name,
        diet,
        period,
        family,
        length,
        weight,
        region,
        description,
        image
    }
}

const setFooterYear = () => {
    if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear()
    }
}

const updateHeroMetrics = (dinoList) => {
    const uniqueFamilies = new Set(dinoList.map((d) => normalizeText(d.family)).filter(Boolean))
    const uniquePeriods = new Set(
        dinoList
            .map((d) => {
                const p = normalizeText(d.period)
                if (p.includes('triass')) return 'triassico'
                if (p.includes('jurass')) return 'jurassico'
                if (p.includes('cretac')) return 'cretaceo'
                return p
            })
            .filter(Boolean)
    )

    if (elements.statSpecies) elements.statSpecies.textContent = dinoList.length
    if (elements.statFamilies) elements.statFamilies.textContent = uniqueFamilies.size || '—'
    if (elements.statPeriods) elements.statPeriods.textContent = uniquePeriods.size || '—'
}

const createBadge = (label, variant = 'diet') => {
    const span = document.createElement('span')
    const baseClasses = 'px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase'
    const variantClasses =
        variant === 'diet'
            ? 'bg-dino-laranja/20 border border-dino-laranja/40 text-dino-laranja-claro'
            : 'bg-dino-green/40 border border-dino-green text-dino-fossil'

    span.className = `${baseClasses} ${variantClasses}`
    span.textContent = label
    return span
}

let lastFocusedElement = null

const openDinoModal = (dino) => {
    if (!elements.dinoModal) return

    elements.modalNum.textContent = formatSpecimenNumber(dino.number)
    elements.modalName.textContent = dino.name
    elements.modalImg.alt = dino.name
    elements.modalImg.onerror = () => {
        elements.modalImg.onerror = null
        elements.modalImg.src = '../assets/branding/dinodex-logo.svg'
    }
    elements.modalImg.src = dino.image

    elements.modalBadges.innerHTML = ''
    if (dino.diet) elements.modalBadges.appendChild(createBadge(dino.diet, 'diet'))
    if (dino.period) elements.modalBadges.appendChild(createBadge(dino.period, 'period'))
    if (dino.family) elements.modalBadges.appendChild(createBadge(dino.family, 'period'))

    elements.modalLength.textContent = formatMeasurement(dino.length, 'm')
    elements.modalWeight.textContent = formatMeasurement(dino.weight, 'kg')
    elements.modalRegion.textContent = dino.region || '--'
    elements.modalDesc.textContent = dino.description
    elements.modalScannerLink.href = `./dinodex.html?dino=${encodeURIComponent(dino.number)}`

    lastFocusedElement = document.activeElement
    elements.dinoModal.classList.remove('hidden')
    elements.modalCard?.focus()
}

const closeDinoModal = () => {
    if (!elements.dinoModal || elements.dinoModal.classList.contains('hidden')) return

    elements.dinoModal.classList.add('hidden')

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus()
    }
    lastFocusedElement = null
}

const createDinoCard = (dino) => {
    const card = document.createElement('div')
    card.className = 'dino-card group rounded-atlas bg-dino-card border border-dino-borda hover:border-dino-laranja p-4 transition-all duration-200 cursor-pointer shadow-card flex flex-col justify-between'
    card.setAttribute('role', 'button')
    card.setAttribute('tabindex', '0')

    const topRow = document.createElement('div')
    topRow.className = 'flex justify-end'
    const numSpan = document.createElement('span')
    numSpan.className = 'text-xs font-mono text-dino-fossil'
    numSpan.textContent = formatSpecimenNumber(dino.number)
    topRow.appendChild(numSpan)

    const imgWrap = document.createElement('div')
    imgWrap.className = 'h-36 my-3 flex items-center justify-center overflow-hidden'
    const img = document.createElement('img')
    img.alt = dino.name
    img.loading = 'lazy'
    img.className = 'max-h-full max-w-full object-contain group-hover:scale-105 transition-transform'
    img.onerror = () => {
        img.onerror = null
        img.src = '../assets/branding/dinodex-logo.svg'
    }
    img.src = dino.image
    imgWrap.appendChild(img)

    const bottomWrap = document.createElement('div')
    const title = document.createElement('h3')
    title.className = 'dino-name font-bold text-base text-dino-bone capitalize mb-2 truncate'
    title.textContent = dino.name

    const badgesWrap = document.createElement('div')
    badgesWrap.className = 'flex flex-wrap gap-1.5'
    if (dino.diet) badgesWrap.appendChild(createBadge(dino.diet, 'diet'))
    if (dino.period) badgesWrap.appendChild(createBadge(dino.period, 'period'))

    bottomWrap.appendChild(title)
    bottomWrap.appendChild(badgesWrap)

    card.appendChild(topRow)
    card.appendChild(imgWrap)
    card.appendChild(bottomWrap)

    card.addEventListener('click', () => openDinoModal(dino))
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openDinoModal(dino)
        }
    })

    return card
}

const matchesFilter = (dino) => {
    if (activeFilter === 'todos') return true

    const diet = normalizeText(dino.diet)
    const period = normalizeText(dino.period)

    const filterRules = {
        carnivoro: () => diet.includes('carniv'),
        herbivoro: () => diet.includes('herbiv'),
        onivoro: () => diet.includes('oniv') || diet.includes('omniv'),
        piscivoro: () => diet.includes('pisciv'),
        triassico: () => period.includes('triass'),
        jurassico: () => period.includes('jurass'),
        cretaceo: () => period.includes('cretac')
    }

    const rule = filterRules[activeFilter]
    return rule ? rule() : true
}

const matchesSearch = (dino) => {
    if (!searchTerm) return true
    const term = normalizeText(searchTerm).replace(/^#/, '')
    const nameMatch = normalizeText(dino.name).includes(term)
    const numMatch = String(dino.number).includes(term) || formatSpecimenNumber(dino.number).includes(term)
    const familyMatch = normalizeText(dino.family).includes(term)

    return nameMatch || numMatch || familyMatch
}

const renderCatalog = () => {
    if (!elements.dinoGrid) return

    const filtered = allDinosaurs.filter((dino) => matchesFilter(dino) && matchesSearch(dino))

    elements.dinoGrid.innerHTML = ''
    if (elements.resultsCount) {
        elements.resultsCount.textContent = filtered.length
    }

    if (filtered.length === 0) {
        elements.dinoGrid.classList.add('hidden')
        elements.emptyState?.classList.remove('hidden')
        return
    }

    elements.emptyState?.classList.add('hidden')
    elements.dinoGrid.classList.remove('hidden')

    const fragment = document.createDocumentFragment()
    filtered.forEach((dino) => {
        fragment.appendChild(createDinoCard(dino))
    })
    elements.dinoGrid.appendChild(fragment)
}

const setActiveFilterPill = (selectedFilter) => {
    activeFilter = selectedFilter
    const buttons = elements.filterBar?.querySelectorAll('.filter-btn') || []

    buttons.forEach((btn) => {
        const isCurrent = btn.dataset.filter === selectedFilter
        btn.classList.remove(...ACTIVE_PILL_CLASSES, ...INACTIVE_PILL_CLASSES)
        btn.classList.add(...(isCurrent ? ACTIVE_PILL_CLASSES : INACTIVE_PILL_CLASSES))
    })

    renderCatalog()
}

const resetFilters = () => {
    searchTerm = ''
    if (elements.searchInput) {
        elements.searchInput.value = ''
    }
    setActiveFilterPill('todos')
}

const loadCatalog = async () => {
    try {
        let rawList = readCachedDinosaurs()

        if (!rawList) {
            rawList = await fetchAllDinosaurs()
            writeCachedDinosaurs(rawList)
        }

        allDinosaurs = rawList.map(normalizeDino)
        updateHeroMetrics(allDinosaurs)
        renderCatalog()

        if (elements.loadingStatus) {
            elements.loadingStatus.textContent = 'Catálogo sincronizado'
        }
    } catch (error) {
        console.error('Falha ao carregar o catálogo da DinoAtlasAPI:', error)
        if (elements.loadingStatus) {
            elements.loadingStatus.textContent = 'Erro ao carregar dados da API'
        }
    }
}

const bindEvents = () => {
    elements.searchInput?.addEventListener('input', (event) => {
        searchTerm = event.target.value
        renderCatalog()
    })

    elements.filterBar?.addEventListener('click', (event) => {
        const button = event.target.closest('.filter-btn')
        if (!button) return
        setActiveFilterPill(button.dataset.filter)
    })

    elements.clearFiltersBtn?.addEventListener('click', resetFilters)
    elements.closeModalBtn?.addEventListener('click', closeDinoModal)

    elements.dinoModal?.addEventListener('click', (event) => {
        if (event.target === elements.dinoModal) {
            closeDinoModal()
        }
    })

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeDinoModal()
        }
    })
}

document.addEventListener('DOMContentLoaded', () => {
    setFooterYear()
    bindEvents()
    loadCatalog()
})