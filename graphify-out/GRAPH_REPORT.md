# Graph Report - flow-Leticia Frazon  (2026-08-11)

## Corpus Check
- 133 files · ~328,285 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 655 nodes · 1274 edges · 47 communities (39 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fae77d07`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MinhasTarefasView.tsx
- auth.ts
- dependencies
- devDependencies
- prisma.ts
- GerenciadorPacotes.tsx
- ItemComentario.tsx
- index.ts
- compilerOptions
- RecursosView.tsx
- DashboardUI.tsx
- actions.ts
- prisma
- ModalLancamento.tsx
- SinoNotificacoes.tsx
- BalanceteView.tsx
- LancamentosView.tsx
- sprint/page.tsx
- equipes/[id]/page.tsx
- projeto/[id]/page.tsx
- ClientesView.tsx
- AcoesUsuario.tsx
- ModalAlterarSenha.tsx
- ModalEditarProjeto.tsx
- Flow — Gerenciador de Projetos
- portfolio/page.tsx
- ModalCriarProjeto.tsx
- login/page.tsx
- CampoSensivel.tsx
- reset-asana.ts
- eslint.config.mjs
- next.config.ts
- postcss.config.mjs
- { GET, POST }
- mcp/route.ts
- importar-cronograma/route.ts
- ItemTarefaTemplate.tsx
- ItemColuna.tsx
- [id]/route.ts
- clientes/route.ts
- plano-contas/page.tsx

## God Nodes (most connected - your core abstractions)
1. `prisma` - 32 edges
2. `UsuarioBasico` - 31 edges
3. `TarefaComRelacoes` - 24 edges
4. `ProjetoComColunas` - 21 edges
5. `formatarDataBR()` - 17 edges
6. `compilerOptions` - 16 edges
7. `extrairHoraBRT()` - 15 edges
8. `ColunaBasica` - 15 edges
9. `ModalTarefa()` - 14 edges
10. `hojeNoFusoBrasil()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `PortfolioPage()` --calls--> `formatarDataBR()`  [EXTRACTED]
  app/equipe/[equipeId]/portfolio/page.tsx → lib/date.ts
- `ProjetoColuna` --references--> `ColunaBasica`  [EXTRACTED]
  components/ModalConfigProjeto.tsx → types/index.ts
- `ModalCriarProjeto()` --calls--> `getUsuariosDoWorkspace()`  [EXTRACTED]
  components/ModalCriarProjeto.tsx → app/actions.ts
- `BotaoStatusUsuario()` --calls--> `toggleStatusUsuario()`  [EXTRACTED]
  components/BotaoStatusUsuario.tsx → app/actions.ts
- `ProjetoPage()` --calls--> `hojeNoFusoBrasil()`  [EXTRACTED]
  app/equipe/[equipeId]/projeto/[id]/page.tsx → lib/date.ts

## Import Cycles
- None detected.

## Communities (47 total, 8 thin omitted)

### Community 0 - "MinhasTarefasView.tsx"
Cohesion: 0.07
Nodes (60): adicionarComentario(), atualizarDatasEtapa(), atualizarDataTarefa(), atualizarOrdemTarefas(), atualizarResponsavelColuna(), atualizarTarefa(), calcularProximaData(), concluirETransferirTarefa() (+52 more)

### Community 1 - "auth.ts"
Cohesion: 0.13
Nodes (7): dynamic, dynamic, dynamic, authConfig, { handlers, auth, signIn, signOut }, LoginSchema, config

### Community 2 - "dependencies"
Cohesion: 0.05
Nodes (37): axios, bcryptjs, date-fns, dotenv, lucide-react, next, next-auth, dependencies (+29 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, prisma, tailwindcss, @tailwindcss/postcss (+28 more)

### Community 4 - "prisma.ts"
Cohesion: 0.14
Nodes (6): criarEquipe(), dynamic, dynamic, dynamic, BotaoImprimir(), globalForPrisma

### Community 5 - "GerenciadorPacotes.tsx"
Cohesion: 0.21
Nodes (10): reordenarTarefasTemplate(), DraggableListContainer(), DraggableTarefaItemProps, DropZonePacoteProps, GerenciadorPacotes(), ItemTypes, useVerticalAutoScroll(), EquipeCompleta (+2 more)

### Community 6 - "ItemComentario.tsx"
Cohesion: 0.15
Nodes (14): editarComentario(), excluirComentario(), excluirEquipe(), BotaoDeletar(), Props, BotaoExcluirEquipe(), Props, ItemComentario() (+6 more)

### Community 7 - "index.ts"
Cohesion: 0.07
Nodes (29): ClientesLayout(), ConfiguracoesLayout(), EquipeLayout(), FinanceiroLayout(), NotificacoesLayout(), ActionResult, CampoAlterado, Coluna (+21 more)

### Community 8 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 9 - "RecursosView.tsx"
Cohesion: 0.07
Nodes (33): atualizarImagemProjeto(), criarRecurso(), editarRecurso(), excluirRecurso(), salvarAnexoNoBanco(), utapi, f, OurFileRouter (+25 more)

### Community 10 - "DashboardUI.tsx"
Cohesion: 0.09
Nodes (16): dynamic, Props, BarConfig, CardKPIProps, COLORS_PROJETOS, CorKPI, DadosEtapa, DadosHistorico (+8 more)

### Community 11 - "actions.ts"
Cohesion: 0.12
Nodes (12): AtualizarTarefaDTO, criarPlanoContas(), criarTarefa(), CriarTarefaDTO, editarPlanoContas(), excluirPlanoContas(), schemaCriarProjeto, schemaCriarTarefa (+4 more)

### Community 12 - "prisma"
Cohesion: 0.22
Nodes (8): AuthenticatedLayout(), AuthenticatedLayoutProps, SidebarLinkProps, SidebarRecentes(), prisma, EquipeBasica, ProjetoRecente, Usuario

### Community 13 - "ModalLancamento.tsx"
Cohesion: 0.18
Nodes (16): criarLancamento(), editarLancamento(), excluirAnexoFinanceiro(), salvarAnexoFinanceiro(), Props, formatarMoeda(), ModalLancamento(), parseCentavos() (+8 more)

### Community 14 - "SinoNotificacoes.tsx"
Cohesion: 0.08
Nodes (23): alterarMinhaSenha(), getContadorNotificacoes(), getNotificacoes(), getTarefaCompleta(), marcarComoLida(), marcarComoNaoLida(), marcarTodasComoLidas(), inter (+15 more)

### Community 15 - "BalanceteView.tsx"
Cohesion: 0.17
Nodes (11): getBalancete(), BalancetePage(), dynamic, BalanceteView(), CardResumo(), formatarMoeda(), MESES_ABREV, Props (+3 more)

### Community 16 - "LancamentosView.tsx"
Cohesion: 0.16
Nodes (13): cancelarLancamento(), excluirEAvancarRecorrencia(), excluirGrupoParcelas(), excluirLancamento(), getLancamentosFinanceiros(), pagarLancamento(), formatarData(), formatarMoeda() (+5 more)

### Community 17 - "sprint/page.tsx"
Cohesion: 0.16
Nodes (12): dynamic, MinhasTarefasPage(), revalidate, dynamic, Params, revalidate, SearchParams, SprintPage() (+4 more)

### Community 18 - "equipes/[id]/page.tsx"
Cohesion: 0.18
Nodes (9): adicionarMembroEquipe(), adicionarTarefaTemplate(), atualizarNomeEquipe(), criarColuna(), criarPacoteTemplate(), excluirPacoteTemplate(), removerMembroEquipe(), DetalhesEquipePage() (+1 more)

### Community 19 - "projeto/[id]/page.tsx"
Cohesion: 0.08
Nodes (30): desvincularColunaDoProjeto(), importarPacoteTarefas(), toggleStatusProjeto(), vincularMultiplasColunas(), ProjetoPage(), RelatorioPage(), BotaoCopiarImportacao(), BotaoStatusProjeto() (+22 more)

### Community 20 - "ClientesView.tsx"
Cohesion: 0.22
Nodes (9): Cliente, ClientesView(), formatarData(), formatarMoeda(), Props, Cliente, ModalCliente(), Props (+1 more)

### Community 21 - "AcoesUsuario.tsx"
Cohesion: 0.27
Nodes (7): editarUsuario(), toggleStatusUsuario(), AcoesUsuario(), Props, BotaoStatusUsuario(), ModalEditarUsuario(), Props

### Community 22 - "ModalAlterarSenha.tsx"
Cohesion: 0.38
Nodes (5): alterarSenhaUsuario(), ModalAlterarSenha(), Props, ModalSucesso(), Props

### Community 23 - "ModalEditarProjeto.tsx"
Cohesion: 0.27
Nodes (8): criarNovoUsuario(), editarProjeto(), excluirProjetoCompleto(), getUsuariosDoWorkspace(), GestaoUsuariosPage(), ModalCriarUsuario(), ModalEditarProjeto(), UsuarioOpcao

### Community 24 - "Flow — Gerenciador de Projetos"
Cohesion: 0.33
Nodes (5): Comandos úteis, Como rodar, Flow — Gerenciador de Projetos, Funcionalidades, Stack

### Community 25 - "portfolio/page.tsx"
Cohesion: 0.31
Nodes (6): atualizarFaseMacro(), PortfolioPage(), FiltroProps, FiltrosPortfolio(), Props, SelectFasePortfolio()

### Community 26 - "ModalCriarProjeto.tsx"
Cohesion: 0.38
Nodes (6): criarProjeto(), getColunasDaEquipe(), ColunaOpcao, ModalCriarProjeto(), Props, UsuarioOpcao

### Community 35 - "mcp/route.ts"
Cohesion: 0.33
Nodes (5): FORMATO_MAP, FUNIL_MAP, POST(), TOOLS, validateKey()

### Community 36 - "importar-cronograma/route.ts"
Cohesion: 0.33
Nodes (4): Body, FORMATO_MAP, FUNIL_MAP, TarefaCronograma

### Community 37 - "ItemTarefaTemplate.tsx"
Cohesion: 0.50
Nodes (4): editarTarefaTemplate(), removerTarefaTemplate(), ItemTarefaTemplate(), Props

### Community 38 - "ItemColuna.tsx"
Cohesion: 0.50
Nodes (3): BtnExcluirColuna(), ItemColuna(), Props

### Community 39 - "[id]/route.ts"
Cohesion: 0.83
Nodes (3): DELETE(), getWorkspaceId(), PUT()

### Community 40 - "clientes/route.ts"
Cohesion: 0.83
Nodes (3): GET(), getWorkspaceId(), POST()

## Knowledge Gaps
- **205 isolated node(s):** `schemaCriarTarefa`, `schemaCriarProjeto`, `schemaCriarUsuario`, `CriarTarefaDTO`, `AtualizarTarefaDTO` (+200 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `prisma` to `auth.ts`, `mcp/route.ts`, `prisma.ts`, `importar-cronograma/route.ts`, `[id]/route.ts`, `clientes/route.ts`, `RecursosView.tsx`, `DashboardUI.tsx`, `actions.ts`, `plano-contas/page.tsx`, `SinoNotificacoes.tsx`, `BalanceteView.tsx`, `sprint/page.tsx`, `equipes/[id]/page.tsx`, `projeto/[id]/page.tsx`, `ClientesView.tsx`, `ModalEditarProjeto.tsx`, `portfolio/page.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Why does `UsuarioBasico` connect `MinhasTarefasView.tsx` to `index.ts`, `actions.ts`, `prisma`, `SinoNotificacoes.tsx`, `projeto/[id]/page.tsx`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **What connects `schemaCriarTarefa`, `schemaCriarProjeto`, `schemaCriarUsuario` to the rest of the system?**
  _205 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MinhasTarefasView.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07228070175438596 - nodes in this community are weakly interconnected._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1323529411764706 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._