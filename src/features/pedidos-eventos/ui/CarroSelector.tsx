import { AlertTriangle, CheckCircle2, MapPin, Phone, Store } from 'lucide-preact';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { getEstadoMeta } from '../../../shared/domain/carros';
import { formatWhatsappDisplay } from '../logic/whatsappFormatter';

interface Props {
  carros: CarroDTO[];
  selectedCarroId: string | null;
  error?: string;
  onSelectCarro: (carroId: string) => void;
}

export default function CarroSelector({ carros, selectedCarroId, error, onSelectCarro }: Props) {
  const selected = carros.find((c) => c.id === selectedCarroId) ?? null;
  const openCarros = carros.filter((c) => c.estado === 'abierto');

  return (
    <fieldset class="min-w-0 space-y-3" aria-invalid={error ? 'true' : undefined}>
      <legend class="flex items-center gap-2 text-xs font-bold text-ink">
        <Store size={14} aria-hidden="true" />
        1. Elige carro de retiro (obligatorio)
      </legend>

      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Carros disponibles para retiro">
        {carros.map((carro) => {
          const active = carro.id === selectedCarroId;
          const estado = getEstadoMeta(carro.estado);
          return (
            <button
              key={carro.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelectCarro(carro.id)}
              class={`flex min-h-[44px] min-w-0 cursor-pointer flex-col gap-1.5 rounded-[var(--control-radius)] border-2 border-border-strong p-3 text-left transition-colors ${
                active
                  ? 'bg-accent text-on-accent shadow-[3px_3px_0px_var(--shadow-hard)]'
                  : 'bg-primary text-ink hover:bg-surface-alt'
              }`}
            >
              <div class="flex items-start justify-between gap-2">
                <span class="font-display text-sm leading-tight font-extrabold">
                  {carro.nombre}
                </span>
                <span class="inline-flex shrink-0 items-center gap-1 rounded-full border border-border-strong/60 bg-surface px-2 py-0.5 text-[11px] font-bold text-ink">
                  <span
                    class="h-2 w-2 rounded-full"
                    style={{ backgroundColor: estado.dotVar }}
                    aria-hidden="true"
                  />
                  {estado.shortLabel}
                </span>
              </div>
              <span class="text-xs font-semibold opacity-90">{carro.comuna}</span>
              <span class="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums opacity-90">
                {active && <CheckCircle2 size={13} aria-hidden="true" />}
                {formatWhatsappDisplay(carro.whatsappPhone)}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" class="text-xs font-bold text-[var(--feedback-error-ink)]">
          {error}
        </p>
      )}

      {selected ? (
        <div class="space-y-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-primary p-3 text-xs text-ink">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 font-semibold">
              <MapPin size={14} aria-hidden="true" />
              {selected.direccion}
            </span>
            <span class="inline-flex items-center gap-1 font-mono font-bold tabular-nums text-ink">
              <Phone size={13} aria-hidden="true" />
              Destino: {formatWhatsappDisplay(selected.whatsappPhone)}
            </span>
          </div>

          {selected.estado === 'cerrado' && (
            <div
              role="alert"
              class="space-y-2 rounded-[var(--control-radius)] border-2 border-[var(--feedback-warn-border)] bg-[var(--feedback-warn-bg)] p-3 text-ink"
            >
              <p class="flex items-center gap-1.5 font-bold">
                <AlertTriangle size={15} aria-hidden="true" />
                Este carro está cerrado ({selected.horario}). Sugerimos elegir uno abierto:
              </p>
              <div class="flex flex-wrap gap-2">
                {openCarros.map((open) => (
                  <button
                    key={open.id}
                    type="button"
                    onClick={() => onSelectCarro(open.id)}
                    class="min-h-[44px] cursor-pointer rounded-[var(--control-radius)] border-2 border-border-strong bg-accent px-3 py-1.5 text-xs font-bold text-on-accent"
                  >
                    Usar {open.nombre}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selected.estado === 'preparacion' && (
            <p class="font-mono text-xs text-ink/90">
              En preparación · Horario de retiro: {selected.horario}.
            </p>
          )}
        </div>
      ) : (
        <p class="text-xs text-ink/85">
          El pedido va directo al WhatsApp del carro elegido.
        </p>
      )}
    </fieldset>
  );
}
