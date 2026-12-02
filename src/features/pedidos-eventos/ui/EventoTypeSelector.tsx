import type { CotizacionEventoDTO } from '../../../contracts/pedidos-eventos.contract';
import { TIPO_EVENTO_LABELS } from '../logic/whatsappFormatter';

interface Props {
  value: CotizacionEventoDTO['tipoEvento'];
  onChange: (value: CotizacionEventoDTO['tipoEvento']) => void;
}

const EVENT_TYPES: CotizacionEventoDTO['tipoEvento'][] = [
  'cumpleanos',
  'matrimonio',
  'corporativo',
  'otro',
];

export default function EventoTypeSelector({ value, onChange }: Props) {
  return (
    <fieldset class="min-w-0 space-y-2">
      <legend class="font-mono text-xs font-bold uppercase text-accent">
        Tipo de evento *
      </legend>
      <div class="grid grid-cols-2 gap-2">
        {EVENT_TYPES.map((tipo) => {
          const active = value === tipo;
          return (
            <button
              key={tipo}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(tipo)}
              class={`min-h-[44px] rounded-[var(--control-radius)] border-2 border-border-strong px-3 py-2 font-mono text-xs font-bold transition-transform ${
                active
                  ? 'bg-accent text-on-accent shadow-[3px_3px_0px_var(--shadow-hard)]'
                  : 'bg-primary text-ink hover:-translate-y-0.5'
              }`}
            >
              {TIPO_EVENTO_LABELS[tipo]}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
