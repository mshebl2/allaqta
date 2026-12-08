export default function Loading() {
  return (
    <div className="min-h-[60vh] bg-surface flex flex-col">
      {/* Top animated progress bar */}
      <div className="fixed top-0 inset-x-0 z-[70] h-1 bg-border overflow-hidden">
        <div className="h-full w-1/2 bg-accent animate-pulse" />
      </div>

      {/* Subtle architectural skeleton */}
      <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-14 flex flex-col gap-6">
        <div className="h-4 w-32 bg-surface-secondary rounded animate-pulse" />
        <div className="h-10 w-72 max-w-full bg-surface-secondary rounded animate-pulse" />
        <div className="h-5 w-96 max-w-full bg-surface-secondary rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 rounded-md border border-border bg-surface-secondary/70 animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
