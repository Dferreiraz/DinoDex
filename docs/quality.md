# Qualidade — DinoDex v2

## Métricas alvo e resultado atual

| Métrica | Alvo | Resultado atual / ferramenta |
|---|---|---|
| Cobertura unitária | **> 70%** em `src/lib/` (threshold no `vite.config.ts`) | **98,77%** statements/lines, **95,45%** branches, **100%** functions (`vitest run --coverage`, provider v8) |
| Testes unitários/integração | Cobrir lógica, hooks, store e páginas | **94 testes** em 16 arquivos (Vitest + Testing Library + MSW) |
| E2E | Smoke dos fluxos principais | **21 testes** em 8 specs (Playwright, Chromium): home, atlas, dex, header, modal→dex, favoritos/comparador, 404, a11y |
| Bundle JS | **< 200 kB gzip** | **89,19 kB gzip** no build atual (`dist/assets/index-*.js`; o README registra 88,73 kB gzip da medição anterior) |
| Erros de tipo | **0** (`tsc --noEmit`) | `npm run typecheck` |
| A11y automatizada | **0 violações sérias/críticas** | axe-core via `@axe-core/playwright` em `tests/e2e/a11y.spec.ts` (Home, Atlas e Dex com todas as abas) |
| Lighthouse | Performance > 90 / A11y > 95 / Best Practices > 95 | **Não configurado atualmente** (sem Lighthouse CI no repositório) |

## Padrões de código

- **ESLint** configurado em `.eslintrc.cjs` com `eslint:recommended`, `@typescript-eslint/recommended`, `react-hooks/recommended` e plugin `react-refresh` (`only-export-components`). **Não há `eslint-plugin-jsx-a11y` configurado**; o script `npm run lint` roda com `--max-warnings 0`.
- **Prettier** (`.prettierrc`): sem ponto e vírgula, aspas simples, `printWidth: 100`, `trailingComma: "es5"`.
- **TypeScript strict** (`tsconfig.json`), sem `any` implícito; tipos do contrato da API isolados em `src/lib/types.ts`.
- **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, `ci:`) e branches `feature/*`, `fix/*`, `docs/*`, `chore/*` são convenções adotadas no histórico, **não automatizadas** por hooks ou CI.
- **Estado atual de automação:** **não há Husky**, **lint-staged**, workflows de **GitHub Actions** nem **Lighthouse CI** configurados no repositório. As validações são executadas localmente pelos scripts npm:

```bash
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint (0 warnings)
npm run test          # Vitest (94 testes)
npm run test:e2e      # Playwright (21 testes)
npm run build         # tsc --noEmit && vite build
```

- **Auditoria de acessibilidade:** `tests/e2e/a11y.spec.ts` filtra violações de impacto `critical` ou `serious` do axe-core em Home, Atlas e scanner (incluindo todas as abas e a sidebar de favoritos).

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
