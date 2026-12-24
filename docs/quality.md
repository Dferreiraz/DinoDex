# Qualidade — DinoDex v2

## Métricas alvo e resultado atual

| Métrica | Alvo | Resultado atual / ferramenta |
|---|---|---|
| Cobertura unitária | **> 70%** em `src/lib/` (threshold no `vite.config.ts`) | Threshold de **70%** (statements/branches/functions/lines) aplicado via `npm run test:coverage` (provider v8) |
| Testes unitários/integração | Cobrir lógica, hooks, store e páginas | **114 testes** em **19 arquivos** (Vitest + Testing Library + MSW) |
| E2E | Smoke dos fluxos principais | **27 testes** em **10 specs** (Playwright, Chromium): home, atlas, dex, header, modal→dex, favoritos/comparador, sidebar mobile, quiz/exportação v2.2, 404 e a11y |
| Bundle JS | **< 200 kB gzip** | **69,92 kB gzip** no entry principal (`dist/assets/index-*.js`) + chunks lazy por rota (ex.: QuizPage 2,72 kB, DexPage 4,58 kB gzip) |
| Erros de tipo | **0** (`tsc --noEmit`) | `npm run typecheck` |
| A11y automatizada | **0 violações sérias/críticas** | axe-core via `@axe-core/playwright` em `tests/e2e/a11y.spec.ts` (Home, Atlas, Dex com todas as abas/sidebar, Favoritos, Comparador e rota inexistente) |
| Lighthouse | Performance ≥ 0.90 / A11y ≥ 0.95 / Best Practices ≥ 0.95 / SEO ≥ 0.90 | **Configurado no GitHub Actions** (`lighthouserc.json` + job `lighthouse` com `@lhci/cli`, auditando `/`, `/atlas` e `/dex/1` em modo `warn`) |

## Padrões de código

- **ESLint** configurado em `.eslintrc.cjs` com `eslint:recommended`, `@typescript-eslint/recommended`, `react-hooks/recommended` e plugin `react-refresh` (`only-export-components`). **Não há `eslint-plugin-jsx-a11y` configurado**; o script `npm run lint` roda com `--max-warnings 0`.
- **Prettier** (`.prettierrc`): sem ponto e vírgula, aspas simples, `printWidth: 100`, `trailingComma: "es5"`.
- **TypeScript strict** (`tsconfig.json`), sem `any` implícito; tipos do contrato da API isolados em `src/lib/types.ts`.
- **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, `ci:`) e branches `feature/*`, `fix/*`, `docs/*`, `chore/*` são convenções adotadas no histórico, **não automatizadas** por hooks.
- **Estado atual de automação:** o **GitHub Actions** está configurado em `.github/workflows/ci.yml` e roda em `push`/`pull_request` para `main`, com **Node 22**:
  - job `quality`: `npm ci` → `npm run typecheck` → `npm run lint` → `npm run test` → `npm run build`;
  - job `lighthouse` (`needs: quality`): `npm ci` → `npm run build` → `npx --yes @lhci/cli@0.14.0 autorun`, usando `lighthouserc.json` (preview em `localhost:4173`, URLs `/`, `/atlas` e `/dex/1`, thresholds em modo `warn`).
  - Estão **pendentes**: **Husky/lint-staged** (hooks locais de pré-commit).

```bash
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint (0 warnings)
npm run test          # Vitest (114 testes / 19 arquivos)
npm run test:e2e      # Playwright (27 testes / 10 specs)
npm run build         # tsc --noEmit && vite build
```

- **Auditoria de acessibilidade:** `tests/e2e/a11y.spec.ts` filtra violações de impacto `critical` ou `serious` do axe-core em Home, Atlas, scanner (incluindo todas as abas e a sidebar de favoritos), Favoritos, Comparador e rota inexistente.

## PWA e cache offline

- **Plugin:** `vite-plugin-pwa` (`generateSW`, `autoUpdate`) configurado em `vite.config.ts`; service worker registrado em produção por `src/main.tsx` (`/sw.js`).
- **Precache do shell:** HTML/CSS/JS/fontes/branding/ícones/manifest (`globPatterns`), com `navigateFallback: '/index.html'` e `navigateFallbackDenylist: [/^\/api\//]`.
- **Runtime caching:**
  - **API DinoAtlas** (`/api/.*`): `NetworkFirst` com `networkTimeoutSeconds: 4`, cache `dinodex-api-cache`, limite de **50 entradas** e expiração de **7 dias** (`60 * 60 * 24 * 7`), aceitando status `[0, 200]`.
  - **Imagens Cloudinary** (`res.cloudinary.com`): `CacheFirst`, cache `dinodex-dino-images`, 60 entradas / 30 dias.
  - **Fontes Google:** `fonts.googleapis.com` com `StaleWhileRevalidate` e `fonts.gstatic.com` com `CacheFirst` (30 entradas / 365 dias).
- **Manifest:** `name`/`short_name` "DinoDex", `display: "standalone"`, `theme_color`/`background_color` `#14251D`, ícones em `public/icons/`.

## Estrutura de PR (convenção)

```markdown
## O que muda

## Por quê

## Como testar

## Screenshots (antes/depois)

## Checklist
- [ ] Testes adicionados/atualizados
- [ ] `npm run lint` e `npm run typecheck` verdes
- [ ] A11y verificada (teclado + axe)
- [ ] Sem regressão de bundle
```
