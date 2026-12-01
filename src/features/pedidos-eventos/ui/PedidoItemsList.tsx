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
      {items.map((item) => (
        <div
          key={item.productoId}
          role="listitem"
          class="flex flex-wrap items-center justify-between gap-3 rounded-[var(--control-radius)] border-2 border-border-strong bg-primary p-3"
        >
          <div class="min-w-0 flex-1">
            <p class="font-display text-sm font-extrabold text-ink">{item.nombre}</p>
            <p class="font-mono text-xs tabular-nums text-accent">
              {formatClp(item.precioUnitario)} c/u · Subtotal{' '}
              {formatClp(item.precioUnitario * item.cantidad)}
            </p>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAdjustQty(item.productoId, -1)}
              aria-label={`Restar ${item.nombre}`}
              class="flex h-11 w-11 items-center justify-center rounded-[var(--control-radius)] border-2 border-border-strong bg-surface text-ink"
            >
              <Minus size={15} aria-hidden="true" />
            </button>
            <span class="min-w-[2rem] text-center font-mono text-sm font-bold tabular-nums text-ink">
              {item.cantidad}
            </span>
            <button
              type="button"
              onClick={() => onAdjustQty(item.productoId, 1)}
              aria-label={`Sumar ${item.nombre}`}
              class="flex h-11 w-11 items-center justify-center rounded-[var(--control-radius)] border-2 border-border-strong bg-accent text-on-accent"
            >
              <Plus size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onRemoveItem(item.productoId)}
              aria-label={`Eliminar ${item.nombre}`}
              class="flex h-11 w-11 items-center justify-center rounded-[var(--control-radius)] border-2 border-border-strong bg-surface text-ink"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}

      <div class="flex items-center justify-between rounded-[var(--control-radius)] border-2 border-border-strong bg-surface-alt px-4 py-3 text-on-accent">
        <span class="font-mono text-xs font-bold uppercase">Total estimado</span>
        <span class="font-mono text-xl font-extrabold tabular-nums">
          {formatClp(totalClp)}
        </span>
      </div>
    </div>
  );
}
