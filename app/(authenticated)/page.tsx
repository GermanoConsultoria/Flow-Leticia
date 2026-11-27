import { prisma } from '@/lib/prisma'
import DashboardTarefas from '@/components/DashboardTarefas'
import AvatarProjeto from '@/components/AvatarProjeto'
import HomeResumo from '@/components/HomeResumo'
import Link from 'next/link'
import { FolderOpen, Inbox } from 'lucide-react'
import { getSessao, buscarUsuarioPorEmail } from '@/lib/sessao'
import { redirect } from 'next/navigation'
import { hojeNoFusoBrasil } from '@/lib/date'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function Home() {
  const session = await getSessao()
  if (!session?.user?.email) redirect('/login')

  // Memoizado por request: o layout já buscou o mesmo usuário nesta navegação.
  const usuario = await buscarUsuarioPorEmail(session.user.email)

  if (!usuario) redirect('/login')

  const equipeVisual = usuario.equipes[0]?.equipe ?? null

  const hojeBrasil = hojeNoFusoBrasil()
  const horaAtual = new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hour12: false })
  const hora = Number(horaAtual)
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'
  const hojeUTC = new Date(Date.UTC(hojeBrasil.getFullYear(), hojeBrasil.getMonth(), hojeBrasil.getDate(), 3, 0, 0))

  const [atrasadas, futuras, projetosRecentes, todosProjetos, todosUsuarios] = await Promise.all([
    prisma.tarefa.findMany({
      where: { usuario_id: usuario.id, concluida: false, dt_vencimento: { lt: hojeUTC }, projeto: { ativo: true, workspace_id: usuario.workspace_id } },
      take: 50,
      orderBy: { dt_vencimento: 'asc' },
      include: { projeto: true, usuario: true, prioridade: true, dificuldade: true, comentarios: { include: { usuario: true }, orderBy: { dt_insert: 'asc' } } }
    }),
    prisma.tarefa.findMany({
      where: { usuario_id: usuario.id, concluida: false, dt_vencimento: { gte: hojeUTC }, projeto: { ativo: true, workspace_id: usuario.workspace_id } },
      take: 50,
      orderBy: { dt_vencimento: 'asc' },
      include: { projeto: true, usuario: true, prioridade: true, dificuldade: true, comentarios: { include: { usuario: true }, orderBy: { dt_insert: 'asc' } } }
    }),
    prisma.projeto.findMany({
      where: { ativo: true, workspace_id: usuario.workspace_id },
      orderBy: { dt_acesso: 'desc' },
      take: 6,
      include: { _count: { select: { tarefas: true } } }
    }),
    prisma.projeto.findMany({
      where: { ativo: true, workspace_id: usuario.workspace_id },
      include: { colunas: { include: { coluna: true }, orderBy: { ordem: 'asc' } } }
    }),
    prisma.usuario.findMany({
      where: { workspace_id: usuario.workspace_id },
      orderBy: { nome: 'asc' }
    }),
  ])

  const minhasTarefas = [...atrasadas, ...futuras]

  // KPIs (dados reais das consultas acima; as listas usam take: 50)
  const LIMITE = 50
  const amanhaUTC = new Date(hojeUTC.getTime() + 24 * 60 * 60 * 1000)
  const venceHoje = futuras.filter(t => t.dt_vencimento && t.dt_vencimento < amanhaUTC).length

  return (
    <div className="max-w-full lg:max-w-7xl mx-auto">
      <header className="mb-4 lg:mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
          {saudacao}, {usuario.nome.split(' ')[0]}!
        </h1>
        <p className="text-text-muted text-xs lg:text-sm mt-1">
          Aqui está o resumo global do seu dia (Todas as Equipes).
        </p>
      </header>

      {!equipeVisual && (
        <div className="mb-6 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 px-5 py-4 text-sm text-yellow-300">
          Você ainda não foi adicionado a nenhuma equipe. Aguarde o administrador te incluir em uma equipe para acessar projetos e tarefas.
        </div>
      )}

      <div className="mb-4 lg:mb-6">
        <HomeResumo
          atrasadas={atrasadas.length}
          proximas={futuras.length}
          venceHoje={venceHoje}
          projetosAtivos={todosProjetos.length}
          limite={LIMITE}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
        <DashboardTarefas
          tarefas={minhasTarefas as unknown as import('@/types').TarefaComRelacoes[]}
          usuarioNome={usuario.nome}
          usuarioId={usuario.id}
          projetosDisponiveis={todosProjetos as unknown as import('@/types').ProjetoComColunas[]}
          usuariosDisponiveis={todosUsuarios as unknown as import('@/types').UsuarioBasico[]}
          equipeAtualId={equipeVisual?.id ?? ''}
        />

        <div className="glass-card rounded-3xl overflow-hidden flex flex-col h-[500px]">
          <div className="p-4 lg:p-5 border-b border-white/[0.07] flex items-center gap-3 min-h-[72px]">
            <div className="flex h-9 w-9 lg:h-10 lg:w-10 items-center justify-center rounded-xl border border-pink-400/20 bg-pink-500/15 text-pink-300">
              <FolderOpen size={18} />
            </div>
            <div>
              <h2 className="font-bold text-foreground text-sm lg:text-base">Projetos Recentes</h2>
              <p className="text-[11px] text-text-muted">Últimos acessados no workspace</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 lg:p-4">
            {projetosRecentes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <Inbox size={36} className="mb-2 opacity-60" />
                <p className="text-xs lg:text-sm">Nenhum projeto acessado.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-3">
                {projetosRecentes.map(projeto => (
                  <Link key={projeto.id} href={`/equipe/${projeto.equipe_id}/projeto/${projeto.id}`} className="group flex h-24 lg:h-28 flex-col justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 lg:p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/30 hover:bg-white/[0.06] hover:shadow-[0_18px_40px_-22px_rgba(139,92,246,0.75)]">
                    <div className="flex items-center gap-2 lg:mb-2">
                      <AvatarProjeto projetoId={projeto.id} imagem={projeto.imagem} nome={projeto.nome} tamanho="w-8 h-8 lg:w-10 lg:h-10" readonly={true} />
                      <h3 className="font-bold text-foreground text-xs lg:text-sm truncate w-full" title={projeto.nome}>{projeto.nome}</h3>
                    </div>
                    <div className="flex justify-end items-end mt-1">
                      <span className="text-[9px] lg:text-[10px] bg-white/[0.06] text-gray-400 px-2 py-0.5 rounded-full font-medium tabular-nums">{projeto._count.tarefas} tarefas</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
