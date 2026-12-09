import { prisma } from '@/lib/prisma'
import { getSessao, buscarUsuarioPorEmail } from '@/lib/sessao'
import { redirect } from 'next/navigation'
import RecursosView from '@/components/RecursosView'

export const dynamic = 'force-dynamic'

export default async function RecursosPage({ params }: { params: Promise<{ equipeId: string }> }) {
  const { equipeId } = await params

  const session = await getSessao()
  if (!session?.user?.email) redirect('/login')

  const usuarioLogado = await buscarUsuarioPorEmail(session.user.email)
  if (!usuarioLogado) redirect('/login')

  // Equipe, recursos e papel na equipe em paralelo (antes a equipe era buscada antes, sozinha).
  const [equipe, recursos, membroEquipe] = await Promise.all([
    prisma.equipe.findUnique({ where: { id: equipeId } }),
    prisma.recursoEquipe.findMany({
      where: { equipe_id: equipeId },
      orderBy: [{ ordem: 'asc' }]
    }),
    prisma.equipeUsuario.findUnique({
      where: { equipe_id_usuario_id: { equipe_id: equipeId, usuario_id: usuarioLogado.id } }
    })
  ])
  if (!equipe) redirect('/')

  const roleNaEquipe = membroEquipe?.role ?? 'MEMBER'
  const roleEfetivo = usuarioLogado.role === 'OWNER' || usuarioLogado.role === 'MANAGER'
    ? usuarioLogado.role
    : roleNaEquipe

  return (
    <RecursosView
      equipeId={equipeId}
      equipeNome={equipe.nome}
      recursosIniciais={recursos}
      roleUsuario={roleEfetivo}
    />
  )
}
