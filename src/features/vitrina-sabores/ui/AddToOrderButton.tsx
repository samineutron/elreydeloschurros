import { useEffect, useRef, useState } from 'preact/hooks';
import { Check, Minus, Plus } from 'lucide-preact';
import type { OpcionChispitas } from '../../../contracts/vitrina-sabores.contract';
import { appStore } from '../../../shared/app-store';
import { getChispitasShortSuffix } from '../../../shared/domain/churros';
import ChispitasSelector from '../../../shared/ui/ChispitasSelector';
import { useAppStore } from '../../../shared/use-app-store';
import { buildProductoVariant } from '../logic/vitrinaLogic';

interface Props {
  id: string;
  nombre: string;
  nombrePedido?: string;
  precio: number;
  permiteChispitas?: boolean;
}

export default function AddToOrderButton({
  id,
  nombre,
  nombrePedido,
  precio,
  permiteChispitas = false,
}: Props) {
  const [chispitas, setChispitas] = useState<OpcionChispitas>('sin-chispitas');
  const [confirmed, setConfirmed] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const confirmTimerRef = useRef<number | null>(null);
  const cardTimerRef = useRef<number | null>(null);
  const { items } = useAppStore();

  const variant = buildProductoVariant(id, nombrePedido ?? nombre, permiteChispitas, chispitas);
  const chispitasSuffix = permiteChispitas ? getChispitasShortSuffix(chispitas) : null;
  const addCtaLabel = chispitasSuffix ? `Agregar · ${chispitasSuffix}` : 'Agregar al pedido';
  const activeQty = items.find((item) => item.productoId === variant.id)?.cantidad ?? 0;

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
      if (cardTimerRef.current !== null) window.clearTimeout(cardTimerRef.current);
    };
  }, []);

  const flashFeedback = () => {
    setConfirmed(true);
    if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
    confirmTimerRef.current = window.setTimeout(() => setConfirmed(false), 1200);

    const card = btnRef.current?.closest<HTMLElement>('[data-vitrina-card]');
    if (card) {
      card.dataset.justAdded = 'true';
      if (cardTimerRef.current !== null) window.clearTimeout(cardTimerRef.current);
      cardTimerRef.current = window.setTimeout(() => {
        card.dataset.justAdded = 'false';
      }, 500);
    }
  };

  const handleAdd = () => {
    appStore.addItem({
      productoId: variant.id,
      nombre: variant.nombre,
      precioUnitario: precio,
      cantidad: 1,
    });
    flashFeedback();
  };

  const handleAdjust = (delta: number) => {
    appStore.updateItemQty(variant.id, delta);
  };

  return (
    <div class="space-y-3">
      {permiteChispitas && (
        <ChispitasSelector
          value={chispitas}
          onChange={setChispitas}
          ariaLabel={`Chispitas gratis para ${nombre}`}
          layout="stacked"
        />
      )}

      <div class="flex items-center gap-2">
        <button
          ref={btnRef}
          type="button"
          onClick={handleAdd}
          aria-label={`Agregar ${variant.nombre} al pedido`}
          class={`nb-btn flex-1 text-sm ${
            confirmed ? 'bg-accent-secondary text-on-secondary' : 'bg-accent text-on-accent'
          }`}
        >
          {confirmed ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          <span>{confirmed ? '¡Agregado!' : addCtaLabel}</span>
        </button>

        {activeQty > 0 && (
          <div
            role="group"
            aria-label={`Cantidad de ${variant.nombre} en el pedido`}
            class="inline-flex h-11 shrink-0 items-center overflow-hidden rounded-[var(--control-radius)] border-[2.5px] border-border-strong bg-primary shadow-[2px_2px_0px_var(--shadow-hard)]"
          >
            <button
              type="button"
              onClick={() => handleAdjust(-1)}
              aria-label={`Quitar uno de ${variant.nombre}`}
              class="flex h-full w-11 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-surface"
            >
              <Minus size={15} aria-hidden="true" />
            </button>
            <span
              role="status"
              aria-live="polite"
              class="min-w-[2.25rem] border-x-2 border-border-strong px-1.5 text-center font-mono text-xs font-extrabold tabular-nums text-ink"
            >
              {activeQty}
            </span>
            <button
              type="button"
              onClick={() => handleAdjust(1)}
              aria-label={`Sumar otro de ${variant.nombre}`}
              class="flex h-full w-11 cursor-pointer items-center justify-center bg-accent text-on-accent transition-opacity hover:opacity-90"
            >
              <Plus size={15} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
