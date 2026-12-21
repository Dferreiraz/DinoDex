# Qualidade — DinoDex v2

## Métricas alvo

| Métrica | Alvo | Ferramenta |
|---|---|---|
| Lighthouse Performance | **> 90** | Lighthouse CI |
| Lighthouse Accessibility | **> 95** | Lighthouse CI + axe |
| Lighthouse Best Practices | **> 95** | Lighthouse CI |
| Cobertura unitária | **> 70%** (80% em `lib/filters`, `lib/lookups`, `lib/utils`) | Vitest + v8 |
| E2E | Smoke em 4 fluxos: home, atlas (busca+filtro+modal), dex (deep link+navegação), 404 | Playwright |
| Bundle JS | **< 200 kB gzip** (sem imagens) | `vite build` + visualizador de bundle |
| Erros de tipo | **0** (`tsc --noEmit`) | CI |
| A11y automatizada | **0 violações sérias/críticas** | axe-core no Playwright |

O Lighthouse CI roda no GitHub Actions e **falha o PR** se Performance < 90 ou Accessibility < 95.

## Padrões de código

- **ESLint** (`typescript-eslint`, `react-hooks`, `jsx-a11y`) + **Prettier**.
- **Husky + lint-staged** no pre-commit (lint + format dos arquivos alterados).
- **Conventional Commits:** `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, `ci:`.
- **Branches:** `feature/*`, `fix/*`, `docs/*`, `chore/*`.
- **TypeScript strict**, sem `any` implícito; tipos da API isolados em `lib/types.ts`.

## Estrutura de PR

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

- Code review obrigatório (mesmo em projeto pessoal: força disciplina e gera histórico).
- **Squash and merge** para histórico limpo.
- Branch protection em `main`: CI obrigatório.

## Pipelines GitHub Actions

```text
PR:     install → lint → typecheck → test (coverage) → build → lighthouse
main:   deploy Vercel (preview por PR, produção no merge)
```
