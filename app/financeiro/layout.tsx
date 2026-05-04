import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import AuthenticatedLayout from '@/components/AuthenticatedLayout'

export default async function FinanceiroLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user?.email) redirect('/login')

  const usuario = await prisma.usuario.findUnique({
    where: { email: session.user.email },
    include: { equipes: { include: { equipe: true } } }
  })

  if (!usuario) redirect('/login')

  const equipeAtual = usuario.equipes[0]?.equipe ?? null
  const minhasEquipes = usuario.equipes.map(e => e.equipe)

  const [projetosIniciais, usuariosDoWorkspace, projetosParaSino] = await Promise.all([
    prisma.projeto.findMany({ where: { workspace_id: usuario.workspace_id, ativo: true }, orderBy: { dt_acesso: 'desc' }, take: 8, select: { id: true, nome: true, imagem: true } }),
    prisma.usuario.findMany({ where: { workspace_id: usuario.workspace_id }, select: { id: true, nome: true, email: true, cargo: true, imagem: true } }),
    prisma.projeto.findMany({
      where: { workspace_id: usuario.workspace_id, ativo: true },
      include: {
        colunas: { include: { coluna: true }, orderBy: { ordem: 'asc' } },
        tarefas: { include: { usuario: true, coluna: true, prioridade: true, dificuldade: true, anexos: true, comentarios: { include: { usuario: true } } } }
      }
    })
  ])

  return (
    <AuthenticatedLayout
      usuario={usuario as unknown as import('@/types').Usuario}
      equipeAtual={equipeAtual}
      minhasEquipes={minhasEquipes}
      projetosIniciais={projetosIniciais}
      usuarioLogadoId={usuario.id}
      usuariosDoWorkspace={usuariosDoWorkspace}
      projetosParaSino={projetosParaSino as unknown as import('@/types').ProjetoComColunas[]}
    >
      {children}
    </AuthenticatedLayout>
  )
}
