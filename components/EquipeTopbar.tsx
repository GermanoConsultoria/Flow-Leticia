'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, Search, Globe, Check, Key, LogOut, Sun, Moon } from 'lucide-react'
import { signOut } from 'next-auth/react'
import type { EquipeBasica, Usuario, UsuarioBasico, ProjetoComColunas } from '@/types'
import ModalMinhaSenha from './ModalMinhaSenha'
import SinoNotificacoes from './SinoNotificacoes'
import { useTheme } from './ThemeProvider'

interface Props {
  equipeAtual: EquipeBasica | null
  minhasEquipes: EquipeBasica[]
  botaoMenu: React.ReactNode
  /** Chip de perfil à direita (opcional). */
  usuario?: Pick<Usuario, 'nome' | 'email' | 'imagem' | 'cargo'> | null
  usuarioLogadoId?: string
  usuariosDoWorkspace?: UsuarioBasico[]
  projetosParaSino?: ProjetoComColunas[]
}

export default function EquipeTopbar({ equipeAtual, minhasEquipes, botaoMenu, usuario, usuarioLogadoId, usuariosDoWorkspace = [], projetosParaSino = [] }: Props) {
  const [menuEquipeOpen, setMenuEquipeOpen] = useState(false)
  const [menuUsuarioOpen, setMenuUsuarioOpen] = useState(false)
  const [modalSenhaAberto, setModalSenhaAberto] = useState(false)
  const reduce = useReducedMotion()
  const menuRef = useRef<HTMLDivElement>(null)
  const menuUsuarioRef = useRef<HTMLDivElement>(null)
  const { theme, toggle } = useTheme()
  const router = useRouter()
  
  // Lemos a URL para saber onde o usuário está
  const pathname = usePathname()
  const isGlobalHome = pathname === '/' || pathname?.startsWith('/configuracoes') || pathname?.startsWith('/financeiro')

  // Fecha o menu ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuEquipeOpen(false)
      }
      if (menuUsuarioRef.current && !menuUsuarioRef.current.contains(event.target as Node)) {
        setMenuUsuarioOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const iniciais = (usuario?.nome || '?').split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()

  return (
    <>
    <header className="relative z-30 flex h-16 flex-shrink-0 items-center gap-2 border-b border-white/[0.06] px-3 lg:px-5 print:hidden">
      
      {/* 1. Área da Logo e Hambúrguer (a logo aparece só no mobile; no desktop ela fica na sidebar) */}
      <div className="flex items-center gap-2">
         {botaoMenu}
         <div className="relative h-10 w-24 md:hidden">
           <Image src="/flow-sem-fundo.png" alt="Flow" fill sizes="96px" className="object-contain object-left" priority />
         </div>
         {/* Marca do cliente (mantida do layout anterior) */}
         <div className="relative hidden h-9 w-20 sm:block">
           <Image src="/LOGO-LETICIA-FRAZON.png" alt="Leticia Frazon" fill sizes="80px" className="object-contain" style={theme === 'light' ? { filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.35))' } : undefined} priority />
         </div>
      </div>

      {/* 2. Área Contextual (Global vs Equipe) */}
      <div className="flex items-center gap-4">
        
        {isGlobalHome ? (
            // --- VISÃO GLOBAL (Sem Seletor) ---
            <div className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.04] py-1.5 pl-1.5 pr-4 cursor-default select-none">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-violet-400/25 bg-violet-500/15 text-violet-300">
                 <Globe size={16} />
              </div>
              <div className="text-left hidden md:block">
                 <p className="text-[9px] text-violet-300 font-bold uppercase tracking-wider leading-none mb-0.5">Workspace</p>
                 <p className="text-sm font-bold text-foreground leading-none">Visão Global</p>
              </div>
            </div>
        ) : (
            // --- SELETOR DE EQUIPE (Aparece apenas dentro dos módulos) ---
            <div className="relative" ref={menuRef}>
               <button onClick={() => setMenuEquipeOpen(!menuEquipeOpen)} aria-expanded={menuEquipeOpen} className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.04] py-1.5 pl-1.5 pr-3 transition-colors hover:bg-white/[0.08]">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-violet-700 text-xs font-bold text-white shadow-[0_4px_14px_-4px_rgba(139,92,246,0.8)]">
                     {equipeAtual?.nome?.substring(0, 2).toUpperCase() || '?'}
                  </div>
                  <div className="text-left hidden md:block">
                     <p className="text-[9px] text-text-muted font-bold uppercase leading-none mb-0.5">Equipe Atual</p>
                     <p className="text-sm font-bold text-foreground leading-none">{equipeAtual?.nome || 'Carregando...'}</p>
                  </div>
                  <ChevronDown size={14} className={`ml-1 text-white/50 transition-transform duration-200 ${menuEquipeOpen ? 'rotate-180' : ''}`} />
               </button>

               <AnimatePresence>
               {menuEquipeOpen && (
                  <motion.div
                     initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                     animate={{ opacity: 1, y: 0, scale: 1 }}
                     exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                     transition={{ duration: 0.16 }}
                     className="glass-strong absolute top-full left-0 z-50 mt-2 w-64 origin-top-left overflow-hidden rounded-2xl"
                  >
                     <p className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">Trocar de equipe</p>
                     <div className="p-2 space-y-1">
                        {minhasEquipes.map(eq => (
                           <button
                              key={eq.id}
                              onClick={() => {
                                 setMenuEquipeOpen(false)
                                 // Navega mantendo a tela atual, mas trocando a equipe (ex: de tarefas para tarefas)
                                 const currentContext = pathname.split('/').slice(3).join('/') || 'projetos'
                                 router.push(`/equipe/${eq.id}/${currentContext}`)
                              }}
                              className={`w-full flex items-center gap-3 rounded-xl p-2 text-left transition-colors ${eq.id === equipeAtual?.id ? 'border border-violet-400/25 bg-violet-500/15' : 'border border-transparent hover:bg-white/[0.06]'}`}
                           >
                              <div className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${eq.id === equipeAtual?.id ? 'bg-violet-500 text-white' : 'border border-white/10 bg-white/[0.06] text-white/60'}`}>
                                 {eq.nome.substring(0, 2).toUpperCase()}
                              </div>
                              <span className={`flex-1 truncate text-sm ${eq.id === equipeAtual?.id ? 'font-semibold text-violet-200' : 'font-medium text-foreground'}`}>{eq.nome}</span>
                              {eq.id === equipeAtual?.id && <Check size={14} className="text-violet-300" />}
                           </button>
                        ))}
                     </div>
                  </motion.div>
               )}
               </AnimatePresence>
            </div>
        )}
      </div>

      {/* 3. Busca */}
      <div className="ml-4 hidden max-w-md flex-1 lg:block">
         <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input type="text" placeholder="Buscar tarefas ou projetos..." className="w-full rounded-full border border-border py-2 pl-10 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-gray-500 focus:ring-2 focus:ring-violet-500/60" />
         </div>
      </div>

      {/* 4. Tema, perfil (chip com o menu do usuário) e notificações */}
      <div className="relative ml-auto flex items-center gap-1.5" ref={menuUsuarioRef}>
         <button
            onClick={toggle}
            title={theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
            aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-white/[0.08] hover:text-foreground"
         >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
         </button>

         <button
            onClick={() => setMenuUsuarioOpen(v => !v)}
            aria-expanded={menuUsuarioOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.04] py-1 pl-1 pr-2 transition-colors hover:bg-white/[0.08] sm:py-1.5 sm:pl-1.5 sm:pr-3"
         >
            {usuario?.imagem ? (
               // eslint-disable-next-line @next/next/no-img-element -- avatar externo (uploadthing) sem domínio configurado no next/image
               <img src={usuario.imagem} alt={usuario.nome} className="h-8 w-8 rounded-full object-cover" />
            ) : (
               <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-[11px] font-bold text-white">
                  {iniciais}
               </div>
            )}
            {usuario && (
               <div className="hidden text-left md:block">
                  <p className="max-w-[160px] truncate text-sm font-semibold leading-tight text-foreground">{usuario.nome}</p>
                  <p className="max-w-[160px] truncate text-[11px] leading-tight text-white/45">{usuario.cargo || usuario.email}</p>
               </div>
            )}
            <ChevronDown size={14} className={`text-white/50 transition-transform duration-200 ${menuUsuarioOpen ? 'rotate-180' : ''}`} />
         </button>

         {usuarioLogadoId && (
            <SinoNotificacoes
               usuarioId={usuarioLogadoId}
               usuarios={usuariosDoWorkspace}
               projetos={projetosParaSino}
            />
         )}

         <AnimatePresence>
         {menuUsuarioOpen && (
            <motion.div
               role="menu"
               initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
               animate={{ opacity: 1, y: 0, scale: 1 }}
               exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
               transition={{ duration: 0.16 }}
               className="glass-strong absolute top-full right-0 z-50 mt-2 w-56 origin-top-right overflow-hidden rounded-2xl"
            >
               <div className="border-b border-white/[0.07] px-4 py-3">
                  <p className="truncate text-sm font-bold text-foreground">{usuario?.nome}</p>
                  {usuario?.email && <p className="truncate text-[11px] text-white/45">{usuario.email}</p>}
               </div>
               <div className="space-y-1 p-2">
                  <button
                     role="menuitem"
                     onClick={() => { setMenuUsuarioOpen(false); setModalSenhaAberto(true) }}
                     className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-white/[0.06]"
                  >
                     <Key size={15} className="text-amber-400" />
                     Alterar minha senha
                  </button>
                  <button
                     role="menuitem"
                     onClick={() => signOut({ callbackUrl: '/login' })}
                     className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-red-400 transition-colors hover:bg-red-500/10"
                  >
                     <LogOut size={15} />
                     Sair
                  </button>
               </div>
            </motion.div>
         )}
         </AnimatePresence>
      </div>
    </header>

    <ModalMinhaSenha isOpen={modalSenhaAberto} onClose={() => setModalSenhaAberto(false)} />
    </>
  )
}