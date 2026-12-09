export default function Loading() {
  return (
    <div aria-busy="true" className="space-y-4 p-4">
      <div className="h-10 w-64 skeleton" />
      <div className="flex gap-3 overflow-x-auto pb-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="min-w-[280px] h-[500px] skeleton rounded-2xl shrink-0" />
        ))}
      </div>
    </div>
  )
}
