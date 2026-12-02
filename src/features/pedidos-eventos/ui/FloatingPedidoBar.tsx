import { useEffect, useState } from 'preact/hooks';
import { ArrowRight, ShoppingBag } from 'lucide-preact';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { formatClp } from '../logic/whatsappFormatter';

interface Props {
  itemsCount: number;
  totalClp: number;
  selectedCarro: CarroDTO | null;
  onOpenResumen: () => void;
}

export default function FloatingPedidoBar({
  itemsCount,
  totalClp,
  selectedCarro,
  onOpenResumen,
}: Props) {
  const [orderInView, setOrderInView] = useState(false);

  useEffect(() => {
    const target = document.getElementById('pedido-anticipado');
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setOrderInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.12 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (itemsCount <= 0 || orderInView) return null;

  return (
    <aside
      aria-label="Resumen rápido del pedido anticipado"
      class="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-md sm:left-auto sm:w-auto sm:min-w-[340px]"
    >
      <div class="nb-card flex items-center justify-between gap-3 border-border-strong px-3.5 py-2.5 shadow-[4px_4px_0px_var(--shadow-hard)]">
        <div class="flex min-w-0 items-center gap-2.5">
          <span class="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--control-radius)] border-2 border-border-strong bg-accent text-on-accent shadow-[2px_2px_0px_var(--shadow-hard)]">
            <ShoppingBag size={18} aria-hidden="true" />
            <span class="absolute -top-2 -right-2 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-border-strong bg-accent-secondary px-1 font-mono text-[10px] font-extrabold tabular-nums text-on-secondary">
              {itemsCount}
            </span>
          </span>
          <div class="min-w-0">
            <p class="font-mono text-sm font-extrabold tabular-nums text-ink">
              {formatClp(totalClp)}
            </p>
            <p class="truncate text-xs text-ink/85">
              {selectedCarro ? `Retiro: ${selectedCarro.comuna}` : 'Falta elegir carro'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenResumen}
          class="nb-btn shrink-0 bg-accent px-3.5 py-2 text-xs text-on-accent"
        >
          Ver pedido
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
