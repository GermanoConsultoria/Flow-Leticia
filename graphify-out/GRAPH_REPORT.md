# Graph Report - flow-Leticia Frazon  (2026-08-10)

## Corpus Check
- 127 files · ~327,338 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 638 nodes · 1257 edges · 35 communities (28 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d86a28f0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- MinhasTarefasView.tsx
- auth.ts
- dependencies
- devDependencies
- ModalTarefa.tsx
- equipes/[id]/page.tsx
- ModalEditarProjeto.tsx
- index.ts
- compilerOptions
- AvatarProjeto.tsx
- DashboardUI.tsx
- actions.ts
- UsuarioBasico
- ModalLancamento.tsx
- SinoNotificacoes.tsx
- BalanceteView.tsx
- LancamentosView.tsx
- RecursosView.tsx
- ColunaBasica
- ModalConfigProjeto.tsx
- ClientesView.tsx
- AcoesUsuario.tsx
- ModalAlterarSenha.tsx
- ColunaKanban.tsx
- Flow — Gerenciador de Projetos
- app/layout.tsx
- ModalMinhaSenha.tsx
- login/page.tsx
- CampoSensivel.tsx
- reset-asana.ts
- eslint.config.mjs
- next.config.ts
- postcss.config.mjs
- { GET, POST }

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
- `Props` --references--> `TarefaComRelacoes`  [EXTRACTED]
  components/CalendarView.tsx → types/index.ts
- `CalendarDayCellProps` --references--> `TarefaComRelacoes`  [EXTRACTED]
  components/CalendarView.tsx → types/index.ts
- `MinhasTarefasClient()` --calls--> `formatarDataBR()`  [EXTRACTED]
  components/MinhasTarefasClient.tsx → lib/date.ts
- `ProjetoColuna` --references--> `ColunaBasica`  [EXTRACTED]
  components/ModalConfigProjeto.tsx → types/index.ts
- `DashboardTarefas()` --calls--> `concluirTarefaComComentario()`  [EXTRACTED]
  components/DashboardTarefas.tsx → app/actions.ts

## Import Cycles
- None detected.

## Communities (35 total, 7 thin omitted)

### Community 0 - "MinhasTarefasView.tsx"
Cohesion: 0.05
Nodes (55): atualizarDatasEtapa(), atualizarFaseMacro(), atualizarOrdemTarefas(), atualizarResponsavelColuna(), concluirETransferirTarefa(), moverTarefaDeColuna(), reordenarColunas(), toggleStatusProjeto() (+47 more)

### Community 1 - "auth.ts"
Cohesion: 0.05
Nodes (34): criarEquipe(), DELETE(), getWorkspaceId(), PUT(), GET(), getWorkspaceId(), POST(), Body (+26 more)

### Community 2 - "dependencies"
Cohesion: 0.05
Nodes (37): axios, bcryptjs, date-fns, dotenv, lucide-react, next, next-auth, dependencies (+29 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, prisma, tailwindcss, @tailwindcss/postcss (+28 more)

### Community 4 - "ModalTarefa.tsx"
Cohesion: 0.10
Nodes (28): adicionarComentario(), atualizarDataTarefa(), atualizarTarefa(), calcularProximaData(), concluirTarefaComComentario(), excluirAnexo(), excluirTarefa(), salvarAnexoNoBanco() (+20 more)

### Community 5 - "equipes/[id]/page.tsx"
Cohesion: 0.08
Nodes (26): adicionarMembroEquipe(), adicionarTarefaTemplate(), atualizarNomeEquipe(), criarColuna(), criarPacoteTemplate(), editarTarefaTemplate(), excluirPacoteTemplate(), removerMembroEquipe() (+18 more)

### Community 6 - "ModalEditarProjeto.tsx"
Cohesion: 0.09
Nodes (26): criarProjeto(), editarComentario(), editarProjeto(), excluirComentario(), excluirEquipe(), excluirProjetoCompleto(), getColunasDaEquipe(), getUsuariosDoWorkspace() (+18 more)

### Community 7 - "index.ts"
Cohesion: 0.07
Nodes (28): ClientesLayout(), ConfiguracoesLayout(), EquipeLayout(), FinanceiroLayout(), NotificacoesLayout(), ActionResult, CampoAlterado, Coluna (+20 more)

### Community 8 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 9 - "AvatarProjeto.tsx"
Cohesion: 0.11
Nodes (17): atualizarImagemProjeto(), utapi, f, OurFileRouter, { GET, POST }, dynamic, AvatarProjeto(), Props (+9 more)

### Community 10 - "DashboardUI.tsx"
Cohesion: 0.09
Nodes (16): dynamic, Props, BarConfig, CardKPIProps, COLORS_PROJETOS, CorKPI, DadosEtapa, DadosHistorico (+8 more)

### Community 11 - "actions.ts"
Cohesion: 0.13
Nodes (13): AtualizarTarefaDTO, criarNovoUsuario(), criarPlanoContas(), CriarTarefaDTO, editarPlanoContas(), excluirPlanoContas(), schemaCriarProjeto, schemaCriarTarefa (+5 more)

### Community 12 - "UsuarioBasico"
Cohesion: 0.20
Nodes (16): AuthenticatedLayoutProps, CardProps, Props, Props, Props, Props, DraggableKanbanCardProps, KanbanColumnProps (+8 more)

### Community 13 - "ModalLancamento.tsx"
Cohesion: 0.18
Nodes (16): criarLancamento(), editarLancamento(), excluirAnexoFinanceiro(), salvarAnexoFinanceiro(), Props, formatarMoeda(), ModalLancamento(), parseCentavos() (+8 more)

### Community 14 - "SinoNotificacoes.tsx"
Cohesion: 0.16
Nodes (12): getContadorNotificacoes(), getNotificacoes(), marcarComoLida(), marcarComoNaoLida(), marcarTodasComoLidas(), NotificacoesView(), Props, dynamic (+4 more)

### Community 15 - "BalanceteView.tsx"
Cohesion: 0.17
Nodes (11): getBalancete(), BalancetePage(), dynamic, BalanceteView(), CardResumo(), formatarMoeda(), MESES_ABREV, Props (+3 more)

### Community 16 - "LancamentosView.tsx"
Cohesion: 0.16
Nodes (13): cancelarLancamento(), excluirEAvancarRecorrencia(), excluirGrupoParcelas(), excluirLancamento(), getLancamentosFinanceiros(), pagarLancamento(), formatarData(), formatarMoeda() (+5 more)

### Community 17 - "RecursosView.tsx"
Cohesion: 0.24
Nodes (10): criarRecurso(), editarRecurso(), excluirRecurso(), dynamic, CATEGORIAS, iconeDeCategoria(), ordenarCategorias(), Props (+2 more)

### Community 18 - "ColunaBasica"
Cohesion: 0.22
Nodes (9): criarTarefa(), importarPacoteTarefas(), Props, Props, ModalImportarPacote(), PacoteOpcao, Props, TarefaTemplate (+1 more)

### Community 19 - "ModalConfigProjeto.tsx"
Cohesion: 0.24
Nodes (9): desvincularColunaDoProjeto(), vincularMultiplasColunas(), MinhasTarefasClient(), Props, ModalConfigProjeto(), ProjetoColuna, Props, Props (+1 more)

### Community 20 - "ClientesView.tsx"
Cohesion: 0.25
Nodes (9): Cliente, ClientesView(), formatarData(), formatarMoeda(), Props, Cliente, ModalCliente(), Props (+1 more)

### Community 21 - "AcoesUsuario.tsx"
Cohesion: 0.27
Nodes (7): editarUsuario(), toggleStatusUsuario(), AcoesUsuario(), Props, BotaoStatusUsuario(), ModalEditarUsuario(), Props

### Community 22 - "ModalAlterarSenha.tsx"
Cohesion: 0.38
Nodes (5): alterarSenhaUsuario(), ModalAlterarSenha(), Props, ModalSucesso(), Props

### Community 23 - "ColunaKanban.tsx"
Cohesion: 0.29
Nodes (3): ItemTypes, Props, Props

### Community 24 - "Flow — Gerenciador de Projetos"
Cohesion: 0.33
Nodes (5): Comandos úteis, Como rodar, Flow — Gerenciador de Projetos, Funcionalidades, Stack

### Community 25 - "app/layout.tsx"
Cohesion: 0.40
Nodes (3): inter, metadata, viewport

### Community 26 - "ModalMinhaSenha.tsx"
Cohesion: 0.50
Nodes (3): alterarMinhaSenha(), ModalMinhaSenha(), Props

## Knowledge Gaps
- **203 isolated node(s):** `schemaCriarTarefa`, `schemaCriarProjeto`, `schemaCriarUsuario`, `CriarTarefaDTO`, `AtualizarTarefaDTO` (+198 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `auth.ts` to `MinhasTarefasView.tsx`, `equipes/[id]/page.tsx`, `AvatarProjeto.tsx`, `DashboardUI.tsx`, `actions.ts`, `SinoNotificacoes.tsx`, `BalanceteView.tsx`, `RecursosView.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Why does `UsuarioBasico` connect `UsuarioBasico` to `MinhasTarefasView.tsx`, `auth.ts`, `ModalTarefa.tsx`, `index.ts`, `SinoNotificacoes.tsx`, `ColunaBasica`, `ColunaKanban.tsx`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **What connects `schemaCriarTarefa`, `schemaCriarProjeto`, `schemaCriarUsuario` to the rest of the system?**
  _203 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `MinhasTarefasView.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05441400304414003 - nodes in this community are weakly interconnected._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05134575569358178 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._