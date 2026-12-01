import { CheckCircle2, Clock, ExternalLink, MapPin, Navigation, Phone } from 'lucide-preact';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import {
  buildGoogleMapsUrl,
  buildWazeUrl,
  formatWhatsappDisplay,
  getEstadoMeta,
} from '../logic/carrosLinks';

interface Props {
  carro: CarroDTO;
  isSelected: boolean;
  onSelect: (carro: CarroDTO) => void;
}

export default function CarroCard({ carro, isSelected, onSelect }: Props) {
  const estadoMeta = getEstadoMeta(carro.estado);
  const mapsUrl = buildGoogleMapsUrl(carro);
  const wazeUrl = buildWazeUrl(carro);

  return (
    <article
      role="listitem"
      class={`${isSelected ? 'nb-card-alt' : 'nb-card'} flex flex-col gap-3 p-4 transition-transform duration-150 ${
        isSelected ? '-translate-y-0.5' : 'hover:-translate-y-0.5'
      }`}
      data-carro-id={carro.id}
      data-selected={isSelected ? 'true' : 'false'}
    >
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="space-y-0.5">
          <span class="font-mono text-[11px] font-bold uppercase tracking-wider text-ink/80">
            {carro.comuna}
          </span>
          <h3 class="font-display text-lg leading-tight font-extrabold text-ink">
            {carro.nombre}
          </h3>
        </div>

        <span class="inline-flex items-center gap-1.5 rounded-full border-2 border-border-strong bg-surface-alt px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-ink">
          <span
            class="h-2.5 w-2.5 shrink-0 rounded-full border border-border-strong"
            style={{ backgroundColor: estadoMeta.dotVar }}
            aria-hidden="true"
          />
          {estadoMeta.label}
        </span>
      </div>

      <div class="space-y-1.5 text-sm text-ink/90">
        <p class="flex items-start gap-2">
          <MapPin size={16} class="mt-0.5 shrink-0 text-ink" aria-hidden="true" />
          <span>
            <strong class="font-semibold">{carro.direccion}</strong>
            {carro.referencia && (
              <span class="block text-xs text-ink/75">{carro.referencia}</span>
            )}
          </span>
        </p>

        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-ink">
          <span class="inline-flex items-center gap-1.5 tabular-nums">
            <Clock size={14} aria-hidden="true" />
            {estadoMeta.helperPrefix}: {carro.horario}
          </span>
          <span class="inline-flex items-center gap-1.5 tabular-nums">
            <Phone size={14} aria-hidden="true" />
            {formatWhatsappDisplay(carro.whatsappPhone)}
          </span>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onSelect(carro)}
          aria-pressed={isSelected}
          class={`nb-btn flex-1 text-xs sm:text-sm ${
            isSelected
              ? 'bg-accent text-on-accent'
              : 'bg-surface-alt text-ink'
          }`}
        >
          {isSelected ? (
            <>
              <CheckCircle2 size={16} aria-hidden="true" />
              Carro seleccionado
            </>
          ) : (
            <>
              <Navigation size={15} aria-hidden="true" />
              Seleccionar carro
            </>
          )}
        </button>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Cómo llegar a ${carro.nombre} en Google Maps`}
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface px-3 font-mono text-xs font-bold text-ink shadow-[2px_2px_0px_var(--shadow-hard)] transition-transform hover:translate-x-0.5 hover:translate-y-0.5"
        >
          Maps
          <ExternalLink size={12} aria-hidden="true" />
        </a>

        <a
          href={wazeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Cómo llegar a ${carro.nombre} en Waze`}
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface px-3 font-mono text-xs font-bold text-ink shadow-[2px_2px_0px_var(--shadow-hard)] transition-transform hover:translate-x-0.5 hover:translate-y-0.5"
        >
          Waze
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
