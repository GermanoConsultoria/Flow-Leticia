'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import type { ProjetoRecente } from '@/types'

// Marcadores coloridos (como a seção "Spaces" da referência). A cor é estável por projeto.
const CORES_MARCADOR = [
  'bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.7)]',
  'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.7)]',
  'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]',
  'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.7)]',
  'bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.7)]',
  'bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.7)]',
]

export function corDoProjeto(id: string) {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return CORES_MARCADOR[h % CORES_MARCADOR.length]
}

interface Props {
  inicialProjetos: ProjetoRecente[]
  equipeId: string
  /** Sidebar recolhida: mostra só os marcadores coloridos. */
  recolhida?: boolean
  /** Tooltip flutuante (apenas no modo recolhido). */
  onTooltip?: (el: HTMLElement | null, titulo?: string, sub?: string) => void
  /** Informa a quantidade carregada (para o badge da seção). */
  onTotal?: (n: number) => void
}

export default function SidebarRecentes({ inicialProjetos, equipeId, recolhida = false, onTooltip, onTotal }: Props) {
  const [projetos, setProjetos] = useState<ProjetoRecente[]>(inicialProjetos)
  const pathname = usePathname()
  const reduce = useReducedMotion()

  // A ordem dos recentes só muda quando um projeto é aberto (a página do projeto atualiza o
  // dt_acesso). Antes recarregava a cada navegação, disparando uma requisição extra (auth + banco)
  // em toda troca de página; agora recarrega ao trocar de equipe ou ao entrar em um projeto.
  const chaveRecarga = pathname?.includes('/projeto/') ? pathname : ''
  useEffect(() => {
    if (!equipeId) return
    fetch(`/api/equipe/${equipeId}/projetos-recentes`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setProjetos(data) })
      .catch(() => {/* mantém estado anterior */})
  }, [chaveRecarga, equipeId])

  useEffect(() => { onTotal?.(projetos.length) }, [projetos.length, onTotal])

  if (recolhida) {
    return (
      <div className="flex flex-col items-center gap-1.5 py-1">
        {projetos.slice(0, 5).map(proj => {
          const href = `/equipe/${equipeId}/projeto/${proj.id}`
          const ativo = pathname === href
          return (
            <Link
              key={proj.id}
              href={href}
              aria-label={proj.nome}
              onMouseEnter={e => onTooltip?.(e.currentTarget, proj.nome, 'Projeto recente')}
              onMouseLeave={() => onTooltip?.(null)}
              onFocus={e => onTooltip?.(e.currentTarget, proj.nome, 'Projeto recente')}
              onBlur={() => onTooltip?.(null)}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${ativo ? 'bg-white/10' : 'hover:bg-white/[0.07]'}`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${corDoProjeto(proj.id)}`} />
            </Link>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-0.5 px-3 pb-2">
      {projetos.length === 0 && (
        <p className="px-3 py-2 text-xs text-white/40">Nenhum projeto acessado.</p>
      )}
      {projetos.map((proj, i) => {
        const href = `/equipe/${equipeId}/projeto/${proj.id}` // <--- GARANTE A URL CERTA
        const ativo = pathname === href
        return (
          <motion.div
            key={proj.id}
            initial={reduce ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Math.min(i * 0.025, 0.2), duration: 0.25 }}
          >
            <Link
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${ativo ? 'bg-white/10 text-white font-medium' : 'text-white/60 hover:bg-white/[0.06] hover:text-white'}`}
            >
              <span className={`h-2 w-2 flex-shrink-0 rounded-full ${corDoProjeto(proj.id)}`} />
              <span className="truncate">{proj.nome}</span>
            </Link>
          </motion.div>
        )
      })}
    </div>
  )
}
