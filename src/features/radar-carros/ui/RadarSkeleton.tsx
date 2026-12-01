export default function RadarSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Sincronizando ubicación de los 4 carros"
      class="grid gap-5 lg:grid-cols-12"
    >
      <div class="nb-card flex min-h-[380px] flex-col justify-between p-6 lg:col-span-7 lg:min-h-[560px]">
        <div class="h-6 w-44 animate-pulse rounded-[var(--control-radius)] bg-primary/40" />
        <div class="space-y-3">
          <div class="h-4 w-56 animate-pulse rounded bg-primary/30" />
          <div class="h-4 w-40 animate-pulse rounded bg-primary/25" />
        </div>
      </div>

      <div class="grid gap-3.5 lg:col-span-5">
        {[0, 1, 2, 3].map((slot) => (
          <div key={slot} class="nb-card space-y-3 p-4">
            <div class="flex items-center justify-between gap-2">
              <div class="h-5 w-40 animate-pulse rounded bg-primary/35" />
              <div class="h-6 w-24 animate-pulse rounded-full bg-primary/25" />
            </div>
            <div class="h-4 w-full animate-pulse rounded bg-primary/20" />
            <div class="h-11 w-full animate-pulse rounded-[var(--control-radius)] bg-primary/30" />
          </div>
        ))}
      </div>
    </div>
  );
}
