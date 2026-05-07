import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// MCP Server via HTTP/SSE — protocolo suportado pelo Claude.ai Integrations
// Referência: https://modelcontextprotocol.io/docs/concepts/transports

const API_KEY = process.env.FLOW_API_KEY

function unauthorized() {
  return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
}

function validateKey(req: NextRequest) {
  const key = req.headers.get('x-api-key') ?? new URL(req.url).searchParams.get('api_key')
  return key === API_KEY
}

// ─── GET: MCP Server manifest (discovery) ────────────────────────────────────
export async function GET(req: NextRequest) {
  if (!validateKey(req)) return unauthorized()

  return NextResponse.json({
    schema_version: '2024-11-05',
    name: 'Flow V3',
    description: 'Cria e lista tarefas no Flow V3 — gerenciador de projetos da V3 Insights.',
    tools: [
      {
        name: 'listar_projetos',
        description: 'Lista todos os projetos ativos do workspace.',
        inputSchema: {
          type: 'object',
          properties: {},
          required: [],
        },
      },
      {
        name: 'importar_cronograma',
        description: 'Cria múltiplas tarefas em um projeto a partir de um cronograma de conteúdo.',
        inputSchema: {
          type: 'object',
          properties: {
            projeto_id: {
              type: 'string',
              description: 'ID do projeto onde as tarefas serão criadas.',
            },
            tarefas: {
              type: 'array',
              description: 'Lista de conteúdos do cronograma.',
              items: {
                type: 'object',
                properties: {
                  titulo: { type: 'string', description: 'Título do conteúdo.' },
                  data_postagem: { type: 'string', description: 'Data no formato YYYY-MM-DD.' },
                  formato: { type: 'string', enum: ['Reels', 'Carrossel', 'Estático'], description: 'Formato do conteúdo.' },
                  funil: { type: 'string', enum: ['TOPO', 'MEIO', 'FUNDO'], description: 'Etapa do funil.' },
                  legenda: { type: 'string', description: 'Legenda formatada para Instagram com \\n\\n entre parágrafos.' },
                  roteiro: { type: 'string', description: 'Roteiro ou desenvolvimento completo do conteúdo.' },
                  orientacoes_gravacao: { type: 'string', description: 'Orientações de gravação (apenas para Reels).' },
                  orientacoes_design: { type: 'string', description: 'Orientações de design (apenas para Carrossel e Estático).' },
                  link_referencia: { type: 'string', description: 'Link de referência, se houver.' },
                },
                required: ['titulo', 'data_postagem', 'formato', 'funil'],
              },
            },
          },
          required: ['projeto_id', 'tarefas'],
        },
      },
    ],
  })
}

// ─── POST: MCP tool call ──────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  if (!validateKey(req)) return unauthorized()

  const body = await req.json()
  const { tool, input } = body as { tool: string; input: Record<string, unknown> }

  // ── listar_projetos ──────────────────────────────────────────────────────────
  if (tool === 'listar_projetos') {
    const projetos = await prisma.projeto.findMany({
      where: { ativo: true },
      orderBy: { nome: 'asc' },
      select: { id: true, nome: true, equipe: { select: { nome: true } } },
    })

    return NextResponse.json({
      result: projetos.map(p => ({
        id: p.id,
        nome: p.nome,
        equipe: p.equipe?.nome ?? null,
      })),
    })
  }

  // ── importar_cronograma ──────────────────────────────────────────────────────
  if (tool === 'importar_cronograma') {
    const { projeto_id, tarefas } = input as {
      projeto_id: string
      tarefas: Array<{
        titulo: string
        data_postagem: string
        formato: string
        funil: string
        legenda?: string
        roteiro?: string
        orientacoes_gravacao?: string
        orientacoes_design?: string
        link_referencia?: string
      }>
    }

    const projeto = await prisma.projeto.findUnique({
      where: { id: projeto_id },
      include: { colunas: { include: { coluna: true }, orderBy: { ordem: 'asc' } } },
    })

    if (!projeto) return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 })

    const colunaInicial =
      projeto.colunas.find(pc => pc.coluna.nome.toUpperCase() === 'NÃO INICIADO') ??
      projeto.colunas.find(pc => pc.coluna.nome.toUpperCase() === 'PLANEJAMENTO') ??
      projeto.colunas.find(pc => pc.coluna.nome.toUpperCase() === 'PARA FAZER') ??
      projeto.colunas[0]

    const colunaId = colunaInicial?.coluna_id ?? null

    const [prioridade, dificuldade] = await Promise.all([
      prisma.opcaoPrioridade.findFirst({ orderBy: { id: 'asc' } }),
      prisma.opcaoDificuldade.findFirst({ orderBy: { id: 'asc' } }),
    ])

    if (!prioridade || !dificuldade) {
      return NextResponse.json({ error: 'Prioridade ou dificuldade padrão não encontrada.' }, { status: 500 })
    }

    const FORMATO_MAP: Record<string, string> = {
      reels: 'REELS', carrossel: 'CARROSSEL', carrosseis: 'CARROSSEL',
      estático: 'ÚNICO', estatico: 'ÚNICO', único: 'ÚNICO', unico: 'ÚNICO',
    }
    const FUNIL_MAP: Record<string, string> = { topo: 'TOPO', meio: 'MEIO', fundo: 'FUNDO' }

    const criadas: string[] = []
    const erros: string[] = []

    for (const item of tarefas) {
      try {
        const partes: string[] = []
        if (item.legenda) partes.push(`📝 LEGENDA\n\n${item.legenda}`)
        if (item.roteiro) partes.push(`🎬 ROTEIRO / DESENVOLVIMENTO\n\n${item.roteiro}`)
        if (item.orientacoes_gravacao) partes.push(`🎥 ORIENTAÇÕES DE GRAVAÇÃO\n\n${item.orientacoes_gravacao}`)
        if (item.orientacoes_design) partes.push(`🎨 ORIENTAÇÕES DE DESIGN\n\n${item.orientacoes_design}`)
        if (item.link_referencia) partes.push(`🔗 LINK DE REFERÊNCIA\n\n${item.link_referencia}`)
        const descricao = partes.join('\n\n---\n\n') || null

        await prisma.tarefa.create({
          data: {
            titulo: item.titulo,
            descricao,
            projeto_id,
            coluna_id: colunaId,
            prioridade_id: prioridade.id,
            dificuldade_id: dificuldade.id,
            dt_vencimento: item.data_postagem ? new Date(`${item.data_postagem}T12:00:00-03:00`) : null,
            formato: FORMATO_MAP[item.formato?.toLowerCase()?.trim()] ?? null,
            selecionar: FUNIL_MAP[item.funil?.toLowerCase()?.trim()] ?? null,
            recorrencia: 'NAO',
            ordem: 0,
          },
        })
        criadas.push(item.titulo)
      } catch {
        erros.push(item.titulo)
      }
    }

    return NextResponse.json({
      result: {
        sucesso: true,
        criadas: criadas.length,
        erros: erros.length,
        mensagem: `${criadas.length} tarefa(s) criada(s) com sucesso no projeto "${projeto.nome}".${erros.length > 0 ? ` Falhas: ${erros.join(', ')}` : ''}`,
      },
    })
  }

  return NextResponse.json({ error: 'Tool não encontrada.' }, { status: 404 })
}
