import { Compass, ExternalLink } from 'lucide-preact';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { buildGoogleMapsUrl, buildWazeUrl } from '../logic/carrosLinks';

interface Props {
  carros: CarroDTO[];
}

export default function MapOfflineFallback({ carros }: Props) {
  return (
    <div class="nb-card flex min-h-[380px] flex-col justify-between gap-4 p-5 sm:p-6">
      <div class="space-y-2">
        <span class="inline-flex items-center gap-1.5 rounded-full border-2 border-border-strong bg-surface-alt px-3 py-1 font-mono text-xs font-bold uppercase text-ink">
          <Compass size={14} aria-hidden="true" />
          Mapa sin conexión
        </span>
        <h3 class="font-display text-2xl font-extrabold text-ink">
          Abre la ruta directa en tu GPS
        </h3>
        <p class="text-sm text-ink/85">
          El mapa interactivo no respondió, pero puedes abrir cada carro directamente en Google Maps o Waze.
        </p>
      </div>

      <ul class="grid gap-2.5 sm:grid-cols-2">
        {carros.map((carro) => (
          <li
            key={carro.id}
            class="rounded-[var(--control-radius)] border-2 border-border-strong bg-surface-alt p-3"
          >
            <p class="font-display text-sm font-extrabold text-ink">{carro.nombre}</p>
            <p class="mt-0.5 text-xs text-ink/80">{carro.direccion}</p>
            <div class="mt-2 flex gap-3">
              <a
                href={buildGoogleMapsUrl(carro)}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-[44px] items-center gap-1 font-mono text-xs font-bold text-ink underline"
              >
                Google Maps <ExternalLink size={12} aria-hidden="true" />
              </a>
              <a
                href={buildWazeUrl(carro)}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-[44px] items-center gap-1 font-mono text-xs font-bold text-ink underline"
              >
                Waze <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
