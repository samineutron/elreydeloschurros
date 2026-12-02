import { AlertTriangle, CheckCircle2, MapPin, Phone, Store } from 'lucide-preact';
import type { CarroDTO, EstadoCarro } from '../../../contracts/radar-carros.contract';
import { formatWhatsappDisplay } from '../logic/whatsappFormatter';

interface Props {
  carros: CarroDTO[];
  selectedCarroId: string | null;
  onSelectCarro: (carroId: string) => void;
}

const ESTADO_INFO: Record<EstadoCarro, { label: string; dotVar: string }> = {
  abierto: { label: 'Abierto', dotVar: 'var(--state-open)' },
  preparacion: { label: 'Preparación', dotVar: 'var(--state-prep)' },
  cerrado: { label: 'Cerrado', dotVar: 'var(--state-closed)' },
};

export default function CarroSelector({ carros, selectedCarroId, onSelectCarro }: Props) {
  const selected = carros.find((c) => c.id === selectedCarroId) ?? null;
  const openCarros = carros.filter((c) => c.estado === 'abierto');

  return (
    <fieldset class="min-w-0 space-y-3">
      <legend class="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-accent">
        <Store size={14} aria-hidden="true" />
        1. Elige carro de retiro (obligatorio)
      </legend>

      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Carros disponibles para retiro">
        {carros.map((carro) => {
          const active = carro.id === selectedCarroId;
          const estado = ESTADO_INFO[carro.estado] ?? ESTADO_INFO.cerrado;
          return (
            <button
              key={carro.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelectCarro(carro.id)}
              class={`flex min-h-[44px] min-w-0 flex-col gap-1.5 rounded-[var(--control-radius)] border-2 border-border-strong p-3 text-left transition-transform duration-150 ${
                active
                  ? 'bg-accent text-on-accent shadow-[3px_3px_0px_var(--shadow-hard)]'
                  : 'bg-primary text-ink hover:-translate-y-0.5'
              }`}
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-display text-sm leading-tight font-extrabold">
                  {carro.comuna}
                </span>
                <span class="inline-flex items-center gap-1 rounded-full border border-border-strong bg-surface px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                  <span
                    class="h-2 w-2 rounded-full"
                    style={{ backgroundColor: estado.dotVar }}
                    aria-hidden="true"
                  />
                  {estado.label}
                </span>
              </div>
              <span class="text-xs font-semibold opacity-90">{carro.nombre}</span>
              <span class="inline-flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums opacity-85">
                {active && <CheckCircle2 size={12} aria-hidden="true" />}
                {formatWhatsappDisplay(carro.whatsappPhone)}
              </span>
            </button>
          );
        })}
      </div>

      {selected ? (
        <div class="space-y-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-primary p-3 text-xs text-ink">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 font-bold">
              <MapPin size={14} aria-hidden="true" />
              {selected.direccion}
            </span>
            <span class="inline-flex items-center gap-1 font-mono font-bold tabular-nums text-accent">
              <Phone size={13} aria-hidden="true" />
              Destino: {formatWhatsappDisplay(selected.whatsappPhone)}
            </span>
          </div>

          {selected.estado === 'cerrado' && (
            <div
              role="alert"
              class="space-y-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface-alt p-2.5 text-ink"
            >
              <p class="flex items-center gap-1.5 font-bold">
                <AlertTriangle size={15} aria-hidden="true" />
                Este carro está cerrado ({selected.horario}). Sugerimos cambiar a uno abierto:
              </p>
              <div class="flex flex-wrap gap-2">
                {openCarros.map((open) => (
                  <button
                    key={open.id}
                    type="button"
                    onClick={() => onSelectCarro(open.id)}
                    class="min-h-[36px] rounded-[var(--control-radius)] border-2 border-border-strong bg-accent px-2.5 py-1 font-mono text-[11px] font-bold text-on-accent"
                  >
                    Usar {open.comuna}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selected.estado === 'preparacion' && (
            <p class="font-mono text-[11px] text-accent">
              En preparación · Horario de retiro: {selected.horario}.
            </p>
          )}
        </div>
      ) : (
        <p class="font-mono text-xs text-ink/80">
          El pedido se enviará únicamente al WhatsApp oficial del carro que elijas.
        </p>
      )}
    </fieldset>
  );
}
