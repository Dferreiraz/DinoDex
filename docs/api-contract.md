# Contrato da API — DinoAtlas API

> Documento extraído por inspeção real de `https://dinoatlasapi.onrender.com` em 21/12/2026.
> API DinoAtlas **v2.5.0** — Node.js + Express, dados armazenados em arquivos JSON.

## Origem dos dados

- **API:** DinoAtlas API v2.5.0 (`/api` reporta `status: Online`, `totalDinosaurs: 100`, `totalEndpoints: 36`).
- **Stack do backend:** Node.js + Express, persistência em arquivos JSON.
- **Documentação:** `https://dinoatlasapi.onrender.com/docs` (HTTP 200) e página inicial `https://dinoatlasapi.onrender.com/`.
- **Repositório:** https://github.com/Dferreiraz/DinoAtlasAPI
- **URL base usada pela v2:** `https://dinoatlasapi.onrender.com` (configurável via `VITE_API_BASE_URL`).
- **URL antiga:** `https://dinoapi-swg8.onrender.com` — descontinuada (Render sem serviço associado ao host).

## Endpoints

| Método | Rota | Descrição | Query params |
|---|---|---|---|
| GET | `/api` | Metadados da API (nome, versão, status, totais) | — |
| GET | `/api/dinosaurs` | Lista paginada de dinossauros | `page`, `limit`, `search`, `dietId`, `periodId`, `familyId`, `cladeId`, `habitatId`, `sort`, `order` |
| GET | `/api/dinosaurs/:id` | Um dinossauro por ID | — |
| GET | `/api/diets` | Lista de dietas | — |
| GET | `/api/diets/:id` | Uma dieta | — |
| GET | `/api/periods` | Lista de períodos geológicos | — |
| GET | `/api/periods/:id` | Um período | — |
| GET | `/api/families` | Lista de famílias | — |
| GET | `/api/families/:id` | Uma família | — |
| GET | `/api/clades` | Lista de clados | — |
| GET | `/api/clades/:id` | Um clado | — |
| GET | `/api/habitats` | Lista de habitats | — |
| GET | `/api/habitats/:id` | Um habitat | — |
| GET | `/api/images` | Coleção de imagens (100) | — |
| GET | `/api/epochs` | Épocas geológicas | — |
| GET | `/api/classifications` | Classificações | — |
| GET | `/api/museums` | Museus | — |
| GET | `/api/discoveries` | Descobertas | — |
| GET | `/health` | Healthcheck (também `/api/health`) | — |

> `GET /api/images/:id` retorna **404**: o endpoint de imagens é somente coleção.

## Parâmetros de listagem (validados)

| Param | Tipo | Valores testados | Comportamento |
|---|---|---|---|
| `page` | inteiro ≥ 1 | `1`, `10`, `11`, `abc` | Default 1. Página fora do intervalo → **200** com `data: []`. Inválido → **400**. |
| `limit` | inteiro 1–100 | `1`, `100`, `0`, `101`, `1000`, `-5` | Default 10. Fora de 1–100 → **400**. |
| `search` | string | `tyranno`, `rex` | Busca textual no servidor. |
| `dietId` | inteiro | `1` → total 40 | Filtro por ID de dieta. |
| `periodId` | inteiro | `3` → total 70 | Filtro por ID de período. |
| `familyId` | inteiro | `1` → total 7 | Filtro por ID de família. |
| `cladeId` | inteiro | `1` → total 49 | Filtro por ID de clado. |
| `habitatId` | inteiro | `1` → total 81 | Filtro por ID de habitat. |
| `sort` | enum | `id`, `name`, `length`, `weight`, `height`, `estimatedSpeed`, ... | `sort=invalid` → **400** com a lista de campos aceitos. |
| `order` | `asc` \| `desc` | `asc`, `desc` | Ordenação. |

- Filtros combinam com **AND**: `?dietId=1&periodId=3` → 26 resultados.
- `search` combina com filtros: `?search=rex&dietId=1` → 7 resultados.
- Nomes curtos (`diet`, `period`, `family`, `clade`, `habitat`) são **ignorados silenciosamente** (sem erro, total permanece 100). Usar sempre os nomes com sufixo `Id`.
- Campos aceitos em `sort` (mensagem real da API): `id, name, scientificName, meaning, classificationId, cladeId, familyId, periodId, epochId, dietId, habitatId, continentId, discoveryId, museumId, imageId, length, height, weight, estimatedSpeed, species, genus, status`.

## Interfaces TypeScript

```ts
// ---- Envelope ----
export interface PaginationMeta {
  page: number       // 1-based
  limit: number      // 1..100
  total: number      // 100 atualmente
  totalPages: number // ceil(total / limit)
}

export interface ListResponse<T> {
  success: true
  data: T[]
  meta: PaginationMeta
}

export interface ItemResponse<T> {
  success: true
  data: T
}

export interface ApiError {
  success: false
  message: string // ex.: "Dinossauro não encontrado."
}

// ---- Dinossauro ----
export interface Dinosaur {
  id: number
  name: string
  scientificName: string
  meaning: string
  classificationId: number
  cladeId: number
  familyId: number
  periodId: number
  epochId: number
  dietId: number
  habitatId: number
  formationId: number[]   // array
  continentId: number     // ATENÇÃO: escalar, não array
  countryId: number[]     // array
  discoveryId: number
  museumId: number
  imageId: number
  length: number          // metros (unidade não documentada oficialmente)
  height: number          // metros
  weight: number          // kg
  estimatedSpeed: number  // unidade não documentada
  species: string
  genus: string
  status: string
  description: string
  characteristics: string[]
  curiosities: string[]
  sources: string[]
  imagem: string          // URL Cloudinary (imagem completa)
  thumbnail: string       // URL Cloudinary 400x300
  imageAuthor: string
  imageLicense: string
}

// ---- Lookups ----
export interface Diet {
  id: number
  name: string
  description: string
}

export interface Family {
  id: number
  name: string
  description: string
}

export interface Clade {
  id: number
  name: string
  description: string
}

export interface Habitat {
  id: number
  name: string
  description: string
}

export interface Period {
  id: number
  name: string
  startMillionYears: number
  endMillionYears: number
  description: string
}

export interface DinoImage {
  id: number
  dinosaurId: number
  thumbnail: string
  image: string
  author: string
  license: string
  modified: boolean
  modification: string
}
```

## Exemplos reais de resposta

### `GET /api/dinosaurs/1`

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Tyrannosaurus Rex",
    "scientificName": "Tyrannosaurus rex",
    "meaning": "Lagarto Tirano",
    "classificationId": 1,
    "cladeId": 1,
    "familyId": 1,
    "periodId": 3,
    "epochId": 1,
    "dietId": 1,
    "habitatId": 1,
    "formationId": [1],
    "continentId": 1,
    "countryId": [1],
    "discoveryId": 1,
    "museumId": 1,
    "imageId": 1,
    "length": 12.3,
    "height": 4,
    "weight": 8400,
    "estimatedSpeed": 27,
    "species": "T. rex",
    "genus": "Tyrannosaurus",
    "status": "Válido",
    "description": "Um dos maiores predadores terrestres de todos os tempos, conhecido pela sua mordida esmagadora e dentes do tamanho de bananas.",
    "characteristics": [
      "Visão binocular avançada",
      "Mandíbula extremamente poderosa",
      "Pernas robustas e cauda longa para equilíbrio"
    ],
    "curiosities": [
      "Sua mordida podia exercer uma força de mais de 35.000 Newtons, capaz de esmagar ossos."
    ],
    "sources": ["American Museum of Natural History", "Paleobiology Database"],
    "imagem": "https://res.cloudinary.com/ckntndjo/image/upload/v1790730807/trex.jpg",
    "thumbnail": "https://res.cloudinary.com/ckntndjo/image/upload/c_fill,w_400,h_300,f_auto,q_auto/trex.jpg",
    "imageAuthor": "APK",
    "imageLicense": "Creative Commons Attribution 4.0"
  }
}
```

### `GET /api/dinosaurs?page=1` (listagem)

```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "Tyrannosaurus Rex", "scientificName": "Tyrannosaurus rex", "...": "..." }
  ],
  "meta": { "page": 1, "limit": 10, "total": 100, "totalPages": 10 }
}
```

### `GET /api/diets`

```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "Carnívoro", "description": "Alimentação baseada no consumo de outros animais." }
  ]
}
```

### Erros

```json
{ "success": false, "message": "Dinossauro não encontrado." }
{ "success": false, "message": "O parâmetro 'page' deve ser um número inteiro maior ou igual a 1." }
{ "success": false, "message": "O parâmetro 'sort' deve ser um dos campos suportados: id, name, ..." }
{ "success": false, "message": "Rota não encontrada." }
```

## Campos que exigem lookup

| Campo no dinossauro | Resolver em | Observação |
|---|---|---|
| `dietId` | `GET /api/diets/:id` ou mapa de `/api/diets` | 3 dietas |
| `periodId` | `GET /api/periods/:id` | 3 períodos |
| `familyId` | `GET /api/families/:id` | 25 famílias cadastradas; 16 em uso |
| `cladeId` | `GET /api/clades/:id` | 5 clados; 4 em uso |
| `habitatId` | `GET /api/habitats/:id` | 4 habitats; 3 em uso |
| `epochId` | `GET /api/epochs` | Opcional no MVP |
| `classificationId` | `GET /api/classifications` | Opcional |
| `continentId`, `countryId`, `formationId`, `discoveryId`, `museumId` | endpoints próprios (`/api/discoveries`, `/api/museums`, ...) | Pós-MVP |

O objeto `Dinosaur` já traz `imagem`, `thumbnail`, `imageAuthor` e `imageLicense`; o lookup de imagens não é necessário no MVP.

## Observações de schema

- **Todos os 32 campos de `Dinosaur` vieram preenchidos e não nulos nos 100 registros** (agregação sobre `?limit=100`). Ainda assim, a API deve ser tratada como contrato externo: validar na borda (Zod opcional) em vez de confiar cegamente.
- `length`/`height` vêm como `number` (inteiro ou decimal); `weight`/`estimatedSpeed` são inteiros. `id` é único (100/100) e `name` é único (100/100).
- `formationId` e `countryId` são **arrays**; `continentId` é **escalar**. Principal armadilha do contrato.
- `characteristics` (3 itens), `curiosities` (1) e `sources` (2) são arrays de string não vazios.
- Não há campos de data/hora na resposta.
- Imagens vêm do Cloudinary (externo), com autor e licença por registro.
- IDs de relações possuem faixas pequenas: `classificationId` 1–3, `cladeId` 1–4 em uso, `familyId` 16 valores em uso, `periodId` 1–3, `dietId` 1–3, `habitatId` 1–3.

## Limitações operacionais

| Item | Realidade medida |
|---|---|
| Paginação | 10 por padrão; máximo **100** por requisição; 100 registros → 10 páginas default ou **1 requisição com `limit=100`**. |
| Rate limiting | **100 requisições / 900 s (15 min)**, com headers `ratelimit-limit`, `ratelimit-remaining`, `ratelimit-reset`, `ratelimit-policy: 100;w=900`. |
| CORS | `access-control-allow-origin: *`; preflight `OPTIONS` → **204**, métodos `GET,OPTIONS`, headers `Content-Type,Authorization`. |
| Cold start | Render free tier pode dormir; **não observado** nesta inspeção (respostas em 0,3–1 s). Tratar com timeout e retry. |
| Erros | Envelope `{ "success": false, "message": "..." }` com 400/404. |
| Autenticação | Nenhuma para leitura. |
| Docs | `https://dinoatlasapi.onrender.com/docs` (200). |
