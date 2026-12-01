import { useEffect, useRef, useState } from 'preact/hooks';
import { Check, Plus } from 'lucide-preact';
import { eventBus } from '../../../shared/event-bus';
import { createProductoAgregadoPayload } from '../logic/vitrinaLogic';

interface Props {
  id: string;
  nombre: string;
  precio: number;
}

export default function AddToOrderButton({ id, nombre, precio }: Props) {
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
    eventBus.emit('vitrina:productoAgregado', createProductoAgregadoPayload({ id, nombre, precio }, 1));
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
    <div class="flex items-center gap-2">
      <button
        ref={btnRef}
        type="button"
        onClick={handleAdd}
        aria-label={`Agregar ${nombre} al pedido`}
        class={`nb-btn flex-1 text-sm transition-colors ${
          confirmed ? 'bg-accent-secondary text-ink' : 'bg-accent text-on-accent'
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
  );
}
