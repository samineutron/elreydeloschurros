import { AlertTriangle, Radio, RefreshCw, ShoppingBag } from 'lucide-preact';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import type { CarrosDataSource } from '../data/sheetsCarrosRepository';

interface Props {
  openCount: number;
  totalCount: number;
  source: CarrosDataSource;
  selectedCarro: CarroDTO | null;
  refreshing: boolean;
  notice: string | null;
  onRefresh: () => void;
  onGoToOrder: () => void;
}

export default function RadarToolbar({
  openCount,
  totalCount,
  source,
  selectedCarro,
  refreshing,
  notice,
  onRefresh,
  onGoToOrder,
}: Props) {
  return (
    <div class="space-y-3">
      <div class="nb-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="inline-flex items-center gap-1.5 rounded-full border-2 border-border-strong bg-accent px-3 py-1 font-mono text-xs font-bold uppercase text-on-accent">
            <Radio size={13} aria-hidden="true" />
            {openCount}/{totalCount} carros abiertos
          </span>
          <span class="font-mono text-xs font-bold text-ink/80">
            Fuente: {source === 'sheets' ? 'Google Sheets en vivo' : 'Respaldo local'}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          {selectedCarro && (
            <a
              href="#pedidos-eventos"
              onClick={onGoToOrder}
              class="nb-btn bg-accent text-on-accent text-xs sm:text-sm"
            >
              <ShoppingBag size={15} aria-hidden="true" />
              Pedir en {selectedCarro.comuna}
            </a>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Actualizar ubicaciones de carros"
            class="nb-btn bg-surface-alt text-ink text-xs"
          >
            <RefreshCw size={14} class={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
            {refreshing ? 'Actualizando' : 'Actualizar'}
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          class="flex flex-wrap items-center gap-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface-alt px-4 py-2.5 text-xs font-semibold text-ink shadow-[2px_2px_0px_var(--shadow-hard)]"
        >
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
    </div>
  );
}
