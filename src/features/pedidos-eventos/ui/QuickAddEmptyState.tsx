import { useState } from 'preact/hooks';
import { ArrowRight, Ban, Plus, ShoppingBag } from 'lucide-preact';
import type { OpcionChispitas, ProductoChurroDTO } from '../../../contracts/vitrina-sabores.contract';
import { formatClp } from '../logic/whatsappFormatter';

interface Props {
  productosRapidos: ProductoChurroDTO[];
  onQuickAdd: (producto: ProductoChurroDTO, chispitas?: OpcionChispitas) => void;
}

const CHISPITAS_QUICK: readonly { id: OpcionChispitas; label: string }[] = [
  { id: 'sin-chispitas', label: 'Sin' },
  { id: 'colores', label: 'Colores' },
  { id: 'chocolate', label: 'Chocolate' },
];

export default function QuickAddEmptyState({ productosRapidos, onQuickAdd }: Props) {
  const [selectedMap, setSelectedMap] = useState<Record<string, OpcionChispitas>>({});

  const getChoice = (id: string): OpcionChispitas => selectedMap[id] ?? 'sin-chispitas';

  return (
    <div class="min-w-0 space-y-4 rounded-[var(--control-radius)] border-2 border-dashed border-border-strong bg-primary/70 p-3.5 sm:p-5">
      <div class="flex items-start gap-3">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--control-radius)] border-2 border-border-strong bg-accent text-on-accent shadow-[2px_2px_0px_var(--shadow-hard)]">
          <ShoppingBag size={20} aria-hidden="true" />
        </span>
        <div class="min-w-0 space-y-1">
          <h4 class="font-display text-lg font-extrabold text-ink">
            Tu pedido todavía está vacío
          </h4>
          <p class="text-sm text-ink/85">
            Suma churros españoles o rellenos en un toque, o explora toda la vitrina recién frita.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-2.5">
        {productosRapidos.map((producto) => {
          const choice = getChoice(producto.id);
          const displayName = producto.nombreCorto?.trim() || producto.nombre;
          return (
            <div
              key={producto.id}
              class="min-w-0 space-y-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface p-3"
            >
              <div class="flex items-center justify-between gap-2.5">
                <div class="min-w-0 flex-1">
                  <p class="font-display text-sm leading-snug font-extrabold text-ink">
                    {displayName}
                  </p>
                  <p class="font-mono text-xs font-bold tabular-nums text-accent">
                    {formatClp(producto.precio)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickAdd(producto, producto.permiteChispitas ? choice : 'sin-chispitas')}
                  class="nb-btn shrink-0 bg-accent !px-3 !py-2 text-xs text-on-accent"
                >
                  <Plus size={15} aria-hidden="true" />
                  Sumar
                </button>
              </div>

              {producto.permiteChispitas && (
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="font-mono text-[10px] font-bold uppercase text-ink/80">
                    Chispitas:
                  </span>
                  {CHISPITAS_QUICK.map((opt) => {
                    const active = choice === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={opt.id === 'sin-chispitas' ? 'Sin chispitas' : undefined}
                        onClick={() => setSelectedMap((prev) => ({ ...prev, [producto.id]: opt.id }))}
                        class={`inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-[var(--control-radius)] border border-border-strong px-2 py-0.5 font-mono text-[11px] font-bold ${
                          active ? 'bg-accent text-on-accent' : 'bg-primary text-ink'
                        }`}
                      >
                        <span>{opt.label}</span>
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

      <a
        href="#sabores"
        class="nb-btn w-full bg-surface-alt text-xs text-ink sm:text-sm"
      >
        Ir a la vitrina de sabores
        <ArrowRight size={15} aria-hidden="true" />
      </a>
    </div>
  );
}
