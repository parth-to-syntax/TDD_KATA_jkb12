export function EventCardSkeleton({ featured = false }) {
  if (featured) {
    return (
      <div className="grid overflow-hidden rounded-3xl border border-[#292929] bg-[#111111] lg:grid-cols-12 animate-pulse">
        <div className="aspect-[16/10] lg:aspect-auto lg:col-span-7 lg:min-h-[340px] bg-[#181818]" />
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 space-y-6">
          <div className="space-y-4">
            <div className="h-4 w-32 rounded bg-[#292929]" />
            <div className="h-8 w-3/4 rounded bg-[#292929]" />
            <div className="h-4 w-1/2 rounded bg-[#292929]" />
            <div className="h-4 w-2/3 rounded bg-[#292929]" />
          </div>
          <div className="h-12 w-full rounded-xl bg-[#292929]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#292929] bg-[#111111] animate-pulse">
      <div className="aspect-[16/10] w-full bg-[#181818]" />
      <div className="p-6 space-y-4">
        <div className="h-3.5 w-24 rounded bg-[#292929]" />
        <div className="h-6 w-3/4 rounded bg-[#292929]" />
        <div className="h-3.5 w-1/2 rounded bg-[#292929]" />
        <div className="h-10 w-full rounded-xl bg-[#292929] mt-4" />
      </div>
    </div>
  );
}
