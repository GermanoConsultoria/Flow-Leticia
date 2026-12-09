import { prisma } from '@/lib/prisma'
import { getSessao, buscarUsuarioPorEmail } from '@/lib/sessao'
import { redirect } from 'next/navigation'
import LancamentosView from '@/components/financeiro/LancamentosView'

export const dynamic = 'force-dynamic'

export default async function ContasAPagarPage() {
  const session = await getSessao()
  if (!session?.user?.email) redirect('/login')

  const usuario = await buscarUsuarioPorEmail(session.user.email)
  if (!usuario) redirect('/login')

  // Lançamentos e plano de contas não dependem um do outro: buscados em paralelo.
  const [lancamentos, planoContas] = await Promise.all([
    prisma.lancamentoFinanceiro.findMany({
      where: { workspace_id: usuario.workspace_id, tipo: 'DESPESA' },
      include: { plano_contas: true, anexos: true, parciais: { orderBy: { dt_pagamento: 'asc' } } },
      orderBy: { dt_vencimento: 'asc' },
    }),
    prisma.planoContas.findMany({
      where: { workspace_id: usuario.workspace_id, tipo: 'DESPESA', ativo: true },
      orderBy: { nome: 'asc' },
    }),
  ])

  const lancamentosSerializados = lancamentos.map(l => ({
    ...l,
    valor: Number(l.valor),
    parciais: l.parciais.map(p => ({ ...p, valor: Number(p.valor) })),
  }))

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto">
      <header className="mb-6 border-b border-border pb-4">
        <h1 className="text-2xl font-bold text-foreground">Contas a Pagar</h1>
        <p className="text-sm text-gray-500 mt-1">Gerencie suas despesas e obrigações financeiras.</p>
      </header>
      <LancamentosView
        lancamentos={lancamentosSerializados as never}
        planoContas={planoContas}
        tipo="DESPESA"
      />
    </div>
  )
}
