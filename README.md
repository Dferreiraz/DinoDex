# DinoDex v2

<p align="center">
  <img src="./src/assets/branding/dinodex-logoextended.webp" alt="DinoDex" width="420">
</p>

<p align="center">
  <strong>Enciclopédia interativa de dinossauros</strong> — catálogo completo, scanner individual,
  coleção pessoal, comparador de espécies, quiz educativo e PWA offline, construídos em React +
  TypeScript sobre a DinoAtlas API.
</p>

<p align="center">
  🌐 <strong>Produção:</strong> <a href="https://odinodex.vercel.app/">https://odinodex.vercel.app/</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" alt="Vite 5">
  <img src="https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3">
  <img src="https://img.shields.io/badge/Vitest-114%20passed-6E9F18?logo=vitest&logoColor=white" alt="114 testes unitários e de integração">
  <img src="https://img.shields.io/badge/Playwright-27%20passed-2EAD33?logo=playwright&logoColor=white" alt="27 testes end-to-end">
  <img src="https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel&logoColor=white" alt="Deploy na Vercel">
  <img src="https://img.shields.io/badge/License-MIT-yellow" alt="Licença MIT">
</p>

<p align="center">
  <a href="#-demonstração">Demonstração</a> •
  <a href="#-funcionalidades">Funcionalidades</a> •
  <a href="#-stack">Stack</a> •
  <a href="#-como-rodar">Como rodar</a> •
  <a href="#-api">API</a> •
  <a href="#-licença">Licença</a>
</p>

---

## 📖 Sobre

O **DinoDex v2** é a reconstrução do meu projeto de enciclopédia de dinossauros: uma aplicação de consulta a uma API REST paleontológica própria, com duas experiências complementares:

- **DinoAtlas** — catálogo em grade com busca, filtros combinados, ordenação, paginação e modal de detalhes.
- **DinoDex** — scanner individual com abas acessíveis (informações, dimensões, taxonomia e habitat), navegação circular e deep link por espécie.

O acervo tem **100 dinossauros**, com imagens, taxonomia, dimensões, descrição, características, curiosidades e fontes fornecidas pela [DinoAtlas API](https://dinoatlasapi.onrender.com).

## 📸 Demonstração

| Home com faixa de ferramentas | Atlas com sidebar de favoritos |
|:---:|:---:|
| ![Home](./docs/screenshots/home.png) | ![Catálogo](./docs/screenshots/atlas.png) |

| DinoDex (scanner) | Modal de detalhes |
|:---:|:---:|
| ![Scanner](./docs/screenshots/dex.png) | ![Modal](./docs/screenshots/modal.png) |

| Card com coração ativo | Página Meus Favoritos |
|:---:|:---:|
| ![Card com favorito](./docs/screenshots/favorite-card.png) | ![Favoritos](./docs/screenshots/favorites.png) |

| Comparador com 3 espécies |
|:---:|
| ![Comparador](./docs/screenshots/compare.png) |

## ✨ Funcionalidades

- **Catálogo (DinoAtlas)**
  - 100 espécies em cards com imagem, nome, dieta e período.
  - Busca acento-insensível por nome, nome científico, gênero e espécie.
  - Filtros combináveis por dieta e período geológico.
  - Ordenação por nome, comprimento, peso, altura e velocidade.
  - Paginação no cliente (24 por página) com estado sincronizado na URL.
  - Modal de detalhes com dimensões, taxonomia, habitat, status, características, curiosidades e fontes.
- **Scanner (DinoDex)**
  - Página dedicada por espécime (`/dex/:id`) com deep link.
  - Abas acessíveis seguindo o WAI-ARIA Tabs Pattern (setas, Home/End, roving tabindex).
  - Barras de escala para comprimento, altura, peso e velocidade.
  - Navegação anterior/próximo circular e atalhos de teclado.
  - Redirecionamento do deep link legado `/dex?dino=1` → `/dex/1`.
- **Favoritos e Comparador (v2.1)**
  - ♡ **Favoritos**: coleção pessoal persistida no `localStorage` (Zustand + `persist`), acessível pelo mini card na Home, pela sidebar flutuante no Atlas e no Dex e pela página dedicada `/favorites`, com estado vazio e remoção individual.
  - ⚖ **Comparador**: selecione até 3 espécies e compare lado a lado nome, período, dieta, família, comprimento, altura, peso e velocidade, com destaque para o maior valor de cada métrica.
  - 🔗 **Comparador compartilhável**: o estado da comparação é persistido na URL (`/compare?ids=1,4,12`), com validação de IDs, limite de 3 e links diretos a partir dos favoritos.
  - 📚 **Sidebar flutuante**: painel colapsável de favoritos no Atlas (expandido por padrão, empurra o grid) e no Dex (colapsado, sobreposto ao visor), com drawer no mobile.
- **Novidades v2.2**
  - 🦕 **Quiz educativo (`/quiz` — "Quem é este dinossauro?")**: 10 perguntas sorteadas sem repetição, 4 alternativas, imagens do Cloudinary com blur progressivo que revelam a foto original ao responder, pistas de período e dieta em badges, feedback imediato acessível e score final com "Jogar novamente".
  - 📦 **Exportar coleção**: botões **Exportar JSON** e **Exportar CSV** na página de favoritos (`/favorites`), gerando arquivos válidos com escape correto de CSV.
  - 📲 **PWA offline**: Service Worker (`vite-plugin-pwa`/Workbox) com precache do shell, cache de imagens do Cloudinary, fontes e respostas da DinoAtlas API (`NetworkFirst`), além de manifest instalável com tema dark.
- **Qualidade**
  - Estados de loading (skeletons), erro com retry e vazio com CTA.
  - Timeout de 10 s, retry com backoff e tratamento de 404.
  - Testes unitários, de integração e end-to-end.
  - Auditoria axe-core sem violações críticas/sérias.

## 🛠 Stack

| Camada | Tecnologia |
|---|---|
| UI | React 18 |
| Linguagem | TypeScript (strict) |
| Build | Vite 5 |
| Estilo | Tailwind CSS 3 |
| Dados | TanStack Query 5 |
| Estado do usuário | Zustand 5 (favoritos com `persist`) |
| Rotas | React Router 6 |
| Testes | Vitest, Testing Library e MSW |
| E2E / A11y | Playwright e axe-core |
| PWA | `vite-plugin-pwa` (Workbox) |
| Deploy | Vercel (`vercel.json`) |

## 🚀 Como rodar

Pré-requisitos: **Node.js 18+** e npm.

```bash
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5173`.

### Scripts

| Script | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Typecheck + build de produção |
| `npm run preview` | Pré-visualiza o build |
| `npm run test` | Testes unitários e de integração |
| `npm run test:coverage` | Cobertura (threshold de 70% em `src/lib/`) |
| `npm run test:e2e` | Testes end-to-end (Playwright) |
| `npm run test:e2e:ui` | Playwright em modo UI |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm run deploy` | Deploy de produção na Vercel |

## 🌐 Deploy

O projeto está preparado para a **Vercel**: `vercel.json` configura o fallback de SPA (rewrites para `index.html`) e cache imutável para os assets com hash. O deploy é feito com:

```bash
npm run deploy
```

🌐 **URL pública de produção:** https://odinodex.vercel.app/

## 🔌 API

O frontend consome a **DinoAtlas API** (Node.js + Express, dados em JSON):

- Documentação: https://dinoatlasapi.onrender.com
- Repositório: https://github.com/Dferreiraz/DinoAtlasAPI
- Endpoint principal: `GET /api/dinosaurs?page=1&limit=100`

O contrato completo está documentado em [`docs/api-contract.md`](./docs/api-contract.md).

## 📁 Estrutura

```text
public/
└── icons/               # ícones PWA (192, 512, maskable e apple-touch-icon)
src/
├── assets/branding/     # logo, marca, fanart (WebP) e favicon
├── components/
│   ├── dino/            # DinoCard, DinoModal, DinoImage, abas e barras
│   ├── layout/          # Header, Footer, AppLayout, FavoritesSidebar
│   └── ui/              # Badge, Card, ErrorBoundary, Modal, Tabs, Skeleton, EmptyState...
├── hooks/               # useDinoCatalog, useFilters, useFavorites
├── lib/                 # api, queries, lookups, filters, types, utils, export
├── stores/              # favoritos (Zustand + persist)
├── pages/               # Home, Atlas, Dex, Favorites, Compare, Quiz, NotFound
├── App.tsx
└── main.tsx
```

## 🧪 Qualidade

```bash
npm run test          # 114 testes
npm run test:e2e      # 27 testes
npm run typecheck     # 0 erros
npm run lint          # 0 warnings
npm run build         # entry JS ~70 kB gzip + chunks lazy
```

- Cobertura de `src/lib/`: threshold ≥70% (provider v8).
- Bundle JS: **69,92 kB gzip** no entry principal + chunks lazy por rota (alvo: <200 kB).
- CI no GitHub Actions (`.github/workflows/ci.yml`): `typecheck`, `lint`, `test`, `build` e **Lighthouse CI** (`lighthouserc.json`) em Node 20.
- axe-core: **0 violações critical/serious** em Home, Atlas, Dex (todas as abas, incluindo a sidebar de favoritos), Favoritos, Comparador e rota inexistente.
- Estado persistido: **Zustand + localStorage** cobertos por testes unitários e de integração.

## 👤 Autor

**Davi Ferreira**

- GitHub: [@Dferreiraz](https://github.com/Dferreiraz)
- LinkedIn: [Davi Ferreira](https://www.linkedin.com/in/davirobertoferreira/)

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](./LICENSE).
