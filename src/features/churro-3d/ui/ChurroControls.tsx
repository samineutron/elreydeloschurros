import { Sparkles } from 'lucide-preact';
import type { ChurroChispitas, ChurroTopping } from '../../../contracts/churro-3d.contract';
import { CHURRO_CHISPITAS, CHURRO_TOPPINGS } from '../data/toppingsConfig';

interface Props {
  topping: ChurroTopping;
  chispitas: ChurroChispitas;
  onSelectTopping: (topping: ChurroTopping) => void;
  onSelectChispitas: (chispitas: ChurroChispitas) => void;
}

export default function ChurroControls({
  topping,
  chispitas,
  onSelectTopping,
  onSelectChispitas,
}: Props) {
  const showChispitas = topping !== 'azucar-flor';

  return (
    <div class="z-10 mt-2 flex flex-col items-center gap-1.5">
      <div
        role="group"
        aria-label="Seleccionar versión del churro"
        class="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-[var(--surface-radius)] border-[var(--border-width)] border-border-strong bg-surface p-1.5 shadow-[var(--shadow-offset)_var(--shadow-hard)]"
      >
        <span class="hidden items-center gap-1 px-2 font-mono text-xs font-bold text-ink sm:inline-flex">
          <Sparkles size={14} aria-hidden="true" />
          Churro
        </span>
        {CHURRO_TOPPINGS.map((item) => {
          const active = topping === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTopping(item.id)}
              aria-pressed={active}
              class={`min-h-[44px] min-w-[44px] cursor-pointer rounded-[var(--control-radius)] border-2 px-3 py-1.5 font-display text-xs font-extrabold transition-transform duration-150 ${
                active
                  ? 'border-border-strong bg-accent text-on-accent'
                  : 'border-transparent bg-surface-alt text-ink hover:border-border-strong hover:bg-accent-secondary'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      {showChispitas && (
        <div
          role="group"
          aria-label="Elegir chispitas gratis para el churro relleno"
          class="inline-flex flex-wrap items-center justify-center gap-1 rounded-[var(--surface-radius)] border-2 border-border-strong bg-surface-alt px-2 py-1 shadow-[2px_2px_0px_var(--shadow-hard)]"
        >
          <span class="px-1.5 font-mono text-[11px] font-bold uppercase text-ink">
            Chispitas gratis:
          </span>
          {CHURRO_CHISPITAS.map((item) => {
            const active = chispitas === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectChispitas(item.id)}
                aria-pressed={active}
                class={`min-h-[36px] cursor-pointer rounded-[var(--control-radius)] border-2 px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                  active
                    ? 'border-border-strong bg-accent text-on-accent'
                    : 'border-transparent bg-surface text-ink hover:border-border-strong'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
