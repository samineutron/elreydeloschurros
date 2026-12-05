import { Minus, Plus, Trash2 } from 'lucide-preact';
import type { ItemPedidoDTO } from '../../../contracts/pedidos-eventos.contract';
import { getPedidoTotalClp } from '../logic/pedidoCartLogic';
import { formatClp } from '../logic/whatsappFormatter';

interface Props {
  items: ItemPedidoDTO[];
  onAdjustQty: (productoId: string, delta: number) => void;
  onRemoveItem: (productoId: string) => void;
}

export default function PedidoItemsList({ items, onAdjustQty, onRemoveItem }: Props) {
  const totalClp = getPedidoTotalClp(items);

  return (
    <div class="space-y-2.5" role="list" aria-label="Productos en tu pedido">
      {items.map((item) => {
        const subtotal = item.precioUnitario * item.cantidad;
        return (
          <div
            key={item.productoId}
            role="listitem"
            class="space-y-2.5 rounded-[var(--control-radius)] border-2 border-border-strong bg-primary p-3"
          >
            <div class="flex items-start justify-between gap-2">
              <p class="min-w-0 flex-1 pt-1 font-display text-sm leading-snug font-extrabold text-ink">
                {item.nombre}
              </p>
              <button
                type="button"
                onClick={() => onRemoveItem(item.productoId)}
                aria-label={`Eliminar ${item.nombre}`}
                class="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[var(--control-radius)] text-ink/80 transition-colors hover:bg-surface hover:text-ink"
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </div>

            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <p class="font-mono text-sm font-extrabold tabular-nums text-ink">
                  {formatClp(subtotal)}
                </p>
                {item.cantidad > 1 && (
                  <p class="font-mono text-xs tabular-nums text-ink/80">
                    {item.cantidad} × {formatClp(item.precioUnitario)}
                  </p>
                )}
              </div>

              <div class="inline-flex h-11 shrink-0 items-center overflow-hidden rounded-[var(--control-radius)] border-2 border-border-strong bg-surface shadow-[2px_2px_0px_var(--shadow-hard)]">
                <button
                  type="button"
                  onClick={() => onAdjustQty(item.productoId, -1)}
                  aria-label={`Restar ${item.nombre}`}
                  class="flex h-11 w-11 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-primary"
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <span class="min-w-[2.25rem] border-x-2 border-border-strong bg-primary px-1.5 text-center font-mono text-xs leading-[44px] font-extrabold tabular-nums text-ink">
                  {item.cantidad}
                </span>
                <button
                  type="button"
                  onClick={() => onAdjustQty(item.productoId, 1)}
                  aria-label={`Sumar ${item.nombre}`}
                  class="flex h-11 w-11 cursor-pointer items-center justify-center bg-accent text-on-accent transition-opacity hover:opacity-90"
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        );
      })}

      <div class="flex items-center justify-between rounded-[var(--control-radius)] border-2 border-border-strong bg-surface-alt px-4 py-3 text-ink">
        <span class="text-xs font-bold">Total estimado</span>
        <span class="font-mono text-xl font-extrabold tabular-nums">
          {formatClp(totalClp)}
        </span>
      </div>
    </div>
  );
}
