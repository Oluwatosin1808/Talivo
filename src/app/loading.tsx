export default function Loading() {
  return (
    <section
      className="shell py-24"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="h-3 w-24 animate-pulse rounded-full bg-line" />
      <div className="mt-6 h-12 w-full max-w-[34rem] animate-pulse rounded-lg bg-line" />
      <div className="mt-4 h-12 w-4/5 max-w-[26rem] animate-pulse rounded-lg bg-line" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-xl border border-line bg-surface"
          />
        ))}
      </div>
    </section>
  );
}
