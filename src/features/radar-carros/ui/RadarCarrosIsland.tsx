import { useEffect, useState } from 'preact/hooks';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { appStore } from '../../../shared/app-store';
import { eventBus } from '../../../shared/event-bus';
import { useAppStore } from '../../../shared/use-app-store';
import { sheetsCarrosRepository } from '../data/sheetsCarrosRepository';
import {
  countOpenCarros,
  formatWhatsappDisplay,
  getEstadoMeta,
} from '../logic/carrosLinks';
import CarroCard from './CarroCard';
import RadarLeafletMap from './RadarLeafletMap';
import RadarSkeleton from './RadarSkeleton';
import RadarToolbar from './RadarToolbar';

interface Props {
  fallbackCarros: CarroDTO[];
}

export default function RadarCarrosIsland({ fallbackCarros }: Props) {
  const hasSheet = sheetsCarrosRepository.hasRemoteSheetConfigured();
  const store = useAppStore();
  const carros = store.carros.length > 0 ? store.carros : fallbackCarros;
  const selectedId = store.selectedCarroId;
  const [focusTrigger, setFocusTrigger] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(hasSheet && store.carrosSource !== 'sheets');
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadCarros = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else if (hasSheet) setLoading(true);

    const result = await sheetsCarrosRepository.getCarrosWithMeta(forceRefresh);
    appStore.setCarros(result.carros, result.source);
    setNotice(result.errorMessage ?? null);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    appStore.hydrateSession(fallbackCarros);
    loadCarros(false);
  }, []);

  const handleSelectCarro = (carro: CarroDTO) => {
    setFocusTrigger((count) => count + 1);
    appStore.selectCarro(carro.id, true);
  };

  const handleGoToOrder = () => {
    if (selectedId) appStore.selectCarro(selectedId, true);
    eventBus.emit('pedidos:abrirResumen', { origen: 'radar' });
  };

  const selectedCarro = carros.find((c) => c.id === selectedId) ?? null;

  if (loading) return <RadarSkeleton />;

  return (
    <div class="space-y-5">
      <RadarToolbar
        openCount={countOpenCarros(carros)}
        totalCount={carros.length}
        source={store.carrosSource}
        selectedCarro={selectedCarro}
        refreshing={refreshing}
        notice={notice}
        onRefresh={() => loadCarros(true)}
        onGoToOrder={handleGoToOrder}
      />

      <div class="grid items-start gap-5 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <RadarLeafletMap
            carros={carros}
            selectedId={selectedId}
            focusTrigger={focusTrigger}
            onSelectCarro={handleSelectCarro}
          />
          {selectedCarro && (
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface-alt px-4 py-3 text-xs text-ink">
              <span class="font-semibold">
                Seleccionado: <strong>{selectedCarro.nombre}</strong> ({getEstadoMeta(selectedCarro.estado).shortLabel})
              </span>
              <span class="font-mono font-bold tabular-nums">
                WhatsApp: {formatWhatsappDisplay(selectedCarro.whatsappPhone)}
              </span>
            </div>
          )}
        </div>

        <div class="grid gap-3.5 lg:col-span-5" role="list" aria-label="Listado de ubicaciones y carros">
          {carros.map((carro) => (
            <CarroCard
              key={carro.id}
              carro={carro}
              isSelected={carro.id === selectedId}
              onSelect={handleSelectCarro}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
