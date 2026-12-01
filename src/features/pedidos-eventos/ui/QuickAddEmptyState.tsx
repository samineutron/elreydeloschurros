import { ArrowRight, Plus, ShoppingBag } from 'lucide-preact';
import type { ProductoChurroDTO } from '../../../contracts/vitrina-sabores.contract';
import { formatClp } from '../logic/whatsappFormatter';

interface Props {
  productosRapidos: ProductoChurroDTO[];
  onQuickAdd: (producto: ProductoChurroDTO) => void;
}

export default function QuickAddEmptyState({ productosRapidos, onQuickAdd }: Props) {
  return (
    <div class="space-y-4 rounded-[var(--control-radius)] border-2 border-dashed border-border-strong bg-primary/70 p-4 sm:p-5">
      <div class="flex items-start gap-3">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--control-radius)] border-2 border-border-strong bg-accent text-on-accent shadow-[2px_2px_0px_var(--shadow-hard)]">
          <ShoppingBag size={20} aria-hidden="true" />
        </span>
        <div class="space-y-1">
          <h4 class="font-display text-lg font-extrabold text-ink">
            Tu pedido todavía está vacío
          </h4>
          <p class="text-sm text-ink/85">
            Suma un clásico en un toque o explora toda la vitrina de sabores recién fritos.
          </p>
        </div>
      </div>

      <div class="grid gap-2.5">
        {productosRapidos.map((producto) => (
          <div
            key={producto.id}
            class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface p-3"
          >
            <div class="min-w-0 flex-1">
              <p class="truncate font-display text-sm font-extrabold text-ink">
                {producto.nombre}
              </p>
              <p class="font-mono text-xs font-bold tabular-nums text-accent">
                {formatClp(producto.precio)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQuickAdd(producto)}
              class="nb-btn bg-accent px-3 py-2 text-xs text-on-accent"
            >
              <Plus size={15} aria-hidden="true" />
              Sumar
            </button>
          </div>
        ))}
      </div>

      <a
        href="#sabores"
        class="nb-btn w-full bg-surface-alt text-xs text-on-accent sm:text-sm"
      >
        Ir a la vitrina de sabores
        <ArrowRight size={15} aria-hidden="true" />
      </a>
    </div>
  );
}
