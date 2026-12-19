import { Check, Plus } from 'lucide-preact';
import type { ChurroChispitas, ChurroTopping } from '../../../contracts/churro-3d.contract';
import { formatClp, getChispitasShortSuffix } from '../../../shared/domain/churros';
import ChispitasSelector from '../../../shared/ui/ChispitasSelector';
import { CHURRO_TOPPINGS, getToppingOption } from '../data/toppingsConfig';

interface Props {
  topping: ChurroTopping;
  chispitas: ChurroChispitas;
  justAdded: boolean;
  onSelectTopping: (topping: ChurroTopping) => void;
  onSelectChispitas: (chispitas: ChurroChispitas) => void;
  onAddCurrent: () => void;
}

export default function ChurroControls({
  topping,
  chispitas,
  justAdded,
  onSelectTopping,
  onSelectChispitas,
  onAddCurrent,
}: Props) {
  const activeOption = getToppingOption(topping);
  const showChispitas = activeOption.permiteChispitas;
  const chispitasSuffix = showChispitas ? getChispitasShortSuffix(chispitas) : null;
  const addLabel = chispitasSuffix
    ? `Sumar ${activeOption.shortLabel} · ${chispitasSuffix} (${formatClp(activeOption.precio)})`
    : `Sumar ${activeOption.shortLabel} (${formatClp(activeOption.precio)})`;

  return (
    <div class="z-10 mt-2 flex w-full flex-col items-center gap-2">
      <div
        role="group"
        aria-label="Seleccionar versión del churro"
        class="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-[var(--surface-radius)] border-2 border-border-strong bg-surface p-1.5 shadow-[3px_3px_0px_var(--shadow-hard)]"
      >
        {CHURRO_TOPPINGS.map((item) => {
          const active = topping === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTopping(item.id)}
              aria-pressed={active}
              class={`min-h-[44px] min-w-[44px] cursor-pointer rounded-[var(--control-radius)] border-2 px-3 py-1.5 font-display text-xs font-extrabold transition-colors ${
                active
                  ? 'border-border-strong bg-accent text-on-accent'
                  : 'border-transparent bg-primary text-ink hover:border-border-strong hover:bg-accent-secondary'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      {showChispitas && (
        <ChispitasSelector
          value={chispitas}
          onChange={onSelectChispitas}
          ariaLabel="Elegir chispitas gratis para el churro relleno"
          layout="inline"
        />
      )}

      <button
        type="button"
        onClick={onAddCurrent}
        class={`nb-btn w-full max-w-xs text-xs sm:text-sm ${
          justAdded ? 'bg-accent-secondary text-on-secondary' : 'bg-primary text-ink'
        }`}
      >
        {justAdded ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
        <span>{justAdded ? '¡Sumado a tu pedido!' : addLabel}</span>
      </button>
    </div>
  );
}
