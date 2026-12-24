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
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions: quality (typecheck/lint/test/build) + lighthouse
├── public/
│   └── icons/                   # ícones PWA (192, 512, maskable e apple-touch-icon)
├── src/
│   ├── assets/
│   │   └── branding/            # logos/marca/fanart WebP e favicon.png
│   ├── components/
│   │   ├── ui/                  # Badge, Card, EmptyState, ErrorBoundary, FilterBar, Modal,
│   │   │                        # SearchBar, Skeleton, Tabs
│   │   ├── layout/              # Header, Footer, AppLayout, FavoritesSidebar
│   │   └── dino/                # DinoCard, DinoModal, DinoImage, DinoInfo, DinoDimensions,
│   │                            # DinoTaxonomy, DinoHabitat, FavoriteButton, ScaleBar
│   ├── hooks/
│   │   ├── useDinoCatalog.ts    # lista + 8 lookups enriquecidos
│   │   ├── useFilters.ts        # filtros/paginação/ordenação via URL
│   │   └── useFavorites.ts
│   ├── lib/
│   │   ├── api.ts               # fetch tipado + validação runtime leve; getDinosaurs, getDinosaur, get* (lookups)
│   │   ├── queries.ts           # queryOptions, query keys, staleTime/retry
│   │   ├── QueryClientProvider.tsx # QueryClient único e defaults globais
│   │   ├── lookups.ts           # buildLookupMaps + enrichDinosaur/enrichDinosaurs
│   │   ├── types.ts             # contrato da API (ver docs/api-contract.md)
│   │   ├── filters.ts           # filterDinosaurs, sortDinosaurs, paginate
│   │   ├── export.ts            # formatFavoritesAsJson, formatFavoritesAsCsv, downloadFile
│   │   └── utils.ts             # normalizeText, formatNumber, formatMeasurement,
│   │                            # getUncroppedImageUrl, debounce
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── AtlasPage.tsx
│   │   ├── DexPage.tsx
│   │   ├── FavoritesPage.tsx
│   │   ├── ComparePage.tsx
│   │   ├── QuizPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── stores/
│   │   └── favorites.ts         # Zustand + persist(localStorage)
│   ├── App.tsx                  # Rotas React Router dentro de AppLayout (lazy + Suspense + ErrorBoundary)
│   ├── main.tsx                 # createRoot + StrictMode + QueryClientProvider + BrowserRouter + registro do SW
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
├── lighthouserc.json            # configuração do Lighthouse CI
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

- O roteamento fica em `src/App.tsx` (com `BrowserRouter` em `src/main.tsx`); não existe `src/router.tsx`. Todas as páginas são carregadas com `React.lazy` + `Suspense` e envolvidas por `ErrorBoundary`.
- O detalhe de um dinossauro é resolvido em `DexPage.tsx`: reutiliza o registro de `useDinoCatalog` via `placeholderData` e só dispara `GET /api/dinosaurs/:id` (`dinosaurQueryOptions(id)`) quando o item não está no catálogo e o catálogo já terminou de carregar; não existe `useDino.ts`.
- `src/lib/api.ts` faz **validação runtime leve** sem Zod/`schemas.ts`: detecta `{ success: false, message }` mesmo com HTTP 200 (lançando `ApiRequestError`), exige `data` array nas listas e valida campos de dinossauro (`id` numérico, `name` string, `continentId` escalar, `countryId`/`formationId` arrays quando presentes).
- O favicon é importado de `src/assets/branding/favicon.png`; os ícones PWA ficam em `public/icons/`.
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
        ├── DexPage: /dex/:id → reutiliza o catálogo (placeholderData) → detalhe via
        │              GET /api/dinosaurs/:id só se ausente no catálogo → abas
        ├── ComparePage: /compare?ids=1,4,12 → até 3 espécies em tabela comparativa
        └── QuizPage: /quiz → sorteio de 10 espécies do catálogo com 4 alternativas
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
- No Dex, o registro do catálogo é reutilizado via `placeholderData`; `GET /api/dinosaurs/:id` via `dinosaurQueryOptions(id)` só é disparado quando o ID não está no catálogo e o catálogo já terminou de carregar.
- Tudo cacheado pelo TanStack Query (`staleTime` de 5 min para dinossauros/detalhe e 10 min para lookups, `retry: 2`, `refetchOnWindowFocus: false`) e mantido em memória durante a sessão. Em produção, o Service Worker adiciona cache persistente do shell, imagens, fontes e respostas da API (ver seção **PWA e cache offline**).
- Com 100 itens, filtrar/ordenar no cliente com `normalizeText` é instantâneo e funciona após o primeiro load.
- Os parâmetros server-side (`search`, `dietId`, `periodId`, `familyId`, `cladeId`, `habitatId`, `sort`, `order`, `page`, `limit`) ficam implementados no client (`src/lib/api.ts`) para quando a base crescer.
- Rate limit da API: 100 req/15 min → a carga inicial consome 9 requisições, com folga.

## Rotas

| Rota | Página | Notas |
|---|---|---|
| `/` | HomePage | Hero + cards dos dois modos + mini cards de ferramentas (Favoritos, Comparador e Quiz) |
| `/atlas` | AtlasPage | `?search=&dietId=&periodId=&sort=&order=&page=` |
| `/dex` | DexPage | Redireciona para o primeiro espécime do catálogo (fallback `/dex/1`) |
| `/dex/:id` | DexPage | `id` numérico; abas controladas localmente (sem parâmetro de URL); reutiliza o catálogo via `placeholderData` |
| `/dex?dino=1` | DexPage | Redirect legado v1 → `/dex/1` |
| `/favorites` | FavoritesPage | v2.1; v2.2 — exportação JSON/CSV da coleção |
| `/compare` | ComparePage | v2.1 — comparador de até 3 espécies; v2.2 — compartilhável via `/compare?ids=1,4,12` |
| `/quiz` | QuizPage | v2.2 — "Quem é este dinossauro?" com blur progressivo, pistas de período/dieta, 10 perguntas e score |
| `*` | NotFoundPage | 404 |

## PWA e cache offline

- **Plugin:** `vite-plugin-pwa` em modo `generateSW` com `registerType: 'autoUpdate'`; o Service Worker (`/sw.js`) é registrado em produção por `src/main.tsx`.
- **Manifest:** `name`/`short_name` "DinoDex", `display: "standalone"`, `theme_color`/`background_color` `#14251D`, ícones em `public/icons/`.
- **Precache do shell:** HTML/CSS/JS/fontes/branding/ícones/manifest via `globPatterns`; navegação SPA com `navigateFallback: '/index.html'` e `navigateFallbackDenylist: [/^\/api\//]`.
- **Runtime caching (Workbox):**
  - **API DinoAtlas** (`/api/.*`): `NetworkFirst` com `networkTimeoutSeconds: 4`, cache `dinodex-api-cache`, 50 entradas e 7 dias (`cacheableResponse` status `[0, 200]`);
  - **Imagens Cloudinary** (`res.cloudinary.com`): `CacheFirst`, cache `dinodex-dino-images`, 60 entradas e 30 dias;
  - **Fontes Google:** `fonts.googleapis.com` com `StaleWhileRevalidate` (`dinodex-google-fonts`) e `fonts.gstatic.com` com `CacheFirst` (`dinodex-font-files`, 30 entradas / 365 dias).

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
