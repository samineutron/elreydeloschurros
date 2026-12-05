import { AlertTriangle, Radio, RefreshCw, ShoppingBag } from 'lucide-preact';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import type { CarrosDataSource } from '../../../contracts/store.contract';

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
      <div class="nb-card-alt flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div class="flex flex-wrap items-center gap-3">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 font-mono text-xs font-bold tabular-nums text-on-accent">
            <Radio size={13} aria-hidden="true" />
            {openCount}/{totalCount} abiertos ahora
          </span>
          <span class="text-xs font-semibold text-ink/80">
            {source === 'sheets' ? 'Sincronizado en vivo' : 'Ubicaciones guardadas'}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          {selectedCarro && (
            <a
              href="#pedidos-eventos"
              onClick={onGoToOrder}
              class="nb-btn bg-accent text-xs text-on-accent sm:text-sm"
            >
              <ShoppingBag size={15} aria-hidden="true" />
              Pedir en {selectedCarro.nombre}
            </a>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Actualizar ubicaciones de carros"
            class="nb-btn bg-surface text-xs text-ink"
          >
            <RefreshCw size={14} class={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
            {refreshing ? 'Actualizando' : 'Actualizar'}
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          class="flex flex-wrap items-center gap-2 rounded-[var(--control-radius)] border-2 border-[var(--feedback-warn-border)] bg-[var(--feedback-warn-bg)] px-4 py-2.5 text-xs font-semibold text-ink"
        >
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
    </div>
  );
}
