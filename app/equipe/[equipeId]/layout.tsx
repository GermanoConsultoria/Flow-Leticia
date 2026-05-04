import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import AuthenticatedLayout from '@/components/AuthenticatedLayout'

export default async function EquipeLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ equipeId: string }>
}) {
  const { equipeId } = await params
  const session = await auth()

  if (!session?.user?.email) redirect('/login')

  const usuario = await prisma.usuario.findUnique({
    where: { email: session.user.email },
    include: { equipes: { include: { equipe: true } } }
  })

  if (!usuario) redirect('/login')

  const equipeAtual = usuario.equipes.find(e => e.equipe_id === equipeId)
  
  if (!equipeAtual) redirect('/')

  const [projetosIniciais, usuariosDoWorkspace, projetosParaSino] = await Promise.all([
    prisma.projeto.findMany({ where: { ativo: true }, orderBy: { dt_acesso: 'desc' }, take: 10 }),
    prisma.usuario.findMany({ where: { workspace_id: usuario.workspace_id }, select: { id: true, nome: true, email: true, cargo: true, imagem: true } }),
    prisma.projeto.findMany({
      where: { workspace_id: usuario.workspace_id, ativo: true },
      include: {
        colunas: { include: { coluna: true }, orderBy: { ordem: 'asc' } },
        tarefas: {
          include: { usuario: true, coluna: true, prioridade: true, dificuldade: true, anexos: true, comentarios: { include: { usuario: true } } }
        }
      }
    })
  ])

  return (
    <AuthenticatedLayout
       usuario={usuario as unknown as import('@/types').Usuario}
       equipeAtual={equipeAtual.equipe}
       minhasEquipes={usuario.equipes.map(e => e.equipe)}
       projetosIniciais={projetosIniciais}
       usuarioLogadoId={usuario.id}
       usuariosDoWorkspace={usuariosDoWorkspace}
       projetosParaSino={projetosParaSino as unknown as import('@/types').ProjetoComColunas[]}
    >
      {children}
    </AuthenticatedLayout>
  )
}