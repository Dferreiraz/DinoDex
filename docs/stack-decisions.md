# Decisões de stack — DinoDex v2

| Decisão | Escolha | Alternativas consideradas | Justificativa |
|---|---|---|---|
| Framework | **React 18** | Vue, Svelte | Ecossistema amplo, mercado de portfólio e familiaridade. |
| Build | **Vite 5** | Webpack, CRA | HMR instantâneo, configuração mínima e integração nativa com Vitest. |
| Linguagem | **TypeScript (strict)** | JSDoc, JavaScript puro | Contrato real de 32 campos e tipos "traiçoeiros" na API; autocomplete e segurança em refatorações. |
| Estilização | **Tailwind CSS (build)** | CSS Modules, Styled Components | Reaproveita a identidade visual do v1, consistência e zero runtime. |
| Dados | **TanStack Query 5** | SWR, fetch manual | Cache, retry, loading/error states, deduplicação e DevTools. |
| Estado global | **Zustand** | Context, Redux | Só favoritos no MVP; `persist` pronto; escala para coleção e comparação. |
| Roteamento | **React Router 6** | TanStack Router | Padrão de mercado, deep linking e redirect legado. |
| Testes unitários | **Vitest + Testing Library + MSW** | Jest | Integração nativa com Vite; MSW simula a API real. |
| Testes e2e | **Playwright** | Cypress | Multi-browser, execução paralela e traces. |
| Lint/format | **ESLint + Prettier** | Biome | Padrão React/TS consolidado. |
| Deploy | **Vercel** | GitHub Pages, Netlify | Preview deployments por PR, SPA rewrites e analytics. |
| CI/CD | **GitHub Actions** | Nenhum | Lint + typecheck + test + build + Lighthouse por PR. |

## Trade-offs

| Decisão | Custo | Ganho |
|---|---|---|
| TanStack Query | +~13 kB gzip (aprox.) e um conceito novo | Elimina ~200 linhas de cache/retry/estado de erro do v1. |
| TypeScript | Setup inicial (tsconfig, tipos) e mais verbosidade | Previne bugs de contrato como `imagem` vs `image` e `dietId` vs `diet`. |
| Zustand | Dependência extra para pouco estado no MVP | Escala para coleção, comparação e recentes sem retrabalho. |
| Tailwind build | Pipeline de CSS | Remove o runtime do CDN, faz purge e mantém classes consistentes. |
| URL como estado | Mais verbosidade com `useSearchParams` | Compartilhamento, histórico e deep link. |
| Vercel | Dependência de plataforma | Preview deploys e SPA rewrite sem gambiarra. |
| Zod (opcional) | Bundle e mais um passo na borda | Falha explícita se a API mudar o contrato. |
| React Router | Dependência e conceitos de rota | Rotas reais e link compartilhável para cada espécime. |
