'use client'

import { AlertTriangle, CalendarClock, CalendarCheck, FolderKanban } from 'lucide-react'
import { StatsCard } from './ui/glass'

interface Props {
  atrasadas: number
  proximas: number
  venceHoje: number
  projetosAtivos: number
  /** Limite usado nas consultas (acima disso mostramos "N+"). */
  limite: number
}

// Linha de KPIs da tela Início (dados reais das consultas da página).
// Componente cliente porque os ícones (funções) não podem ser passados de um componente de servidor.
export default function HomeResumo({ atrasadas, proximas, venceHoje, projetosAtivos, limite }: Props) {
  const fmt = (n: number) => (n >= limite ? `${limite}+` : n)
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      <StatsCard title="Atrasadas" value={fmt(atrasadas)} icon={AlertTriangle} tom="red" hint="Suas tarefas vencidas" lift={3} delay={0} />
      <StatsCard title="Próximas" value={fmt(proximas)} icon={CalendarClock} tom="violet" hint="A vencer a partir de hoje" lift={3} delay={0.05} />
      <StatsCard title="Vencem hoje" value={fmt(venceHoje)} icon={CalendarCheck} tom="amber" hint="Entre as próximas" lift={3} delay={0.1} />
      <StatsCard title="Projetos ativos" value={projetosAtivos} icon={FolderKanban} tom="emerald" hint="No seu workspace" lift={3} delay={0.15} />
    </div>
  )
}
