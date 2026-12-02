import { useEffect, useState } from 'preact/hooks';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { eventBus } from '../../../shared/event-bus';
import { sheetsCarrosRepository, type CarrosDataSource } from '../data/sheetsCarrosRepository';
import {
  countOpenCarros,
  formatWhatsappDisplay,
  getDefaultSelectedCarro,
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
  const [carros, setCarros] = useState<CarroDTO[]>(fallbackCarros);
  const [selectedId, setSelectedId] = useState<string | null>(
    () => getDefaultSelectedCarro(fallbackCarros)?.id ?? null
  );
  const [focusTrigger, setFocusTrigger] = useState<number>(0);
  const [source, setSource] = useState<CarrosDataSource>('fallback');
  const [loading, setLoading] = useState<boolean>(hasSheet);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const emitSelection = (carro: CarroDTO) => {
    eventBus.emit('carros:carroSeleccionado', {
      id: carro.id,
      nombre: carro.nombre,
      comuna: carro.comuna,
      whatsappPhone: carro.whatsappPhone,
    });
  };

  const loadCarros = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else if (hasSheet) setLoading(true);

    const result = await sheetsCarrosRepository.getCarrosWithMeta(forceRefresh);
    setCarros(result.carros);
    setSource(result.source);
    setNotice(result.errorMessage ?? null);
    setSelectedId((prev) => {
      if (prev && result.carros.some((c) => c.id === prev)) return prev;
      return getDefaultSelectedCarro(result.carros)?.id ?? null;
    });
    eventBus.emit('carros:listaActualizada', {
      carros: result.carros,
      source: result.source,
    });
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    loadCarros(false);
  }, []);

  const handleSelectCarro = (carro: CarroDTO) => {
    setSelectedId(carro.id);
    setFocusTrigger((count) => count + 1);
    emitSelection(carro);
  };

  const handleGoToOrder = () => {
    const active = carros.find((c) => c.id === selectedId);
    if (active) emitSelection(active);
    eventBus.emit('pedidos:abrirResumen', { origen: 'radar' });
  };

  const selectedCarro = carros.find((c) => c.id === selectedId) ?? null;

  if (loading) return <RadarSkeleton />;

  return (
    <div class="space-y-5">
      <RadarToolbar
        openCount={countOpenCarros(carros)}
        totalCount={carros.length}
        source={source}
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
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface px-4 py-2.5 text-xs text-ink shadow-[3px_3px_0px_var(--shadow-hard)]">
              <span class="font-semibold">
                Activo: <strong>{selectedCarro.nombre}</strong> ({getEstadoMeta(selectedCarro.estado).shortLabel})
              </span>
              <span class="font-mono font-bold tabular-nums">
                WhatsApp directo: {formatWhatsappDisplay(selectedCarro.whatsappPhone)}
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
