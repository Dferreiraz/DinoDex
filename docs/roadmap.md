# Roadmap — DinoDex v2

> **Legenda de status:** `[x]` concluído · `[~]` parcial · `[ ]` pendente (auditoria em 24/12/2026).

## MVP — Bloco 0–3 (~7 dias)

| Dia | Entrega | Critério de pronto | Status |
|---|---|---|---|
| **D1** | Fundação: Vite + TS strict + Tailwind + ESLint/Prettier + estrutura + tokens de design (paleta/fontes do v1) + `AppLayout`/Header/Footer + React Router | `npm run dev` sobe; `npm run build` passa; layout responsivo e navegável por teclado. | `[x]` Concluído |
| **D2** | Camada de dados: `types.ts` do contrato real, `api.ts`, `queries.ts`, lookups + `enrichDinosaur`, handlers MSW, loading/erro com retry | Query `['dinosaurs']` retorna 100 itens enriquecidos; teste unitário do lookup com MSW. | `[x]` Concluído |
| **D3** | HomePage + AtlasPage (grid de cards, busca, filtros combinados dieta+período, estado vazio) | Grid renderiza 100; busca acento-insensível filtra em <300 ms; filtros combinam (AND). | `[x]` Concluído |
| **D4** | AtlasPage completa: ordenação, paginação (24/página), filtros na URL, modal de detalhes acessível, link para o Dex | Recarregar a URL restaura o estado; modal abre com Enter, fecha com Esc e prende o foco. | `[x]` Concluído |
| **D5** | DexPage: `/dex/:id`, abas, anterior/próximo, setas do teclado, redirect `/dex?dino=1` → `/dex/1` | Deep link abre o espécime correto; navegação circular; abas acessíveis (WAI-ARIA). | `[x]` Concluído |
| **D6** | Testes (unit de utils/filtros/lookup; e2e home→atlas→modal→dex), auditoria a11y, skeletons, imagens com `width/height` e lazy | Cobertura ≥70%; sem violações críticas de axe; Lighthouse local ≥90/95/95. | `[x]` Concluído |
| **D7** | Deploy Vercel, `.env.example`, README com screenshots e link, Lighthouse CI no Actions | URL pública funcional com dados reais; pipeline verde. | `[x]` Concluído |

**Status do MVP:** todas as entregas D1–D7 foram concluídas.
- **D6:** testes unitários/integração/E2E, axe-core, skeletons, `width/height`/lazy e threshold de cobertura (`src/lib/**` ≥70%) implementados; thresholds de Lighthouse (performance ≥0.90, a11y ≥0.95, best-practices ≥0.95, SEO ≥0.90) monitorados via Lighthouse CI no Actions.
- **D7:** `.env.example`, `vercel.json`, screenshots e URL pública **https://odinodex.vercel.app/** no `README.md`; workflow `.github/workflows/ci.yml` com job `quality` (Node 20: `npm ci` → `typecheck` → `lint` → `test` → `build`) e job `lighthouse` (`npx --yes @lhci/cli@0.14.0 autorun` com `lighthouserc.json`).

### Escopo mínimo aceitável (se o prazo apertar)

D1 + D2 + D3 + D5 + deploy: home, catálogo com busca/filtro, scanner e deep link. Ordenação, paginação e URL state entram na v2.1.

## v2.1 (Bloco 4–5, ~3 dias)

- [x] **Favoritos**: Zustand + `persist` (`localStorage`), coração no card/modal/Dex.
- [x] **Página `/favorites`**: grid, estado vazio, remover.
- [x] **Comparador**: selecionar 2–3 espécies e comparar comprimento/altura/peso/dieta/período em tabela.

Critérios de pronto: favoritos sobrevivem a reload; testados com RTL; comparador limitado a 3 e responsivo.

## v2.2 (nice-to-have, ~2 dias)

- [x] **Quiz educativo ("Quem é este dinossauro?")**: 10 perguntas sorteadas sem repetição a partir do catálogo, 4 alternativas (1 correta + 3 distratores), imagens opacas do Cloudinary com **blur progressivo + dessaturação** (`scale-105 blur-xl grayscale-[40%]`) que transitam para a imagem nítida ao responder, **pistas de período e dieta** antes da resposta, feedback imediato com `aria-live="polite"`, revelação da resposta com trecho de período/dieta e score final com "Jogar novamente".
- [x] **Exportar coleção** JSON/CSV: `src/lib/export.ts` com `formatFavoritesAsJson`, `formatFavoritesAsCsv` (escape de vírgulas, aspas e quebras de linha) e `downloadFile` (`Blob` + `URL.createObjectURL`), com botões **"Exportar JSON"** e **"Exportar CSV"** na `FavoritesPage` quando há ≥ 1 favorito.
- [x] **PWA offline**: `vite-plugin-pwa` (`generateSW`, `autoUpdate`) com precache do shell (HTML/CSS/JS/fontes/branding/ícones/manifest) e runtime caching para as chamadas da DinoAtlas API (`NetworkFirst`, cache `dinodex-api-cache`, timeout 4 s, 50 entradas/7 dias), `res.cloudinary.com` (`CacheFirst`, 60 entradas/30 dias) e fontes Google (`StaleWhileRevalidate`/`CacheFirst`); manifest com `name`/`short_name` "DinoDex", `display: "standalone"`, tema dark `#14251D` e ícones gerados a partir de `src/assets/branding/`.

Critérios de pronto: quiz com sorteio sem repetição e testado; export gera JSON/CSV válidos; shell do app abre offline com imagens já visitadas e respostas da API em cache.

> **Observação de auditoria (v2.2):** o service worker garante o shell, o cache de imagens/fontes visitadas e agora também o **cache offline das respostas da DinoAtlas API** via `NetworkFirst` no Workbox (cache `dinodex-api-cache`, timeout de rede de 4 s, 50 entradas e 7 dias de expiração, status `[0, 200]`). O quiz usa sorteio aleatório a cada partida (sem repetição de espécie), não uma sequência determinística fixa.

## v2.3 — Experiência, Visualização e Polimento (~2–3 dias)

- [ ] **Polimento visual do Quiz**: aplicar `mix-blend-multiply` (ou fundo branco consistente) para remover a borda branca nas imagens do Cloudinary e adicionar opção de **dificuldade** (Fácil: com pistas / Difícil: sem pistas).
- [ ] **Comparador avançado**: destaque visual de vencedor/perdedor em métricas numéricas (com gráfico de barras comparativo simples) e botão de **copiar link da comparação** (`/compare?ids=...`).
- [ ] **Filtros e descoberta no Atlas**: adicionar filtros por **habitat**, **continente** e **família** (reaproveitando os lookups já carregados) e salvar a preferência de visualização (grade vs. lista compacta).
- [ ] **Histórico de recentes**: registrar os últimos 5 dinossauros visitados no Dex (`localStorage`) com acesso rápido na Home ou sidebar.

Critérios de pronto: imagens do quiz sem borda branca e modos Fácil/Difícil funcionais e testados; comparador destaca vencedor por métrica, exibe barras comparativas e copia o link com feedback acessível; filtros de habitat/continente/família combinam com os existentes e persistem na URL; preferência de visualização e histórico dos 5 recentes sobrevivem a reload; `typecheck`, `lint`, `test` e `build` verdes.

## v2.4 — Educação e Exploração Interativa (~3 dias)

- [ ] **Linha do tempo interativa (`/timeline`)**: organizar as espécies por era/período/época geológica (Triássico, Jurássico, Cretáceo) com filtro rápido e navegação para o Dex.
- [ ] **Mapa / Distribuição por continente**: visualização simples por continente mostrando quais espécies foram encontradas em cada região (clicável para filtrar no Atlas).
- [ ] **Recordes e Estatísticas do Acervo (`/stats`)**: painel com o maior, menor, mais pesado, mais rápido e distribuição por dieta/período usando os dados do catálogo.
- [ ] **Modo de Quiz expandido**: recorde pessoal salvo no `localStorage`, revisão das respostas erradas ao final e modo "Por período" ou "Por dieta".

Critérios de pronto: `/timeline` e `/stats` carregadas via `React.lazy` e acessíveis por teclado; linha do tempo e distribuição por continente filtram/navegam para Atlas/Dex; estatísticas calculadas do catálogo com testes unitários; quiz persiste recorde pessoal, exibe revisão das respostas erradas e modos "Por período"/"Por dieta" testados; sem violações críticas/sérias de axe nas novas rotas.

## v2.5 — Qualidade, Performance e Engenharia (~2–3 dias)

- [x] **Lighthouse CI no GitHub Actions**: job `lighthouse` adicionado ao `.github/workflows/ci.yml` com `@lhci/cli` via `npx` e `lighthouserc.json` (audita `/`, `/atlas` e `/dex/1`).
- [~] **E2E expandido e cross-browser**: `/quiz` e exportação JSON/CSV cobertos em `tests/e2e/v22.spec.ts`; restam funcionamento offline básico (PWA) e fluxo crítico em Firefox/WebKit.
- [ ] **Migração opcional de filtros para server-side**: avaliar e, se necessário, ligar os parâmetros já prontos em `DinosaurListParams` (`search`, `dietId`, `periodId`, `sort`, `order`) na API para escalar além de 100 espécies.
- [ ] **Documentação e observabilidade**: atualizar `README.md` com screenshots da v2.2+, link da PWA e adicionar tratamento/telemetria leve de erros em produção (opcional).

Critérios de pronto: pipeline do Actions verde com `npm ci` → `typecheck` → `lint` → `test` → `build` + Lighthouse CI/orçamento de bundle monitorado; E2E cobre quiz, exports e offline básico no Chromium com ao menos um fluxo crítico em Firefox/WebKit; decisão sobre migração server-side documentada (mantendo filtragem client-side se não adotada); `README.md` atualizado com screenshots da v2.2+, URL pública/PWA e estratégia de tratamento de erros.

## Fora de escopo (por ora)

Autenticação, banco de dados próprio, internacionalização e contribuições de usuários.
