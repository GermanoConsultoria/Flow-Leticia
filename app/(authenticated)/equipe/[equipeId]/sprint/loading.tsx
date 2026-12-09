export default function Loading() {
  return (
    <div aria-busy="true" className="space-y-4 p-4 sm:p-6">
      <div className="h-8 w-40 skeleton" />
      <div className="h-12 skeleton rounded-2xl" />
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-16 skeleton rounded-2xl" />
      ))}
    </div>
  )
}
