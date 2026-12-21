# Roadmap — DinoDex v2

## MVP — Bloco 0–3 (~7 dias)

| Dia | Entrega | Critério de pronto |
|---|---|---|
| **D1** | Fundação: Vite + TS strict + Tailwind + ESLint/Prettier + estrutura + tokens de design (paleta/fontes do v1) + `AppLayout`/Header/Footer + React Router | `npm run dev` sobe; `npm run build` passa; layout responsivo e navegável por teclado. |
| **D2** | Camada de dados: `types.ts` do contrato real, `api.ts`, `queries.ts`, lookups + `enrichDinosaur`, handlers MSW, loading/erro com retry | Query `['dinosaurs']` retorna 100 itens enriquecidos; teste unitário do lookup com MSW. |
| **D3** | HomePage + AtlasPage (grid de cards, busca, filtros combinados dieta+período, estado vazio) | Grid renderiza 100; busca acento-insensível filtra em <300 ms; filtros combinam (AND). |
| **D4** | AtlasPage completa: ordenação, paginação (24/página), filtros na URL, modal de detalhes acessível, link para o Dex | Recarregar a URL restaura o estado; modal abre com Enter, fecha com Esc e prende o foco. |
| **D5** | DexPage: `/dex/:id`, abas, anterior/próximo, setas do teclado, redirect `/dex?dino=1` → `/dex/1` | Deep link abre o espécime correto; navegação circular; abas acessíveis (WAI-ARIA). |
| **D6** | Testes (unit de utils/filtros/lookup; e2e home→atlas→modal→dex), auditoria a11y, skeletons, imagens com `width/height` e lazy | Cobertura ≥70%; sem violações críticas de axe; Lighthouse local ≥90/95/95. |
| **D7** | Deploy Vercel, `.env.example`, README com screenshots e link, Lighthouse CI no Actions | URL pública funcional com dados reais; pipeline verde. |

### Escopo mínimo aceitável (se o prazo apertar)

D1 + D2 + D3 + D5 + deploy: home, catálogo com busca/filtro, scanner e deep link. Ordenação, paginação e URL state entram na v2.1.

## v2.1 (Bloco 4–5, ~3 dias)

- [ ] **Favoritos**: Zustand + `persist` (`localStorage`), coração no card/modal/Dex.
- [ ] **Página `/favorites`**: grid, estado vazio, remover.
- [ ] **Comparador**: selecionar 2–3 espécies e comparar comprimento/altura/peso/dieta/período em tabela.

Critérios de pronto: favoritos sobrevivem a reload; testados com RTL; comparador limitado a 3 e responsivo.

## v2.2 (nice-to-have, ~2 dias)

- [ ] **Quiz educativo** ("adivinhe pela silhueta"): 10 perguntas, feedback imediato, score.
- [ ] **Exportar coleção** JSON/CSV.
- [ ] **PWA offline**: service worker com cache do shell e imagens visitadas.

Critérios de pronto: quiz determinístico e testado; export gera arquivo válido; app abre offline com a coleção.

## Fora de escopo (por ora)

Autenticação, banco de dados próprio, internacionalização e contribuições de usuários.
