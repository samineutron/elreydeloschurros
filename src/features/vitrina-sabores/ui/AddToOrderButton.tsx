import { useEffect, useRef, useState } from 'preact/hooks';
import { Ban, Check, Plus } from 'lucide-preact';
import type { OpcionChispitas } from '../../../contracts/vitrina-sabores.contract';
import { eventBus } from '../../../shared/event-bus';
import {
  buildProductoVariant,
  CHISPITAS_OPCIONES,
  createProductoAgregadoPayload,
} from '../logic/vitrinaLogic';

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
  const [addedCount, setAddedCount] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const confirmTimerRef = useRef<number | null>(null);
  const cardTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
      if (cardTimerRef.current !== null) window.clearTimeout(cardTimerRef.current);
    };
  }, []);

  const handleAdd = () => {
    const variant = buildProductoVariant(id, nombrePedido ?? nombre, permiteChispitas, chispitas);
    eventBus.emit(
      'vitrina:productoAgregado',
      createProductoAgregadoPayload({ id: variant.id, nombre: variant.nombre, precio }, 1)
    );
    setAddedCount((prev) => prev + 1);
    setConfirmed(true);

    if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
    confirmTimerRef.current = window.setTimeout(() => setConfirmed(false), 1400);

    const card = btnRef.current?.closest<HTMLElement>('[data-vitrina-card]');
    if (card) {
      card.dataset.justAdded = 'true';
      if (cardTimerRef.current !== null) window.clearTimeout(cardTimerRef.current);
      cardTimerRef.current = window.setTimeout(() => {
        card.dataset.justAdded = 'false';
      }, 650);
    }
  };

  return (
    <div class="space-y-2.5">
      {permiteChispitas && (
        <div role="group" aria-label={`Chispitas gratis para ${nombre}`} class="space-y-1.5">
          <p class="font-mono text-[11px] font-bold uppercase text-ink/85">
            Chispitas incluidas (gratis):
          </p>
          <div class="flex flex-wrap gap-1.5">
            {CHISPITAS_OPCIONES.map((opt) => {
              const active = chispitas === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={opt.id === 'sin-chispitas' ? 'Sin chispitas' : undefined}
                  onClick={() => setChispitas(opt.id)}
                  class={`inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-[var(--control-radius)] border-2 px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                    active
                      ? 'border-border-strong bg-accent text-on-accent'
                      : 'border-border-strong bg-surface-alt text-ink hover:bg-accent-secondary'
                  }`}
                >
                  <span>{opt.shortLabel}</span>
                  {opt.id === 'sin-chispitas' && <Ban size={13} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div class="flex items-center gap-2">
        <button
          ref={btnRef}
          type="button"
          onClick={handleAdd}
          aria-label={`Agregar ${nombre} al pedido`}
          class={`nb-btn flex-1 text-sm transition-colors ${
            confirmed ? 'bg-accent-secondary text-on-secondary' : 'bg-accent text-on-accent'
          }`}
        >
          {confirmed ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          <span>{confirmed ? '¡Agregado!' : 'Agregar al pedido'}</span>
        </button>

        {addedCount > 0 && (
          <span
            role="status"
            aria-live="polite"
            class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--control-radius)] border-[2.5px] border-border-strong bg-surface-alt px-2.5 font-mono text-xs font-bold tabular-nums text-ink shadow-[2px_2px_0px_var(--shadow-hard)]"
          >
            +{addedCount}
          </span>
        )}
      </div>
    </div>
  );
}
