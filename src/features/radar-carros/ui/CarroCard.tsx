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
      class={`${
        isSelected
          ? 'nb-card-alt ring-2 ring-border-strong'
          : 'rounded-[var(--surface-radius)] border-2 border-border-strong/75 bg-surface hover:border-border-strong'
      } flex flex-col gap-3 p-4 transition-colors duration-150`}
      data-carro-id={carro.id}
      data-selected={isSelected ? 'true' : 'false'}
    >
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="min-w-0 space-y-0.5">
          <h3 class="font-display text-lg leading-tight font-extrabold text-ink">
            {carro.nombre}
          </h3>
          <p class="text-xs font-semibold text-ink/80">{carro.comuna}</p>
        </div>

        <span class="inline-flex items-center gap-1.5 rounded-full border border-border-strong/50 bg-primary px-2.5 py-1 text-xs font-bold text-ink">
          <span
            class="h-2.5 w-2.5 shrink-0 rounded-full"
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
              <span class="block text-xs text-ink/80">{carro.referencia}</span>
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
            isSelected ? 'bg-accent text-on-accent' : 'bg-surface-alt text-ink'
          }`}
        >
          {isSelected ? (
            <>
              <CheckCircle2 size={16} aria-hidden="true" />
              Carro elegido
            </>
          ) : (
            <>
              <Navigation size={15} aria-hidden="true" />
              Elegir este carro
            </>
          )}
        </button>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Cómo llegar a ${carro.nombre} en Google Maps`}
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 text-xs font-bold text-ink transition-colors hover:bg-surface-alt"
        >
          Maps
          <ExternalLink size={12} aria-hidden="true" />
        </a>

        <a
          href={wazeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Cómo llegar a ${carro.nombre} en Waze`}
          class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-[var(--control-radius)] border-2 border-border-strong bg-primary px-3 text-xs font-bold text-ink transition-colors hover:bg-surface-alt"
        >
          Waze
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
