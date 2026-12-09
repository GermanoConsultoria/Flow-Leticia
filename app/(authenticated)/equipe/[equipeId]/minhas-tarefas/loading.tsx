export default function Loading() {
  return (
    <div aria-busy="true" className="space-y-4 p-4 sm:p-6">
      <div className="h-8 w-44 skeleton" />
      <div className="h-12 skeleton rounded-2xl" />
      {[...Array(8)].map((_, i) => (
        <div key={i} className="h-14 skeleton rounded-2xl" />
      ))}
    </div>
  )
}
