'use client'

/**
 * Primitivas visuais "glassy" (vidro escuro translúcido + framer-motion).
 *
 * - GlassCard: card de vidro com elevação no hover (whileHover y: -5 / -3).
 * - StatsCard: card de KPI (title, value, icon, change) — padrão das referências.
 * - GlassTabs: abas em cápsula com "pílula" ativa deslizante (layoutId).
 * - FadeSwap: troca suave de conteúdo (abas/visualizações) com AnimatePresence.
 * - Skeleton: esqueleto de carregamento.
 *
 * Todas respeitam prefers-reduced-motion via useReducedMotion().
 */

import { forwardRef, useId } from 'react'
import { motion, AnimatePresence, useReducedMotion, type HTMLMotionProps } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react'

export const EASE_GLASS = [0.22, 1, 0.36, 1] as const

function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}

// -----------------------------------------------------------------------------
// GlassCard
// -----------------------------------------------------------------------------
type GlassCardProps = HTMLMotionProps<'div'> & {
  /** Elevação no hover em px (padrão 5; use 3 em cards compactos; 0 desliga). */
  lift?: number
  variant?: 'default' | 'strong' | 'ink'
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
  { lift = 5, variant = 'default', className, children, ...rest },
  ref
) {
  const reduce = useReducedMotion()
  const base = variant === 'strong' ? 'glass-strong' : variant === 'ink' ? 'glass-ink' : 'glass-card'
  return (
    <motion.div
      ref={ref}
      whileHover={reduce || !lift ? undefined : { y: -lift }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className={cx(base, 'rounded-2xl', className)}
      {...rest}
    >
      {children}
    </motion.div>
  )
})

// -----------------------------------------------------------------------------
// StatsCard
// -----------------------------------------------------------------------------
export type Tom = 'violet' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'red' | 'sky' | 'pink'

const TONS: Record<Tom, { chip: string; ring: string; glow: string; text: string }> = {
  violet:  { chip: 'bg-violet-500/15 text-violet-300 border-violet-400/20',   ring: 'ring-violet-400/60',  glow: 'from-violet-500/25',  text: 'text-violet-300' },
  indigo:  { chip: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/20',   ring: 'ring-indigo-400/60',  glow: 'from-indigo-500/25',  text: 'text-indigo-300' },
  emerald: { chip: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20', ring: 'ring-emerald-400/60', glow: 'from-emerald-500/25', text: 'text-emerald-400' },
  amber:   { chip: 'bg-amber-500/15 text-amber-300 border-amber-400/20',     ring: 'ring-amber-400/60',   glow: 'from-amber-500/25',   text: 'text-amber-300' },
  rose:    { chip: 'bg-rose-500/15 text-rose-300 border-rose-400/20',        ring: 'ring-rose-400/60',    glow: 'from-rose-500/25',    text: 'text-rose-300' },
  red:     { chip: 'bg-red-500/15 text-red-300 border-red-400/20',           ring: 'ring-red-400/60',     glow: 'from-red-500/25',     text: 'text-red-400' },
  sky:     { chip: 'bg-sky-500/15 text-sky-300 border-sky-400/20',           ring: 'ring-sky-400/60',     glow: 'from-sky-500/25',     text: 'text-sky-300' },
  pink:    { chip: 'bg-pink-500/15 text-pink-300 border-pink-400/20',        ring: 'ring-pink-400/60',    glow: 'from-pink-500/25',    text: 'text-pink-300' },
}

interface StatsCardProps {
  title: string
  value: React.ReactNode
  icon: LucideIcon
  /** Variação/subtítulo. String com "-" na frente vira seta para baixo. */
  change?: string
  hint?: string
  tom?: Tom
  active?: boolean
  onClick?: () => void
  /** Elevação no hover (padrão 5). */
  lift?: number
  className?: string
  /** Atraso de entrada (para "stagger" em grades). */
  delay?: number
  titleAttr?: string
  /** false = mostra "change" sem seta de tendência (ex.: percentual do total). */
  seta?: boolean
}

export function StatsCard({
  title, value, icon: Icon, change, hint, tom = 'violet', active, onClick, lift = 5, className, delay = 0, titleAttr, seta = true,
}: StatsCardProps) {
  const reduce = useReducedMotion()
  const t = TONS[tom]
  const negativo = typeof change === 'string' && change.trim().startsWith('-')
  const Seta = negativo ? ArrowDownRight : ArrowUpRight
  const clicavel = typeof onClick === 'function'

  const conteudo = (
    <>
      <span aria-hidden className={cx('pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-gradient-to-br to-transparent blur-2xl opacity-70', t.glow)} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-white/60 truncate">{title}</p>
          <h3 className="kpi-value mt-1 text-2xl font-bold text-white tabular-nums">{value}</h3>
        </div>
        <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border', t.chip)}>
          <Icon size={18} />
        </span>
      </div>
      {change && (
        <p className={cx('relative mt-2 flex items-center gap-1 text-sm tabular-nums', negativo ? 'text-rose-400' : t.text)}>
          {seta && <Seta size={16} />} {change}
        </p>
      )}
      {hint && <p className="relative mt-2 text-[11px] leading-tight text-white/45">{hint}</p>}
    </>
  )

  const classes = cx(
    'glass-card relative overflow-hidden rounded-2xl p-5 text-left w-full',
    clicavel && 'cursor-pointer',
    active && cx('ring-2', t.ring),
    className
  )

  const motionProps = {
    initial: reduce ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, delay, ease: EASE_GLASS },
    whileHover: reduce || !lift ? undefined : { y: -lift },
    whileTap: clicavel && !reduce ? { scale: 0.985 } : undefined,
  }

  if (clicavel) {
    return (
      <motion.button type="button" onClick={onClick} title={titleAttr} aria-pressed={!!active} className={classes} {...motionProps}>
        {conteudo}
      </motion.button>
    )
  }
  return (
    <motion.div title={titleAttr} className={classes} {...motionProps}>
      {conteudo}
    </motion.div>
  )
}

// -----------------------------------------------------------------------------
// GlassTabs — cápsula com pílula ativa deslizante
// -----------------------------------------------------------------------------
export interface GlassTabItem<T extends string> {
  value: T
  label: React.ReactNode
  icon?: LucideIcon
  badge?: React.ReactNode
  title?: string
}

interface GlassTabsProps<T extends string> {
  items: GlassTabItem<T>[]
  value: T
  onChange: (v: T) => void
  className?: string
  size?: 'sm' | 'md'
}

export function GlassTabs<T extends string>({ items, value, onChange, className, size = 'md' }: GlassTabsProps<T>) {
  const id = useId()
  const reduce = useReducedMotion()
  return (
    <div role="tablist" className={cx('glass-strong inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1', className)}>
      {items.map(item => {
        const ativo = item.value === value
        const Icon = item.icon
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={ativo}
            title={item.title}
            onClick={() => onChange(item.value)}
            className={cx(
              'relative flex shrink-0 items-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors',
              size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
              ativo ? 'text-white' : 'text-white/55 hover:text-white/90'
            )}
          >
            {ativo && (
              <motion.span
                layoutId={`glass-tab-${id}`}
                className="absolute inset-0 rounded-full bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            {Icon && <Icon size={size === 'sm' ? 14 : 16} className="relative" />}
            <span className="relative">{item.label}</span>
            {item.badge !== undefined && item.badge !== null && (
              <span className="relative rounded-full bg-violet-500/25 px-1.5 text-[10px] font-semibold text-violet-200 tabular-nums">{item.badge}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

// -----------------------------------------------------------------------------
// FadeSwap — troca suave entre abas/visualizações
// -----------------------------------------------------------------------------
export function FadeSwap({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={id}
        className={className}
        // Sem "filter" aqui: filter/transform residuais prenderiam modais (position: fixed) internos.
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
        transition={{ duration: reduce ? 0 : 0.22, ease: EASE_GLASS }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

// -----------------------------------------------------------------------------
// Skeleton
// -----------------------------------------------------------------------------
export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div aria-hidden className={cx('skeleton', className)} style={style} />
}

// -----------------------------------------------------------------------------
// Estilos padrão para gráficos recharts no tema glassy
// -----------------------------------------------------------------------------
export const chartTheme = {
  grid: 'rgba(255,255,255,0.06)',
  axis: 'rgba(255,255,255,0.45)',
  tooltip: {
    contentStyle: {
      background: 'rgba(14,13,19,0.92)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 12,
      boxShadow: '0 12px 30px -10px rgba(0,0,0,0.7)',
      color: '#f4f4f6',
      fontSize: 12,
    },
    labelStyle: { color: 'rgba(255,255,255,0.7)', fontWeight: 600 },
    itemStyle: { color: '#f4f4f6' },
  },
} as const
