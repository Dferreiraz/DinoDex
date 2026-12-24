# Arquitetura — DinoDex v2

## Princípios

1. **Uma fonte de verdade para dados:** um client tipado, um conjunto de query keys, zero duplicação entre páginas.
2. **URL é estado de UI:** busca, filtros, ordenação e página vivem em `searchParams` (compartilhável, recarregável, com back/forward).
3. **Zustand só para estado do usuário** (favoritos), nunca para dados do servidor.
4. **Raw API ≠ ViewModel:** enriquecer uma única vez com os 8 lookups; a UI nunca vê IDs soltos.
5. **Acessibilidade como critério de pronto**, não polimento final.

## Estrutura de pastas

```text
dinodex-v2/
├── src/
│   ├── assets/
│   │   └── branding/            # logos/marca/fanart WebP e favicon.png
│   ├── components/
│   │   ├── ui/                  # Badge, Card, EmptyState, FilterBar, Modal, SearchBar, Skeleton, Tabs
│   │   ├── layout/              # Header, Footer, AppLayout, FavoritesSidebar
│   │   └── dino/                # DinoCard, DinoModal, DinoImage, DinoInfo, DinoDimensions,
│   │                            # DinoTaxonomy, DinoHabitat, FavoriteButton, ScaleBar
│   ├── hooks/
│   │   ├── useDinoCatalog.ts    # lista + 8 lookups enriquecidos
│   │   ├── useFilters.ts        # filtros/paginação/ordenação via URL
│   │   └── useFavorites.ts
│   ├── lib/
│   │   ├── api.ts               # fetch tipado: getDinosaurs, getDinosaur, get* (lookups)
│   │   ├── queries.ts           # queryOptions, query keys, staleTime/retry
│   │   ├── QueryClientProvider.tsx # QueryClient único e defaults globais
│   │   ├── lookups.ts           # buildLookupMaps + enrichDinosaur/enrichDinosaurs
│   │   ├── types.ts             # contrato da API (ver docs/api-contract.md)
│   │   ├── filters.ts           # filterDinosaurs, sortDinosaurs, paginate
│   │   └── utils.ts             # normalizeText, formatNumber, formatMeasurement,
│   │                            # getUncroppedImageUrl, debounce
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── AtlasPage.tsx
│   │   ├── DexPage.tsx
│   │   ├── FavoritesPage.tsx
│   │   ├── ComparePage.tsx
│   │   └── NotFoundPage.tsx
│   ├── stores/
│   │   └── favorites.ts         # Zustand + persist(localStorage)
│   ├── App.tsx                  # Rotas React Router dentro de AppLayout
│   ├── main.tsx                 # createRoot + StrictMode + QueryClientProvider + BrowserRouter
│   ├── index.css
│   └── vite-env.d.ts
├── tests/
│   ├── unit/                    # Vitest + RTL + MSW
│   ├── integration/             # Páginas com MSW
│   ├── mocks/                   # handlers MSW + server
│   ├── e2e/                     # Playwright + fixtures/api.ts
│   └── setup.ts
├── docs/
│   ├── api-contract.md
│   ├── architecture.md
│   ├── quality.md
│   ├── roadmap.md
│   ├── stack-decisions.md
│   └── screenshots/
├── .env.example                 # VITE_API_BASE_URL
├── .eslintrc.cjs                # ESLint (sem eslint-plugin-jsx-a11y)
├── .prettierrc
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── playwright.config.ts
├── vercel.json
└── README.md
```

Notas:

- O roteamento fica em `src/App.tsx` (com `BrowserRouter` em `src/main.tsx`); não existe `src/router.tsx`.
- O detalhe de um dinossauro é buscado diretamente em `DexPage.tsx` via `dinosaurQueryOptions(id)`; não existe `useDino.ts`.
- Não há validação de schema em runtime (Zod/`schemas.ts` não fazem parte das dependências atuais).
- O favicon é importado de `src/assets/branding/favicon.png`; não existe pasta `public/`.
- A configuração de lint está em `.eslintrc.cjs` (ESLint + `@typescript-eslint` + `react-hooks` + `react-refresh`, sem `eslint-plugin-jsx-a11y`).
- O Tailwind é configurado em `tailwind.config.js` (não `.ts`).

## Fluxo de dados

```text
API (100 dinossauros + 8 lookups)
        │  TanStack Query (cache, retry, dedupe)
        ▼
api.ts (fetch + tipos) → lookups.ts (Map id→nome) → EnrichedDinosaur
        │
        ├── AtlasPage: useFilters (URL) → filtra/ordena/pagina no cliente
        └── DexPage: /dex/:id → detalhe + índice no array → abas
```

```ts
export interface EnrichedDinosaur extends Dinosaur {
  diet: Diet | null
  period: Period | null
  family: Family | null
  clade: Clade | null
  habitat: Habitat | null
  epoch: Epoch | null
  classification: Classification | null
  continent: Continent | null
}
```

## Estratégia MVP

- **1 request** `GET /api/dinosaurs?limit=100` + **8 lookups em paralelo** (`/api/diets`, `/api/periods`, `/api/families`, `/api/clades`, `/api/habitats`, `/api/epochs`, `/api/classifications`, `/api/continents`), total de **9 requisições** na primeira carga, gerenciadas por `useDinoCatalog` com `useQuery` + `useQueries`.
- No Dex, soma-se `GET /api/dinosaurs/:id` via `dinosaurQueryOptions(id)` para obter o detalhe atualizado.
- Tudo cacheado pelo TanStack Query (`staleTime` de 5 min para dinossauros/detalhe e 10 min para lookups, `retry: 2`, `refetchOnWindowFocus: false`) e mantido em memória durante a sessão.
- Com 100 itens, filtrar/ordenar no cliente com `normalizeText` é instantâneo e funciona após o primeiro load.
- Os parâmetros server-side (`search`, `dietId`, `periodId`, `familyId`, `cladeId`, `habitatId`, `sort`, `order`, `page`, `limit`) ficam implementados no client (`src/lib/api.ts`) para quando a base crescer.
- Rate limit da API: 100 req/15 min → a carga inicial consome 9 requisições, com folga.

## Rotas

| Rota | Página | Notas |
|---|---|---|
| `/` | HomePage | Hero + cards dos dois modos + mini cards de ferramentas |
| `/atlas` | AtlasPage | `?search=&dietId=&periodId=&sort=&order=&page=` |
| `/dex` | DexPage | Redireciona para o primeiro espécime do catálogo (fallback `/dex/1`) |
| `/dex/:id` | DexPage | `id` numérico; abas controladas localmente (sem parâmetro de URL) |
| `/dex?dino=1` | DexPage | Redirect legado v1 → `/dex/1` |
| `/favorites` | FavoritesPage | v2.1 |
| `/compare` | ComparePage | v2.1 — comparador de até 3 espécies |
| `*` | NotFoundPage | 404 |

## Decisões de arquitetura

| Decisão | Escolha | Alternativas | Justificativa |
|---|---|---|---|
| **TanStack Query vs SWR** | TanStack Query | SWR, fetch manual | `retry`, `staleTime`, estados `isLoading/isError`, cache por key, deduplicação. Substitui ~200 linhas do v1 e atende queries dependentes (lista → lookups → enrich). |
| **Zustand vs Context** | Zustand (só favoritos) | Context, Redux | Context re-renderiza a árvore inteira a cada mudança; Zustand tem selector granular e `persist` para `localStorage` sem boilerplate. Redux é excesso. |
| **React Router vs páginas estáticas** | React Router | TanStack Router, multi-page | Rotas reais (`/dex/:id`), deep link, redirect legado e layout compartilhado. TanStack Router é ótimo, mas aumenta a superfície de aprendizado sem ganho no MVP. |
| **TypeScript vs JSDoc** | TypeScript strict | JSDoc, JS puro | O contrato tem 32 campos e armadilhas (`continentId` escalar × `countryId` array). Tipos evitam os bugs de contrato do v1. |
| **Tailwind build vs CDN** | Tailwind CLI (PostCSS) | CDN | O CDN gera CSS em runtime, sem purge e não é recomendado para produção. |
| **Filtro cliente vs servidor** | Cliente no MVP | Server-side | 100 itens; busca acento-insensível local; zero latência. Server-side pronto no client para escala. |
| **Estado de filtros** | URL (`useSearchParams`) | Zustand/Context | Compartilhável; back/forward funcionam; deep link. |
| **Env** | `VITE_API_BASE_URL` | Hardcoded | Elimina as 8 ocorrências hardcoded do v1. |
