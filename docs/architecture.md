# Arquitetura — DinoDex v2

## Princípios

1. **Uma fonte de verdade para dados:** um client tipado, um conjunto de query keys, zero duplicação entre páginas.
2. **URL é estado de UI:** busca, filtros, ordenação e página vivem em `searchParams` (compartilhável, recarregável, com back/forward).
3. **Zustand só para estado do usuário** (favoritos), nunca para dados do servidor.
4. **Raw API ≠ ViewModel:** enriquecer uma única vez com os lookups; a UI nunca vê IDs soltos.
5. **Acessibilidade como critério de pronto**, não polimento final.

## Estrutura de pastas

```text
dinodex-v2/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   └── branding/            # SVGs reaproveitados da v1
│   ├── components/
│   │   ├── ui/                  # Button, Card, Badge, Modal, Tabs, Skeleton, EmptyState, ErrorState
│   │   ├── layout/              # Header, Footer, Sidebar, AppLayout
│   │   └── dino/                # DinoCard, DinoModal, DinoTabs, ScaleBar, DinoImage, SearchBar, FilterBar
│   ├── hooks/
│   │   ├── useDinoCatalog.ts    # lista + lookups enriquecidos
│   │   ├── useDino.ts           # um dinossauro por id
│   │   ├── useFilters.ts        # filtros/paginação/ordenação via URL
│   │   └── useFavorites.ts
│   ├── lib/
│   │   ├── api.ts               # fetch tipado: getDinosaurs, getDinosaur, getLookups
│   │   ├── queries.ts           # queryOptions, query keys, staleTime/retry
│   │   ├── lookups.ts           # buildLookupMaps + enrichDinosaur
│   │   ├── types.ts             # contrato da API (ver docs/api-contract.md)
│   │   ├── schemas.ts           # Zod (opcional, validação na borda)
│   │   ├── utils.ts             # normalizeText, formatNumber, formatMeasurement, clamp
│   │   └── constants.ts         # API_BASE_URL (env), PAGE_SIZE, SORT_OPTIONS
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── AtlasPage.tsx
│   │   ├── DexPage.tsx
│   │   ├── FavoritesPage.tsx    # v2.1
│   │   └── NotFoundPage.tsx
│   ├── stores/
│   │   └── favorites.ts         # Zustand + persist(localStorage)
│   ├── router.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tests/
│   ├── unit/                   # Vitest + RTL + MSW
│   └── e2e/                    # Playwright
├── docs/
│   ├── api-contract.md
│   ├── architecture.md
│   ├── stack-decisions.md
│   ├── roadmap.md
│   └── quality.md
├── .env.example                # VITE_API_BASE_URL
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── eslint.config.js
├── .prettierrc
├── playwright.config.ts
└── README.md
```

## Fluxo de dados

```text
API (100 dinossauros + lookups)
        │  TanStack Query (cache, retry, dedupe)
        ▼
api.ts (fetch + tipos) → lookups.ts (Map id→nome) → EnrichedDinosaur
        │
        ├── AtlasPage: useFilters (URL) → filtra/ordena/pagina no cliente
        └── DexPage: /dex/:id → índice no array → abas
```

```ts
export interface EnrichedDinosaur extends Dinosaur {
  diet: Diet | null
  period: Period | null
  family: Family | null
  clade: Clade | null
  habitat: Habitat | null
}
```

## Estratégia MVP

- **1 request** `GET /api/dinosaurs?limit=100` + **5 lookups em paralelo** (`/api/diets`, `/api/periods`, `/api/families`, `/api/clades`, `/api/habitats`) via `Promise.all`.
- Tudo cacheado pelo TanStack Query (`staleTime` alto, dados praticamente estáticos) e persistido em memória durante a sessão.
- Com 100 itens, filtrar/ordenar no cliente com `normalizeText` é instantâneo e funciona após o primeiro load.
- Os parâmetros server-side (`search`, `dietId`, `periodId`, `sort`...) ficam implementados no `api.ts` para quando a base crescer.
- Rate limit da API: 100 req/15 min → o MVP consome ~6 requests por sessão, com folga.

## Rotas

| Rota | Página | Notas |
|---|---|---|
| `/` | HomePage | Hero + cards dos dois modos + métricas |
| `/atlas` | AtlasPage | `?q=&diet=&period=&sort=&order=&page=` |
| `/dex/:id` | DexPage | `id` numérico; aba opcional via `?tab=info` |
| `/favorites` | FavoritesPage | v2.1 |
| `/dex?dino=1` | Redirect | Legado v1 → `/dex/1` |
| `*` | NotFoundPage | 404 |

## Decisões de arquitetura

| Decisão | Escolha | Alternativas | Justificativa |
|---|---|---|---|
| **TanStack Query vs SWR** | TanStack Query | SWR, fetch manual | `retry`, `staleTime`, estados `isLoading/isError`, cache por key, deduplicação e DevTools. SWR é menor, mas menos completo para queries dependentes (lista → lookups → enrich). Substitui ~200 linhas do v1. |
| **Zustand vs Context** | Zustand (só favoritos) | Context, Redux | Context re-renderiza a árvore inteira a cada mudança; Zustand tem selector granular e `persist` para `localStorage` sem boilerplate. Redux é excesso. |
| **React Router vs páginas estáticas** | React Router | TanStack Router, multi-page | Rotas reais (`/dex/:id`), deep link, redirect legado e layout compartilhado. TanStack Router é ótimo, mas aumenta a superfície de aprendizado sem ganho no MVP. |
| **TypeScript vs JSDoc** | TypeScript strict | JSDoc, JS puro | O contrato tem 32 campos e armadilhas (`continentId` escalar × `countryId` array). Tipos evitam os bugs de contrato do v1. |
| **Tailwind build vs CDN** | Tailwind CLI (plugin Vite) | CDN | O CDN gera CSS em runtime, sem purge e não é recomendado para produção. |
| **Filtro cliente vs servidor** | Cliente no MVP | Server-side | 100 itens; busca acento-insensível local; zero latência. Server-side pronto no client para escala. |
| **Estado de filtros** | URL (`useSearchParams`) | Zustand/Context | Compartilhável; back/forward funcionam; deep link. |
| **Env** | `VITE_API_BASE_URL` | Hardcoded | Elimina as 8 ocorrências hardcoded do v1. |
