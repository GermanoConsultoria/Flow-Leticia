// Esqueleto exibido instantaneamente (via loading.tsx) enquanto o servidor busca os dados
// da próxima página. Sem ele, o clique num link não dava nenhum retorno visual até a
// página inteira ficar pronta — a sensação de "sistema travado".
export default function CarregandoPagina() {
  return (
    <div className="mx-auto w-full max-w-7xl p-1 lg:p-2" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando…</span>

      <div className="mb-6 space-y-2">
        <div className="skeleton h-8 w-56 lg:h-9 lg:w-72" />
        <div className="skeleton h-4 w-80 max-w-full" />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card space-y-3 rounded-3xl p-4">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-7 w-14" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="glass-card space-y-3 rounded-3xl p-5">
            <div className="flex items-center gap-3">
              <div className="skeleton h-10 w-10 rounded-full" />
              <div className="skeleton h-4 flex-1" />
            </div>
            <div className="skeleton h-3 w-3/4" />
            <div className="skeleton h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  )
}
