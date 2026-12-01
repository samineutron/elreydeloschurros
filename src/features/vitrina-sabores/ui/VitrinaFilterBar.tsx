import { useEffect, useState } from 'preact/hooks';
import { ArrowDownRight, ShoppingBag } from 'lucide-preact';
import type { SaborCategoria } from '../../../contracts/vitrina-sabores.contract';
import { eventBus } from '../../../shared/event-bus';
import {
  BENTO_SPAN_CLASSES,
  CATEGORIAS_VITRINA,
  formatClp,
  getCategoriaLabel,
  getProductoBentoSpan,
} from '../logic/vitrinaLogic';

interface Props {
  counts: Record<SaborCategoria, number>;
}

export default function VitrinaFilterBar({ counts }: Props) {
  const [active, setActive] = useState<SaborCategoria>('todos');
  const [cartQty, setCartQty] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);

  useEffect(() => {
    const grid = document.getElementById('vitrina-grid');
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-vitrina-card]'));
    const matching = cards.filter(
      (card) => active === 'todos' || card.dataset.categoria === active
    );

    cards.forEach((card) => {
      const isVisible = active === 'todos' || card.dataset.categoria === active;
      card.hidden = !isVisible;
      if (!isVisible) card.querySelector<HTMLVideoElement>('video')?.pause();
      BENTO_SPAN_CLASSES.forEach((cls) => card.classList.remove(cls));
    });

    matching.forEach((card, index) => {
      card.classList.add(getProductoBentoSpan(index, matching.length));
    });

    const emptyBox = document.getElementById('vitrina-empty-state');
    if (emptyBox) emptyBox.hidden = matching.length > 0;

    const emptyLabel = document.getElementById('vitrina-empty-cat');
    if (emptyLabel) emptyLabel.textContent = getCategoriaLabel(active).toLowerCase();
  }, [active]);

  useEffect(() => {
    const resetBtn = document.getElementById('vitrina-reset-filter');
    const handleReset = () => setActive('todos');
    resetBtn?.addEventListener('click', handleReset);

    const unsubscribe = eventBus.on('vitrina:productoAgregado', (payload) => {
      setCartQty((prev) => prev + payload.cantidad);
      setCartTotal((prev) => prev + payload.precio * payload.cantidad);
    });

    return () => {
      resetBtn?.removeEventListener('click', handleReset);
      unsubscribe();
    };
  }, []);

  const handleOpenSummary = () => {
    eventBus.emit('pedidos:abrirResumen', { origen: 'vitrina' });
    const target = document.getElementById('pedidos-eventos');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div
        role="tablist"
        aria-label="Filtrar sabores por categoría"
        class="flex flex-wrap items-center gap-2"
      >
        {CATEGORIAS_VITRINA.map((cat) => {
          const isSelected = active === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(cat.id)}
              class={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--control-radius)] border-[2.5px] border-border-strong px-4 py-2 font-display text-sm font-extrabold shadow-[3px_3px_0px_var(--shadow-hard)] transition-transform duration-150 hover:translate-x-[1px] hover:translate-y-[1px] ${
                isSelected ? 'bg-accent text-on-accent' : 'bg-surface-alt text-ink'
              }`}
            >
              <span>{cat.label}</span>
              <span
                class={`rounded-md px-1.5 py-0.5 font-mono text-xs font-bold tabular-nums ${
                  isSelected ? 'bg-on-accent/15 text-on-accent' : 'bg-primary text-ink'
                }`}
              >
                {counts[cat.id]}
              </span>
            </button>
          );
        })}
      </div>

      {cartQty > 0 && (
        <button
          type="button"
          onClick={handleOpenSummary}
          class="nb-btn self-start bg-surface text-ink text-xs sm:text-sm lg:self-auto"
        >
          <ShoppingBag size={16} aria-hidden="true" />
          <span class="font-mono tabular-nums">
            {cartQty} en pedido · {formatClp(cartTotal)}
          </span>
          <ArrowDownRight size={15} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
