'use client'

import { useState, useEffect, useTransition, useId } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts'
import { 
  LayoutDashboard, Users, AlertTriangle, History, Filter, 
  BarChart3, LineChart as IconLine, PieChart as IconPie, CheckCircle2, 
  Clock, Rocket, Layers
} from 'lucide-react'
import { StatsCard, GlassTabs, FadeSwap, Skeleton, chartTheme, type Tom } from './ui/glass'

const COLOR_CONCLUIDA = '#10b981' 
const COLOR_PENDENTE = '#6366f1'  
const COLOR_ATRASADA = '#ef4444'  

const COLORS_PROJETOS = [
    '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
    '#ec4899', '#06b6d4', '#84cc16', '#14b8a6', '#f43f5e',
    '#22c55e', '#eab308', '#d946ef', '#3b82f6', '#f97316'
]

interface DadosProjeto {
  nome: string
  total: number
  concluidas: number
  pendentes: number
  atrasadas: number
}

interface DadosUsuario {
  id?: string | null
  nome: string
  concluidas: number
  pendentes: number
  atrasadas: number
  total?: number
}

interface DadosEtapa {
  name: string
  qtd: number
}

interface DadosHistorico {
  projeto: string
  qtd: number
}

interface ResumoGeral {
  total: number
  concluidas: number
  atrasadas: number
  pendentes: number
  taxaConclusao: number
  taxaAtraso: number
  taxaPendente: number
}

interface DashboardUIProps {
  equipeId: string
  dadosProjetos: DadosProjeto[]
  dadosUsuarios: DadosUsuario[]
  dadosEtapas: DadosEtapa[]
  dadosHistorico: DadosHistorico[]
  resumoGeral: ResumoGeral
  listaProjetos: { id: string; nome: string }[]
  listaUsuarios: { id: string; nome: string }[]
}

interface BarConfig {
  key: string
  name: string
  color: string
}

interface GraficoUniversalProps {
  type: 'BAR' | 'LINE' | 'PIE'
  data: Record<string, unknown>[]
  xKey: string
  bars: BarConfig[]
}

export default function DashboardUI({ 
    equipeId, dadosProjetos, dadosUsuarios, dadosEtapas, dadosHistorico, resumoGeral,
    listaProjetos, listaUsuarios 
}: DashboardUIProps) {
  
  const [abaAtiva, setAbaAtiva] = useState<'TAREFAS' | 'PROJETOS' | 'SPRINT'>('TAREFAS')
  
  const [relatorioTarefas, setRelatorioTarefas] = useState('PRODUTIVIDADE')
  const [tipoGraficoTarefas, setTipoGraficoTarefas] = useState<'BAR' | 'LINE' | 'PIE'>('BAR')

  const [relatorioProjetos, setRelatorioProjetos] = useState('STATUS_GERAL')
  const [tipoGraficoProjetos, setTipoGraficoProjetos] = useState<'BAR' | 'LINE' | 'PIE'>('BAR')

  const router = useRouter()
  const searchParams = useSearchParams()
  // Navegação dos filtros em transição: mostra o esqueleto sobre os gráficos enquanto o
  // servidor recalcula os dados (antes a tela ficava parada, sem retorno visual).
  const [carregando, iniciarTransicao] = useTransition()

  const getValorInicial = (chave: string) => {
      const valorUrl = searchParams.get(chave)
      if (valorUrl) return valorUrl
      const hoje = new Date()
      if (chave === 'inicio') return new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().split('T')[0]
      if (chave === 'fim') return new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString().split('T')[0]
      return ''
  }

  const [filtros, setFiltros] = useState({
      inicio: getValorInicial('inicio'),
      fim: getValorInicial('fim'),
      projetoId: searchParams.get('projetoId') || '',
      usuarioId: searchParams.get('usuarioId') || ''
  })

  useEffect(() => {
      setFiltros({
          inicio: getValorInicial('inicio'),
          fim: getValorInicial('fim'),
          projetoId: searchParams.get('projetoId') || '',
          usuarioId: searchParams.get('usuarioId') || ''
      })
  }, [searchParams])

  const aplicarFiltro = () => {
      const params = new URLSearchParams()
      if (filtros.inicio) params.set('inicio', filtros.inicio)
      if (filtros.fim) params.set('fim', filtros.fim)
      if (filtros.projetoId) params.set('projetoId', filtros.projetoId)
      if (filtros.usuarioId) params.set('usuarioId', filtros.usuarioId)
      iniciarTransicao(() => {
          router.push(`/equipe/${equipeId}/dashboards?${params.toString()}`)
          router.refresh()
      })
  }

  return (
    <div className="space-y-6">
      {/* BARRA DE FILTROS */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap gap-4 items-end">
          <div>
              <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1 ml-1">Início</label>
              <input type="date" value={filtros.inicio} onChange={e => setFiltros(prev => ({ ...prev, inicio: e.target.value }))} className="border border-border rounded-full px-4 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-violet-500/60 scheme-dark tabular-nums"/>
          </div>
          <div>
              <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1 ml-1">Fim</label>
              <input type="date" value={filtros.fim} onChange={e => setFiltros(prev => ({ ...prev, fim: e.target.value }))} className="border border-border rounded-full px-4 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-violet-500/60 scheme-dark tabular-nums"/>
          </div>
          <div className="min-w-[150px]">
              <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1 ml-1">Projeto</label>
              <select value={filtros.projetoId} onChange={e => setFiltros(prev => ({ ...prev, projetoId: e.target.value }))} className="w-full border border-border rounded-full px-4 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-violet-500/60">
                  <option value="">Todos os Projetos</option>
                  {listaProjetos.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
          </div>
          <div className="min-w-[150px]">
              <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1 ml-1">Usuário</label>
              <select value={filtros.usuarioId} onChange={e => setFiltros(prev => ({ ...prev, usuarioId: e.target.value }))} className="w-full border border-border rounded-full px-4 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-violet-500/60">
                  <option value="">Todos os Usuários</option>
                  {listaUsuarios.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
              </select>
          </div>
          <button onClick={aplicarFiltro} disabled={carregando} className="bg-violet-500 hover:bg-violet-400 text-white px-5 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors h-[38px] shadow-[0_8px_24px_-10px_rgba(139,92,246,0.9)] disabled:opacity-70">
              <Filter size={16} /> {carregando ? 'Filtrando…' : 'Filtrar'}
          </button>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <CardKPI titulo="Total Tarefas" valor={resumoGeral.total} icon={LayoutDashboard} cor="violet" delay={0} />
          <CardKPI titulo="Concluídas" valor={resumoGeral.concluidas} sub={`${resumoGeral.taxaConclusao}%`} icon={Users} cor="emerald" delay={0.04} />
          <CardKPI titulo="Atrasadas" valor={resumoGeral.atrasadas} sub={`${resumoGeral.taxaAtraso}%`} icon={AlertTriangle} cor="red" delay={0.08} />
          <CardKPI titulo="Pendentes" valor={resumoGeral.pendentes} sub={`${resumoGeral.taxaPendente}%`} icon={Clock} cor="indigo" delay={0.12} />
          <CardKPI titulo="Alterações" valor={dadosHistorico.reduce((acc, curr) => acc + curr.qtd, 0)} icon={History} cor="amber" delay={0.16} />
      </div>

      {/* RESUMO POR USUÁRIO */}
      {dadosUsuarios.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-text-muted uppercase tracking-wider">Resumo por Usuário</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {dadosUsuarios.map(u => {
              const total = u.total ?? (u.concluidas + u.atrasadas + (u.pendentes ?? 0))
              const taxa = total > 0 ? Math.round((u.concluidas / total) * 100) : 0
              const isAtivo = filtros.usuarioId === u.id
              return (
                <button
                  key={u.id ?? u.nome}
                  onClick={() => {
                    if (!u.id) return
                    const params = new URLSearchParams()
                    if (filtros.inicio) params.set('inicio', filtros.inicio)
                    if (filtros.fim) params.set('fim', filtros.fim)
                    if (filtros.projetoId) params.set('projetoId', filtros.projetoId)
                    if (isAtivo) {
                      params.delete('usuarioId')
                    } else {
                      params.set('usuarioId', u.id)
                    }
                    iniciarTransicao(() => {
                      router.push(`/equipe/${equipeId}/dashboards?${params.toString()}`)
                      router.refresh()
                    })
                  }}
                  aria-pressed={isAtivo}
                  className={`glass-card text-left p-4 rounded-2xl transition-all duration-200 hover:-translate-y-0.5 ${isAtivo ? 'ring-2 ring-violet-400/60' : 'hover:border-violet-400/30 hover:shadow-[0_18px_40px_-22px_rgba(139,92,246,0.75)]'}`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isAtivo ? 'bg-gradient-to-br from-violet-400 to-violet-700 text-white' : 'bg-violet-500/15 text-violet-300 border border-violet-400/20'}`}>
                      {u.nome.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="text-sm font-bold text-foreground truncate leading-tight" title={u.nome}>{u.nome}</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-text-muted">{u.concluidas} concluídas</span>
                      <span className="font-bold text-emerald-400 tabular-nums">{taxa}%</span>
                    </div>
                    <div className="w-full bg-white/[0.08] rounded-full h-1.5">
                      <div className="bg-gradient-to-r from-emerald-500 to-emerald-300 h-1.5 rounded-full transition-all shadow-[0_0_10px_rgba(52,211,153,0.5)]" style={{ width: `${taxa}%` }} />
                    </div>
                    {u.atrasadas > 0 && (
                      <p className="text-[11px] text-red-400 font-medium tabular-nums">{u.atrasadas} atrasada{u.atrasadas > 1 ? 's' : ''}</p>
                    )}
                    <p className="text-[10px] text-text-muted tabular-nums">{total} no período</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ABAS — cápsula com pílula ativa deslizante */}
      <div className="mt-6">
        <GlassTabs
          value={abaAtiva}
          onChange={setAbaAtiva}
          items={[
            { value: 'TAREFAS', label: 'Tarefas & Equipe', icon: Users },
            { value: 'PROJETOS', label: 'Projetos & Etapas', icon: Layers },
            { value: 'SPRINT', label: 'Sprint', icon: Rocket },
          ]}
        />
      </div>

      {/* CONTEÚDO */}
      <FadeSwap id={abaAtiva} className="min-h-[500px] pt-2">
          
          {/* ABA TAREFAS */}
          {abaAtiva === 'TAREFAS' && (
             <div className="flex flex-col gap-4">
                <div className="glass-card flex flex-wrap justify-between items-center gap-4 p-4 rounded-2xl">
                    <select value={relatorioTarefas} onChange={e => setRelatorioTarefas(e.target.value)} className="border border-border rounded-full px-4 py-2 text-sm font-bold text-foreground outline-none focus:ring-2 focus:ring-violet-500/60 min-w-[250px]">
                        <option value="PRODUTIVIDADE">Tarefas Concluidas por Usuário</option>
                        <option value="ATRASOS">Tarefas Atrasadas por Usuário</option>
                    </select>
                    <TypeSelector active={tipoGraficoTarefas} onChange={setTipoGraficoTarefas} />
                </div>

                <div className="glass-card relative rounded-2xl p-6 min-h-[450px]">
                    {carregando && <GraficoCarregando />}
                    {relatorioTarefas === 'PRODUTIVIDADE' && (
                        <GraficoUniversal 
                            type={tipoGraficoTarefas} 
                            data={dadosUsuarios as unknown as Record<string, unknown>[]} 
                            xKey="nome" 
                            bars={[{ key: 'concluidas', name: 'Entregues', color: COLOR_CONCLUIDA }]} 
                        />
                    )}
                    {relatorioTarefas === 'ATRASOS' && (
                        <GraficoUniversal 
                            type={tipoGraficoTarefas} 
                            data={[...dadosUsuarios].sort((a,b) => b.atrasadas - a.atrasadas) as unknown as Record<string, unknown>[]}
                            xKey="nome" 
                            bars={[{ key: 'atrasadas', name: 'Atrasos', color: COLOR_ATRASADA }]} 
                        />
                    )}
                </div>
             </div>
          )}

          {/* ABA PROJETOS */}
          {abaAtiva === 'PROJETOS' && (
              <div className="flex flex-col gap-4">
                  <div className="glass-card flex flex-wrap justify-between items-center gap-4 p-4 rounded-2xl">
                    <select value={relatorioProjetos} onChange={e => setRelatorioProjetos(e.target.value)} className="border border-border rounded-full px-4 py-2 text-sm font-bold text-foreground outline-none focus:ring-2 focus:ring-violet-500/60 min-w-[250px]">
                        <option value="STATUS_GERAL">Status Geral (Total)</option>
                        <option value="ETAPAS">Volume por Etapa</option>
                        <option value="VOLATILIDADE">Reagendamentos</option>
                    </select>
                    <TypeSelector active={tipoGraficoProjetos} onChange={setTipoGraficoProjetos} />
                </div>

                <div className="glass-card relative rounded-2xl p-6 min-h-[450px]">
                    {carregando && <GraficoCarregando />}
                    {relatorioProjetos === 'STATUS_GERAL' && (
                         <GraficoUniversal 
                            type={tipoGraficoProjetos}
                            data={dadosProjetos as unknown as Record<string, unknown>[]}
                            xKey="nome"
                            bars={tipoGraficoProjetos === 'PIE'
                                ? [{ key: 'total', name: 'Total de Tarefas', color: '#888' }]
                                : [
                                    { key: 'concluidas', name: 'Concluídas', color: COLOR_CONCLUIDA },
                                    { key: 'pendentes', name: 'Abertas', color: COLOR_PENDENTE },
                                    { key: 'atrasadas', name: 'Atrasadas', color: COLOR_ATRASADA }
                                ]
                            }
                         />
                    )}
                    {relatorioProjetos === 'ETAPAS' && (
                        <GraficoUniversal type={tipoGraficoProjetos} data={dadosEtapas as unknown as Record<string, unknown>[]} xKey="name" bars={[{ key: 'qtd', name: 'Volume', color: COLORS_PROJETOS[0] }]} />
                    )}
                    {relatorioProjetos === 'VOLATILIDADE' && (
                        <GraficoUniversal type={tipoGraficoProjetos} data={dadosHistorico as unknown as Record<string, unknown>[]} xKey="projeto" bars={[{ key: 'qtd', name: 'Alterações', color: COLORS_PROJETOS[1] }]} />
                    )}
                </div>
              </div>
          )}

          {/* ABA SPRINT */}
          {abaAtiva === 'SPRINT' && (
              <div className="glass-card flex flex-col items-center justify-center py-12 text-center rounded-2xl border-dashed">
                  <div className="bg-violet-500/15 border border-violet-400/20 p-4 rounded-full mb-4"><History className="w-8 h-8 text-violet-300" /></div>
                  <h3 className="text-lg font-bold text-foreground">Relatório de Sprint</h3>
                  <p className="text-gray-500 max-w-md">Em breve.</p>
              </div>
          )}
      </FadeSwap>
    </div>
  )
}

function GraficoUniversal({ type, data, xKey, bars }: GraficoUniversalProps) {
    // Ids únicos para os gradientes (vários gráficos podem coexistir na página).
    const uid = useId().replace(/:/g, '')

    const dadosLimpos = data?.filter((item) => {
        const totalItem = bars.reduce((acc: number, b) => acc + ((item[b.key] as number) || 0), 0)
        return totalItem > 0
    }) || []

    if (dadosLimpos.length === 0) {
        return (
            <div className="h-full min-h-[350px] flex flex-col items-center justify-center text-gray-400 animate-in fade-in">
                <div className="bg-white/[0.05] border border-white/10 p-4 rounded-full mb-3"><CheckCircle2 size={40} className="text-white/40" /></div>
                <p className="font-medium text-lg">Sem dados relevantes</p>
                <p className="text-sm">Nenhum registro encontrado com valor maior que zero.</p>
            </div>
        )
    }

    const barrasAtivas = bars.filter((b) => {
        if (type === 'PIE') return true
        const somaTotalMetrica = dadosLimpos.reduce((acc: number, item) => acc + ((item[b.key] as number) || 0), 0)
        return somaTotalMetrica > 0
    })

    const eixo = { fill: chartTheme.axis, fontSize: 12 }
    const gradId = (k: string) => `flow-grad-${uid}-${k}`
    const defs = (
        <defs>
            {barrasAtivas.map(b => (
                <linearGradient key={b.key} id={gradId(b.key)} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={b.color} stopOpacity={0.95} />
                    <stop offset="100%" stopColor={b.color} stopOpacity={0.45} />
                </linearGradient>
            ))}
        </defs>
    )

    if (type === 'BAR') {
        return (
            <ResponsiveContainer width="100%" height={400}>
                <BarChart data={dadosLimpos} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    {defs}
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartTheme.grid} />
                    <XAxis dataKey={xKey} fontSize={11} interval={0} textAnchor="end" height={60} tick={{fill: 'var(--color-foreground)', fontSize: 12, fontWeight: 600}} stroke={chartTheme.grid}/>
                    <YAxis tick={eixo} stroke={chartTheme.grid} allowDecimals={false} />
                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.04)'}} {...chartTheme.tooltip} />
                    <Legend wrapperStyle={{ color: chartTheme.axis, fontSize: 12 }} />
                    {barrasAtivas.map((b) => (
                        <Bar key={b.key} dataKey={b.key} name={b.name} fill={`url(#${gradId(b.key)})`} radius={[8,8,0,0]} maxBarSize={48} animationDuration={700} />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        )
    }

    if (type === 'LINE') {
        return (
            <ResponsiveContainer width="100%" height={400}>
                <LineChart data={dadosLimpos} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartTheme.grid} />
                    <XAxis dataKey={xKey} fontSize={11} interval={0} textAnchor="end" height={60} tick={{fill: 'var(--color-foreground)', fontSize: 12, fontWeight: 600}} stroke={chartTheme.grid}/>
                    <YAxis tick={eixo} stroke={chartTheme.grid} allowDecimals={false} />
                    <Tooltip cursor={{ stroke: 'rgba(255,255,255,0.15)' }} {...chartTheme.tooltip} />
                    <Legend wrapperStyle={{ color: chartTheme.axis, fontSize: 12 }} />
                    {barrasAtivas.map((b) => (
                        <Line key={b.key} type="monotone" dataKey={b.key} name={b.name} stroke={b.color} strokeWidth={3} dot={{ r: 3, strokeWidth: 0, fill: b.color }} activeDot={{ r: 6, stroke: 'rgba(255,255,255,0.8)', strokeWidth: 2 }} animationDuration={800} />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        )
    }

    if (type === 'PIE') {
        const metricaPrincipal = barrasAtivas[0];

        return (
            <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                    <Pie
                        data={dadosLimpos}
                        cx="50%" cy="50%"
                        innerRadius={90}
                        outerRadius={140}
                        paddingAngle={4}
                        cornerRadius={8}
                        stroke="none"
                        dataKey={metricaPrincipal.key} 
                        nameKey={xKey === 'name' ? 'name' : xKey}
                        label={false} // Clean (sem texto na pizza)
                    >
                        {dadosLimpos.map((_entry, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS_PROJETOS[index % COLORS_PROJETOS.length]} />
                        ))}
                    </Pie>
                    <Tooltip {...chartTheme.tooltip} />
                    <Legend wrapperStyle={{ color: chartTheme.axis, fontSize: 12 }} /> 
                </PieChart>
            </ResponsiveContainer>
        )
    }

    return null
}

interface TypeSelectorProps {
  active: 'BAR' | 'LINE' | 'PIE'
  onChange: (t: 'BAR' | 'LINE' | 'PIE') => void
}

function TypeSelector({ active, onChange }: TypeSelectorProps) {
    return (
        <GlassTabs
            size="sm"
            value={active}
            onChange={onChange}
            items={[
                { value: 'BAR', label: <span className="sr-only">Barras</span>, icon: BarChart3, title: 'Gráfico de Barras' },
                { value: 'LINE', label: <span className="sr-only">Linhas</span>, icon: IconLine, title: 'Gráfico de Linhas' },
                { value: 'PIE', label: <span className="sr-only">Pizza</span>, icon: IconPie, title: 'Gráfico de Pizza' },
            ]}
        />
    )
}

function GraficoCarregando() {
    return (
        <div className="absolute inset-0 z-10 flex flex-col gap-4 rounded-2xl bg-[#14121b]/70 p-6 backdrop-blur-sm" aria-busy="true" aria-label="Carregando dados">
            <Skeleton className="h-5 w-48" />
            <div className="flex flex-1 items-end gap-3">
                {[55, 80, 40, 95, 65, 75, 50, 85].map((h, i) => (
                    <Skeleton key={i} className="flex-1" style={{ height: `${h}%` }} />
                ))}
            </div>
        </div>
    )
}

type CorKPI = Extract<Tom, 'violet' | 'indigo' | 'emerald' | 'red' | 'amber'>

interface CardKPIProps {
  titulo: string
  valor: number
  sub?: string
  icon: React.ComponentProps<typeof StatsCard>['icon']
  cor: CorKPI
  delay?: number
}

// KPI no padrão { title, value, icon, change } (StatsCard). "sub" é percentual do total,
// não tendência — por isso sem seta.
function CardKPI({ titulo, valor, sub, icon, cor, delay }: CardKPIProps) {
    return (
        <StatsCard title={titulo} value={valor} change={sub} icon={icon} tom={cor} delay={delay} lift={3} seta={false} />
    )
}
