export function WorkspaceFallback() {
  return (
    <div className="min-h-dvh bg-white p-3">
      <div className="flex min-h-[calc(100dvh-24px)] flex-col gap-3 md:flex-row">
        <div className="h-64 w-full rounded-xl bg-[#1f1d1b] md:h-[calc(100dvh-24px)] md:w-[244px] md:shrink-0" />
        <div className="flex-1 rounded-2xl border border-stone-200/80 bg-[#f7f7f6] p-6">
          <div className="mx-auto max-w-[1360px] space-y-5">
            <div className="h-14 animate-pulse rounded-xl border border-stone-200 bg-white" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-64 animate-pulse rounded-xl border border-stone-200 bg-white"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
