'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Menu, ChevronDown, ChevronLeft, ChevronRight, Home, Wallet, FolderKanban, ListChecks, Rocket,
  BarChart3, Target, Link2, FileText, Settings, LogOut, Plus, X, Users, Receipt, Lock, type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import SidebarRecentes from '@/components/SidebarRecentes'
import ModalCriarProjeto from '@/components/ModalCriarProjeto'
import EquipeTopbar from '@/components/EquipeTopbar'
import { EASE_GLASS } from '@/components/ui/glass'
import type { Usuario, EquipeBasica, ProjetoRecente, UsuarioBasico, ProjetoComColunas } from '@/types'

const FINANCEIRO_SUBITENS = [
  { slug: 'balancete', label: 'Balancete' },
  { slug: 'contas-a-pagar', label: 'Contas a Pagar' },
  { slug: 'contas-a-receber', label: 'Contas a Receber' },
  { slug: 'plano-contas', label: 'Plano de Contas' },
]

const LARGURA_RECOLHIDA = 76
const LARGURA_EXPANDIDA = 272
const CHAVE_STORAGE = 'flow:sidebar-expandida'

interface AuthenticatedLayoutProps {
  children: React.ReactNode
  usuario: Usuario
  equipeAtual: EquipeBasica | null
  minhasEquipes: EquipeBasica[]
  projetosIniciais: ProjetoRecente[]
  usuarioLogadoId?: string
  usuariosDoWorkspace?: UsuarioBasico[]
  projetosParaSino?: ProjetoComColunas[]
}

// --- Estado persistido da sidebar (store externo simples sobre o localStorage) ---
const EVENTO_SIDEBAR = 'flow:sidebar'
let sidebarEmMemoria = false
function lerSidebar() {
  try { return localStorage.getItem(CHAVE_STORAGE) === '1' } catch { return sidebarEmMemoria }
}
function gravarSidebar(v: boolean) {
  sidebarEmMemoria = v
  try { localStorage.setItem(CHAVE_STORAGE, v ? '1' : '0') } catch { /* storage indisponível */ }
  window.dispatchEvent(new Event(EVENTO_SIDEBAR))
}
function assinarSidebar(cb: () => void) {
  window.addEventListener(EVENTO_SIDEBAR, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVENTO_SIDEBAR, cb)
    window.removeEventListener('storage', cb)
  }
}

interface Dica { titulo: string; sub?: string; top: number; left: number }

export default function AuthenticatedLayout({ children, usuario, equipeAtual: equipeAtualProp, minhasEquipes, projetosIniciais, usuarioLogadoId, usuariosDoWorkspace, projetosParaSino }: AuthenticatedLayoutProps) {
  const pathname = usePathname()
  const reduce = useReducedMotion()

  // Equipe atual vem da URL (/equipe/{id}/...) quando possível — mesma regra de antes.
  const equipeIdFromPath = pathname?.match(/\/equipe\/([^/]+)/)?.[1]
  const equipeAtual = equipeIdFromPath
    ? (minhasEquipes.find(e => e.id === equipeIdFromPath) ?? equipeAtualProp)
    : equipeAtualProp
  // Preferência de sidebar expandida/recolhida (por navegador, via localStorage).
  const isSidebarOpen = useSyncExternalStore(assinarSidebar, lerSidebar, () => false)
  const [mobileAberto, setMobileAberto] = useState(false)
  const [showModalProjeto, setShowModalProjeto] = useState(false)
  const [financeiroAberto, setFinanceiroAberto] = useState(pathname?.startsWith('/financeiro') ?? false)
  const [dica, setDica] = useState<Dica | null>(null)
  const [totalRecentes, setTotalRecentes] = useState(projetosIniciais?.length ?? 0)
  const asideRef = useRef<HTMLElement>(null)

  const abrirModalProjeto = () => {
    if (!equipeAtual?.id) {
      toast.error('Selecione uma equipe antes de criar um projeto.')
      return
    }
    setShowModalProjeto(true)
  }

  const alternarSidebar = useCallback(() => {
    setDica(null)
    gravarSidebar(!lerSidebar())
  }, [])

  // Atalho Ctrl/⌘ + B (ignorado enquanto digita em campos).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'b') return
      const alvo = e.target as HTMLElement | null
      if (alvo && (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName))) return
      e.preventDefault()
      alternarSidebar()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [alternarSidebar])

  // Fecha o drawer mobile e a dica ao navegar.
  const [rotaAnterior, setRotaAnterior] = useState(pathname)
  if (rotaAnterior !== pathname) {
    setRotaAnterior(pathname)
    setMobileAberto(false)
    setDica(null)
  }

  const mostrarDica = useCallback((el: HTMLElement | null, titulo?: string, sub?: string) => {
    if (!el || !titulo) { setDica(null); return }
    const r = el.getBoundingClientRect()
    const asideR = asideRef.current?.getBoundingClientRect()
    setDica({ titulo, sub, top: r.top + r.height / 2, left: (asideR?.right ?? r.right) + 12 })
  }, [])

  // Ignora o layout se for a tela de login
  if (pathname?.startsWith('/login')) {
      return <main className="min-h-screen flex flex-col justify-center">{children}</main>
  }

  const isOwner = usuario?.role === 'OWNER'
  const estaEmContextoDeEquipe = pathname.startsWith('/equipe/')
  const isFinanceiroAtivo = pathname?.startsWith('/financeiro') ?? false

  // Mesmas regras de visibilidade de antes: Financeiro e Configurações só para OWNER;
  // itens de equipe só quando há uma equipe selecionada.
  const itensEquipe: ItemNav[] = equipeAtual?.id ? [
    { href: `/equipe/${equipeAtual.id}/projetos`, icon: FolderKanban, label: 'Projetos', sub: 'Projetos da equipe', active: pathname.includes('/projetos') },
    { href: `/equipe/${equipeAtual.id}/minhas-tarefas`, icon: ListChecks, label: 'Tarefas', sub: 'Minhas tarefas', active: pathname.includes('/minhas-tarefas') },
    { href: `/equipe/${equipeAtual.id}/sprint`, icon: Rocket, label: 'Sprint', sub: 'Planejamento', active: pathname.includes('/sprint') },
    { href: `/equipe/${equipeAtual.id}/dashboards`, icon: BarChart3, label: 'Dashboards', sub: 'Indicadores', active: pathname.includes('/dashboards') },
    { href: `/equipe/${equipeAtual.id}/portfolio`, icon: Target, label: 'Portfólio', sub: 'Fases e prioridades', active: pathname.includes('/portfolio') },
    { href: `/equipe/${equipeAtual.id}/recursos`, icon: Link2, label: 'Recursos', sub: 'Links da equipe', active: pathname.includes('/recursos') },
    { href: `/equipe/${equipeAtual.id}/relatorio`, icon: FileText, label: 'Relatório', sub: 'Status dos projetos', active: pathname.includes('/relatorio') },
  ] : []

  const iniciais = (usuario?.nome || '?').split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()

  // Conteúdo da sidebar (usado no desktop e no drawer mobile).
  const renderSidebar = (expandida: boolean, noDrawer = false) => {
    const tip = expandida ? undefined : mostrarDica
    return (
      <div className="flex h-full flex-col">
        {/* CABEÇALHO DO WORKSPACE */}
        <div className={`flex items-center gap-3 pt-4 pb-3 ${expandida ? 'px-4' : 'justify-center px-0'}`}>
          {!expandida && (
            <div className="relative h-10 w-14">
              <Image src="/flow-sem-fundo.png" alt="Flow" fill sizes="56px" className="object-contain" />
            </div>
          )}
          {expandida && (
            <motion.div initial={reduce ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 }} className="min-w-0 flex-1">
              <div className="relative h-9 w-28">
                <Image src="/flow-sem-fundo.png" alt="Flow" fill sizes="112px" className="object-contain object-left" />
              </div>
              <p className="truncate text-[11px] text-white/45">
                {estaEmContextoDeEquipe && equipeAtual ? `Equipe · ${equipeAtual.nome}` : `Workspace · ${minhasEquipes.length} ${minhasEquipes.length === 1 ? 'equipe' : 'equipes'}`}
              </p>
            </motion.div>
          )}
          {noDrawer && (
            <button onClick={() => setMobileAberto(false)} className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Fechar menu">
              <X size={18} />
            </button>
          )}
        </div>

        <div className="custom-scrollbar-dark flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
          {/* NAVEGAÇÃO PRINCIPAL */}
          <nav className={`space-y-1 ${expandida ? 'px-3' : 'px-2.5'}`}>
            <NavLink href="/" icon={Home} label="Início" sub="Resumo do dia" expandida={expandida} active={pathname === '/'} onTip={tip} grupo={noDrawer ? 'm' : 'd'} />
            <NavLink href="/clientes" icon={Users} label="Clientes" sub="Carteira de clientes" expandida={expandida} active={pathname?.startsWith('/clientes') ?? false} onTip={tip} grupo={noDrawer ? 'm' : 'd'} />

            {/* FINANCEIRO — expansível (apenas OWNER) */}
            {isOwner && <div>
              <button
                onClick={() => {
                  if (expandida) { setFinanceiroAberto(v => !v); return }
                  // Recolhida: expande a sidebar já com o grupo aberto.
                  setFinanceiroAberto(true)
                  alternarSidebar()
                }}
                onMouseEnter={e => tip?.(e.currentTarget, 'Financeiro', 'Balancete, contas e plano')}
                onMouseLeave={() => tip?.(null)}
                onFocus={e => tip?.(e.currentTarget, 'Financeiro', 'Balancete, contas e plano')}
                onBlur={() => tip?.(null)}
                aria-expanded={expandida ? financeiroAberto : undefined}
                aria-label="Financeiro"
                className={`relative flex w-full items-center rounded-2xl text-sm font-medium transition-colors ${expandida ? 'gap-3 px-3 py-2.5' : 'h-11 justify-center'} ${isFinanceiroAtivo ? 'text-white' : 'text-white/60 hover:bg-white/[0.06] hover:text-white'}`}
              >
                {isFinanceiroAtivo && <AtivoPill grupo={noDrawer ? 'm' : 'd'} />}
                <Wallet size={19} className="relative shrink-0" />
                {expandida && (
                  <>
                    <span className="relative flex-1 text-left">Financeiro</span>
                    <ChevronDown size={14} className={`relative transition-transform duration-200 ${financeiroAberto ? 'rotate-180' : ''}`} />
                  </>
                )}
              </button>

              <AnimatePresence initial={false}>
                {expandida && financeiroAberto && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.22, ease: EASE_GLASS }}
                    className="overflow-hidden"
                  >
                    <div className="ml-6 mt-1 space-y-0.5 border-l border-white/10 pl-3">
                      {FINANCEIRO_SUBITENS.map(item => {
                        const href = `/financeiro/${item.slug}`
                        return <SubLink key={item.slug} href={href} label={item.label} active={pathname?.startsWith(href) ?? false} />
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>}

            {itensEquipe.map(item => (
              <NavLink key={item.href} {...item} expandida={expandida} onTip={tip} grupo={noDrawer ? 'm' : 'd'} />
            ))}
          </nav>

          {/* SEÇÃO: PROJETOS RECENTES */}
          <div className={`mt-4 ${expandida ? 'px-4' : 'px-2.5'}`}>
            {expandida ? (
              <div className="flex items-center gap-2 px-2 pb-2">
                <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">Projetos recentes</span>
                {totalRecentes > 0 && <span className="rounded-full bg-white/10 px-1.5 text-[10px] text-white/60 tabular-nums">{totalRecentes}</span>}
                <span className="h-px flex-1 bg-white/10" />
                <button
                  onClick={abrirModalProjeto}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                  title="Novo projeto"
                  aria-label="Novo projeto"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <span className="h-px w-8 bg-white/10" />
                <button
                  onClick={abrirModalProjeto}
                  onMouseEnter={e => tip?.(e.currentTarget, 'Novo projeto', 'Criar projeto')}
                  onMouseLeave={() => tip?.(null)}
                  aria-label="Novo projeto"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-500/80 text-white shadow-[0_6px_18px_-6px_rgba(236,72,153,0.9)] transition-colors hover:bg-pink-500"
                >
                  <Plus size={16} />
                </button>
              </div>
            )}
          </div>
          <div className={expandida ? '' : 'px-2.5'}>
            <SidebarRecentes
              inicialProjetos={projetosIniciais || []}
              equipeId={equipeAtual?.id ?? ''}
              recolhida={!expandida}
              onTooltip={tip}
              onTotal={setTotalRecentes}
            />
          </div>
        </div>

        {/* RODAPÉ: CONFIGURAÇÕES + PERFIL */}
        <div className={`mt-auto space-y-1 border-t border-white/[0.07] pt-2 pb-3 ${expandida ? 'px-3' : 'px-2.5'}`}>
          {isOwner && (
            <NavLink href="/configuracoes" icon={Settings} label="Configurações" sub="Usuários e equipes" expandida={expandida} active={!!pathname?.includes('/configuracoes')} onTip={tip} grupo={noDrawer ? 'm' : 'd'} />
          )}

          {/* Boleto — funcionalidade ainda bloqueada (mesmo comportamento de antes) */}
          <button
            onClick={() => toast.info('Funcionalidade em breve.')}
            onMouseEnter={e => tip?.(e.currentTarget, 'Boleto', 'Em breve')}
            onMouseLeave={() => tip?.(null)}
            onFocus={e => tip?.(e.currentTarget, 'Boleto', 'Em breve')}
            onBlur={() => tip?.(null)}
            aria-label="Boleto (em breve)"
            className={`relative flex w-full cursor-not-allowed items-center rounded-2xl text-sm font-medium text-white/35 opacity-80 ${expandida ? 'gap-3 px-3 py-2.5' : 'h-11 justify-center'}`}
          >
            <Receipt size={19} className="shrink-0" />
            {expandida && (
              <>
                <span className="flex-1 text-left">Boleto</span>
                <Lock size={12} />
              </>
            )}
          </button>

          <div className={`flex items-center rounded-2xl ${expandida ? 'gap-3 bg-white/[0.04] px-2.5 py-2' : 'flex-col gap-1.5 pt-1'}`}>
            <div
              className="relative shrink-0"
              onMouseEnter={e => tip?.(e.currentTarget, usuario?.nome ?? 'Usuário', usuario?.email)}
              onMouseLeave={() => tip?.(null)}
            >
              {usuario?.imagem ? (
                // eslint-disable-next-line @next/next/no-img-element -- avatar externo (uploadthing) sem domínio configurado no next/image
                <img src={usuario.imagem} alt={usuario.nome} className="h-9 w-9 rounded-full object-cover ring-2 ring-pink-400/40" />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-400 to-fuchsia-600 text-xs font-bold text-white ring-2 ring-pink-400/30">
                  {iniciais}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#1b1922] bg-emerald-400" />
            </div>
            {expandida && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{usuario?.nome}</p>
                <p className="truncate text-[11px] text-white/45">{usuario?.email}</p>
              </div>
            )}
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              onMouseEnter={e => tip?.(e.currentTarget, 'Sair', 'Encerrar sessão')}
              onMouseLeave={() => tip?.(null)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-red-500/15 hover:text-red-400"
              title={expandida ? 'Sair' : undefined}
              aria-label="Sair"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flow-shell relative flex h-screen gap-3 overflow-hidden p-2 md:p-3">
      <ModalCriarProjeto isOpen={showModalProjeto} onClose={() => setShowModalProjeto(false)} equipeId={equipeAtual?.id ?? ''}/>

      {/* SIDEBAR DESKTOP — pílula flutuante que expande na horizontal */}
      <motion.aside
        ref={asideRef}
        initial={false}
        animate={{ width: isSidebarOpen ? LARGURA_EXPANDIDA : LARGURA_RECOLHIDA }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 34 }}
        className="glass-strong glass-glow relative z-20 hidden shrink-0 rounded-[28px] md:block"
      >
        <div className="h-full overflow-hidden rounded-[28px]">
          {renderSidebar(isSidebarOpen)}
        </div>

        {/* Botão de expandir/recolher na borda */}
        <button
          onClick={alternarSidebar}
          onMouseEnter={e => !isSidebarOpen && mostrarDica(e.currentTarget, 'Expandir', 'Clique ou Ctrl/⌘ + B')}
          onMouseLeave={() => setDica(null)}
          aria-label={isSidebarOpen ? 'Recolher menu' : 'Expandir menu'}
          title={isSidebarOpen ? 'Recolher (Ctrl/⌘ + B)' : undefined}
          className="absolute top-1/2 -right-3.5 z-30 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-pink-500/90 text-white shadow-[0_6px_18px_-4px_rgba(236,72,153,0.9)] transition-transform hover:scale-110"
        >
          {isSidebarOpen ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
        </button>
      </motion.aside>

      {/* SIDEBAR MOBILE — drawer */}
      <AnimatePresence>
        {mobileAberto && (
          <>
            <motion.div
              key="overlay"
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileAberto(false)}
            />
            <motion.aside
              key="drawer"
              className="glass-strong glass-glow fixed top-2 bottom-2 left-2 z-50 w-[272px] overflow-hidden rounded-[28px] md:hidden"
              initial={reduce ? { opacity: 0 } : { x: -300, opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { x: -300, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 340, damping: 36 }}
            >
              {renderSidebar(true, true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* PAINEL PRINCIPAL DE VIDRO */}
      <div className="glass relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[28px] shadow-[var(--shadow-glass-lg)]">
        <EquipeTopbar
          equipeAtual={equipeAtual}
          minhasEquipes={minhasEquipes || []}
          usuario={usuario}
          usuarioLogadoId={usuarioLogadoId}
          usuariosDoWorkspace={usuariosDoWorkspace || []}
          projetosParaSino={projetosParaSino || []}
          botaoMenu={
            <button onClick={() => setMobileAberto(true)} className="rounded-full p-2 text-white/60 transition-all hover:bg-white/10 hover:text-white md:hidden" aria-label="Abrir menu">
              <Menu size={20} />
            </button>
          }
        />

        {/* Marca d'água (mantida do layout anterior, quase invisível) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <div className="relative h-[1400px] w-[2800px] opacity-[0.01]">
            <Image src="/LOGO-LETICIA-FRAZON.png" alt="" fill sizes="2800px" className="object-contain" />
          </div>
        </div>

        <main className="relative flex-1 overflow-y-auto overflow-x-hidden h-full p-3 lg:p-6">
          <motion.div
            key={pathname}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: EASE_GLASS }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* TOOLTIP FLUTUANTE (sidebar recolhida) */}
      <AnimatePresence>
        {dica && !isSidebarOpen && (
          <motion.div
            key={dica.titulo}
            role="tooltip"
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: -6, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            style={{ top: dica.top, left: dica.left }}
            className="glass-tooltip pointer-events-none fixed z-[200] -translate-y-1/2 rounded-xl px-3 py-2"
          >
            <p className="text-xs font-semibold text-white">{dica.titulo}</p>
            {dica.sub && <p className="mt-0.5 text-[11px] text-white/50">{dica.sub}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface ItemNav {
  href: string
  icon: LucideIcon
  label: string
  sub?: string
  active: boolean
}

function AtivoPill({ grupo }: { grupo: string }) {
  return (
    <motion.span
      layoutId={`sidebar-ativo-${grupo}`}
      className="absolute inset-0 rounded-2xl border border-white/10 bg-gradient-to-r from-pink-500/30 via-fuchsia-500/10 to-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_24px_-12px_rgba(236,72,153,0.8)]"
      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
    />
  )
}

function NavLink({ href, icon: Icon, label, sub, expandida, active, onTip, grupo }: ItemNav & {
  expandida: boolean
  onTip?: (el: HTMLElement | null, titulo?: string, sub?: string) => void
  grupo: string
}) {
    return (
        <Link
          href={href}
          aria-label={expandida ? undefined : label}
          aria-current={active ? 'page' : undefined}
          onMouseEnter={e => onTip?.(e.currentTarget, label, sub)}
          onMouseLeave={() => onTip?.(null)}
          onFocus={e => onTip?.(e.currentTarget, label, sub)}
          onBlur={() => onTip?.(null)}
          className={`relative flex items-center rounded-2xl text-sm font-medium whitespace-nowrap transition-colors ${expandida ? 'gap-3 px-3 py-2.5' : 'h-11 justify-center'} ${active ? 'text-white' : 'text-white/60 hover:bg-white/[0.06] hover:text-white'}`}
        >
            {active && <AtivoPill grupo={grupo} />}
            <Icon size={19} className="relative shrink-0" />
            {expandida && <span className="relative truncate">{label}</span>}
        </Link>
    )
}

function SubLink({ href, label, active }: { href: string; label: string; active: boolean }) {
    return (
        <Link href={href} className={`block rounded-xl px-3 py-1.5 text-sm whitespace-nowrap transition-colors ${active ? 'bg-white/[0.08] font-medium text-pink-200' : 'text-white/55 hover:bg-white/[0.05] hover:text-white'}`}>
            {label}
        </Link>
    )
}
