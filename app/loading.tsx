import Image from 'next/image'
import CarregandoPagina from '@/components/ui/CarregandoPagina'

// Fallback de nível raiz: aparece enquanto o layout autenticado (sidebar + painel) ainda está
// sendo montado no servidor (ex.: primeiro acesso ou volta do login). Reproduz o "esqueleto" do
// shell (sidebar recolhida + painel de vidro) para a transição não piscar a tela.
export default function Loading() {
  return (
    <div className="flow-shell relative flex h-screen gap-3 overflow-hidden p-2 md:p-3">
      <aside className="glass-strong glass-glow relative hidden w-[76px] shrink-0 rounded-[28px] md:block">
        <div className="flex flex-col items-center gap-3 pt-4">
          <div className="relative h-10 w-14">
            <Image src="/flow-sem-fundo.png" alt="Flow" fill sizes="56px" className="object-contain" priority />
          </div>
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="skeleton mt-1 h-9 w-9 rounded-2xl" />
          ))}
        </div>
      </aside>
      <div className="glass relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[28px] shadow-[var(--shadow-glass-lg)]">
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.07] px-4 lg:px-6">
          <div className="skeleton h-8 w-40" />
          <div className="ml-auto skeleton h-9 w-9 rounded-full" />
        </div>
        <main className="flex-1 overflow-hidden p-3 lg:p-6">
          <CarregandoPagina />
        </main>
      </div>
    </div>
  )
}
