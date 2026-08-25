import jsPDF from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import type { LancamentoComRelacoes, TipoLancamento, StatusLancamento } from '@/types'

const STATUS_LABEL: Record<StatusLancamento, string> = {
  PENDENTE: 'Pendente',
  PAGO: 'Pago',
  CANCELADO: 'Cancelado',
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatarData(data: Date | string) {
  return new Date(data).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
}

interface GerarPdfParams {
  lancamentos: LancamentoComRelacoes[]
  tipo: TipoLancamento
  labelPeriodo: string
}

export function gerarPdfLancamentos({ lancamentos, tipo, labelPeriodo }: GerarPdfParams): Blob {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const titulo = tipo === 'DESPESA' ? 'Contas a Pagar' : 'Contas a Receber'
  const corDestaque: [number, number, number] = tipo === 'DESPESA' ? [185, 28, 28] : [4, 120, 87]

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(20)
  doc.text(titulo, 14, 16)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(110)
  doc.text(`Período: ${labelPeriodo}`, 14, 22)
  doc.text(
    `Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
    14,
    27
  )

  const cabecalho = tipo === 'DESPESA'
    ? ['Descrição', 'Beneficiário', 'Categoria', 'Valor', 'Vencimento', 'Pagamento', 'Nº Doc.', 'Status']
    : ['Descrição', 'Categoria', 'Valor', 'Vencimento', 'Pagamento', 'Nº Doc.', 'Status']

  const colunaValorIndex = tipo === 'DESPESA' ? 3 : 2

  const linhas = lancamentos.map(l => {
    const descricao = l.descricao + (l.numero_parcelas && l.numero_parcelas > 1 ? ` (${l.parcela_atual}/${l.numero_parcelas})` : '')
    const linha = [descricao]
    if (tipo === 'DESPESA') linha.push(l.beneficiario ?? '—')
    linha.push(
      l.plano_contas.nome,
      formatarMoeda(Number(l.valor)),
      formatarData(l.dt_vencimento),
      l.dt_pagamento ? formatarData(l.dt_pagamento) : '—',
      l.numero_documento ?? '—',
      STATUS_LABEL[l.status] ?? l.status
    )
    return linha
  })

  autoTable(doc, {
    startY: 32,
    head: [cabecalho],
    body: linhas,
    styles: { fontSize: 8, cellPadding: 2.2, textColor: 30 },
    headStyles: { fillColor: corDestaque, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [246, 247, 249] },
    columnStyles: { [colunaValorIndex]: { halign: 'right' } },
    margin: { left: 14, right: 14 },
  })

  const totalPendente = lancamentos.filter(l => l.status === 'PENDENTE').reduce((s, l) => s + Number(l.valor), 0)
  const totalPago = lancamentos.filter(l => l.status === 'PAGO').reduce((s, l) => s + Number(l.valor), 0)

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(20)
  doc.text(`Total Pendente: ${formatarMoeda(totalPendente)}`, 14, finalY)
  doc.text(`Total ${tipo === 'DESPESA' ? 'Pago' : 'Recebido'}: ${formatarMoeda(totalPago)}`, 14, finalY + 6)

  const totalPaginas = doc.getNumberOfPages()
  for (let i = 1; i <= totalPaginas; i++) {
    doc.setPage(i)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(150)
    const largura = doc.internal.pageSize.getWidth()
    const altura = doc.internal.pageSize.getHeight()
    doc.text(`Página ${i} de ${totalPaginas}`, largura - 14, altura - 8, { align: 'right' })
  }

  return doc.output('blob')
}
