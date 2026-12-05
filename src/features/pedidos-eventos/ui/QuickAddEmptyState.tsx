import { useState } from 'preact/hooks';
import { ArrowRight, Ban, Plus } from 'lucide-preact';
import type { OpcionChispitas, ProductoChurroDTO } from '../../../contracts/vitrina-sabores.contract';
import { CHISPITAS_OPTIONS, formatClp } from '../../../shared/domain/churros';

interface Props {
  productosRapidos: ProductoChurroDTO[];
  error?: string;
  onQuickAdd: (producto: ProductoChurroDTO, chispitas?: OpcionChispitas) => void;
}

export default function QuickAddEmptyState({ productosRapidos, error, onQuickAdd }: Props) {
  const [selectedMap, setSelectedMap] = useState<Record<string, OpcionChispitas>>({});
  const getChoice = (id: string): OpcionChispitas => selectedMap[id] ?? 'sin-chispitas';

  return (
    <div class="min-w-0 space-y-4 rounded-[var(--control-radius)] border-2 border-dashed border-border-strong bg-primary/80 p-3.5 sm:p-5">
      <div class="flex items-center gap-3.5">
        <img
          src="/images/brand/rey-personaje.webp"
          alt="El Rey de los Churros te invita a sumar productos"
          width="440"
          height="627"
          loading="lazy"
          decoding="async"
          class="h-16 w-auto shrink-0 object-contain"
        />
        <div class="min-w-0 space-y-1">
          <h4 class="font-display text-lg font-extrabold text-ink">
            Tu pedido todavía está vacío
          </h4>
          <p class="text-sm text-ink/85">
            Suma churros aquí o explora la vitrina.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" class="text-xs font-bold text-[var(--feedback-error-ink)]">
          {error}
        </p>
      )}

      <div class="grid grid-cols-1 gap-2.5">
        {productosRapidos.map((producto) => {
          const choice = getChoice(producto.id);
          const displayName = producto.nombreCorto?.trim() || producto.nombre;
          return (
            <div
              key={producto.id}
              class="min-w-0 space-y-2.5 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface p-3"
            >
              <div class="flex items-center justify-between gap-2.5">
                <div class="min-w-0 flex-1">
                  <p class="font-display text-sm leading-snug font-extrabold text-ink">
                    {displayName}
                  </p>
                  <p class="font-mono text-xs font-bold tabular-nums text-ink">
                    {formatClp(producto.precio)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickAdd(producto, producto.permiteChispitas ? choice : 'sin-chispitas')}
                  class="nb-btn shrink-0 bg-accent px-3.5 py-2 text-xs text-on-accent"
                >
                  <Plus size={15} aria-hidden="true" />
                  Sumar
                </button>
              </div>

              {producto.permiteChispitas && (
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-bold text-ink/85">Chispitas gratis:</span>
                  {CHISPITAS_OPTIONS.map((opt) => {
                    const active = choice === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={opt.id === 'sin-chispitas' ? 'Sin chispitas' : undefined}
                        onClick={() => setSelectedMap((prev) => ({ ...prev, [producto.id]: opt.id }))}
                        class={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-[var(--control-radius)] border-2 border-border-strong px-2.5 py-1 text-xs font-bold transition-colors ${
                          active ? 'bg-accent text-on-accent' : 'bg-primary text-ink hover:bg-surface-alt'
                        }`}
                      >
                        <span>{opt.shortLabel}</span>
                        {opt.id === 'sin-chispitas' && <Ban size={12} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <a href="#sabores" class="nb-btn w-full bg-surface-alt text-xs text-ink sm:text-sm">
        Ir a la vitrina de sabores
        <ArrowRight size={15} aria-hidden="true" />
      </a>
    </div>
  );
}
