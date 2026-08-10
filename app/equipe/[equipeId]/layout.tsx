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
    prisma.projeto.findMany({
      where: { equipe_id: equipeId, ativo: true },
      orderBy: { dt_acesso: 'desc' },
      take: 10,
      select: { id: true, nome: true, dt_acesso: true, imagem: true }
    }),
    prisma.usuario.findMany({
      where: { workspace_id: usuario.workspace_id },
      select: { id: true, nome: true, email: true, cargo: true, imagem: true }
    }),
    // Apenas colunas — tarefas são buscadas sob demanda ao clicar na notificação
    prisma.projeto.findMany({
      where: { workspace_id: usuario.workspace_id, ativo: true },
      select: {
        id: true, nome: true,
        colunas: { include: { coluna: true }, orderBy: { ordem: 'asc' } }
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