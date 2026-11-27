'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { authenticate } from '@/app/actions'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { Mail, Lock, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const [errorMessage, dispatch, isPending] = useActionState(authenticate, undefined)
  const reduce = useReducedMotion()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden">
      {/* Manchas atmosféricas atrás do card de vidro */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-32 -left-24 h-[28rem] w-[28rem] rounded-full bg-violet-600/30 blur-[110px]"
          animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-fuchsia-600/20 blur-[120px]"
          animate={reduce ? undefined : { x: [0, -30, 0], y: [0, -40, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute top-1/3 right-1/4 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]" />
      </div>
      
      {/* CARD CENTRALIZADO */}
      {/* max-h-full garante que o card nunca seja maior que a tela */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="no-pop glass-strong glass-glow relative w-full max-w-sm rounded-[28px] overflow-hidden flex flex-col max-h-full"
      >
        
        {/* --- LOGO SUPERIOR (GERTECH) --- */}
        <div
          className="m-2 mb-0 h-36 flex justify-center items-center shrink-0 relative overflow-hidden rounded-[22px] border border-white/[0.06]"
          style={{ background: 'radial-gradient(ellipse at center, #1a4a7a 0%, #0d2d4e 50%, #081c32 100%)' }}
        >
          <svg className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <filter id="noise">
              <feTurbulence type="fractalNoise" baseFrequency="0.42" numOctaves="4" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noise)" style={{ mixBlendMode: 'soft-light' }} />
          </svg>
          <div className="relative w-48 h-28 z-10">
            <Image src="/logo-gtech-sem-fundo.png" alt="Gertech" fill className="object-contain" priority />
          </div>
        </div>

        {/* FORMULÁRIO (COM SCROLL INTERNO SE NECESSÁRIO) */}
        {/* Se a tela for minúscula (celular deitado), o scroll aparece SÓ AQUI dentro */}
        <form action={dispatch} className="px-8 py-6 space-y-5 flex-1 overflow-y-auto custom-scrollbar-thin">
          
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2" htmlFor="email">
              E-mail
            </label>
            <div className="relative">
            <Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
            <input
              className="w-full border border-border rounded-2xl pl-11 pr-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-violet-500/60 transition-all placeholder:text-gray-500"
              id="email"
              type="email"
              name="email"
              required
              autoFocus
              placeholder="exemplo@gertech.com.br"
            />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2" htmlFor="password">
              Senha
            </label>
            <div className="relative">
            <Lock size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
            <input
              className="w-full border border-border rounded-2xl pl-11 pr-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-violet-500/60 transition-all placeholder:text-gray-500"
              id="password"
              type="password"
              name="password"
              required
              placeholder="••••••••"
            />
            </div>
          </div>

          {errorMessage && (
            <motion.div
              role="alert"
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 text-red-300 text-xs p-3 rounded-2xl flex items-center gap-2 border border-red-400/20 shrink-0"
            >
              ⚠️ {errorMessage}
            </motion.div>
          )}

          <div className="pt-2">
            <LoginButton />
          </div>
        </form>

        {/* --- LOGO INFERIOR (FLOW + LETICIA FRAZON) --- */}
        <div className="pb-6 pt-2 flex justify-center items-center shrink-0">
            <div className="relative w-24 h-10 opacity-90">
                <Image src="/flow-sem-fundo.png" alt="Flow" fill className="object-contain" />
            </div>
            <div className="w-px h-8 bg-white/20 mx-3" />
            <div className="relative w-24 h-10 opacity-90">
                <Image src="/LOGO-LETICIA-FRAZON.png" alt="Leticia Frazon" fill className="object-contain" />
            </div>
        </div>

      </motion.div>
    </div>
  )
}

function LoginButton() {
  const { pending } = useFormStatus()

  return (
    <button
      className="group w-full bg-gradient-to-b from-violet-500 to-violet-600 hover:from-violet-400 hover:to-violet-600 text-white font-semibold py-3.5 rounded-2xl transition-all shadow-[0_12px_30px_-10px_rgba(139,92,246,0.9),inset_0_1px_0_rgba(255,255,255,0.25)] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
      aria-disabled={pending}
      disabled={pending}
    >
      {pending ? 'Entrando...' : (<>Entrar <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" /></>)}
    </button>
  )
}