export default function Loading() {
  return (
    <div aria-busy="true" className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="h-8 w-56 skeleton" />
      {/* Filtros */}
      <div className="h-16 skeleton rounded-2xl" />
      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-24 skeleton rounded-2xl" />
        ))}
      </div>
      {/* Resumo usuários */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 skeleton rounded-2xl" />
        ))}
      </div>
      {/* Gráfico */}
      <div className="h-96 skeleton rounded-2xl" />
    </div>
  )
}
