import { useEffect, useRef, useState } from 'preact/hooks';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import type { OpcionChispitas, ProductoChurroDTO } from '../../../contracts/vitrina-sabores.contract';
import { appStore } from '../../../shared/app-store';
import { buildChurroVariant } from '../../../shared/domain/churros';
import { eventBus } from '../../../shared/event-bus';
import { prefersReducedMotion } from '../../../shared/motion/motionPrefs';
import { useAppStore } from '../../../shared/use-app-store';
import { getPedidoItemsCount, getPedidoTotalClp } from '../logic/pedidoCartLogic';
import { useCarrosLiveSync } from '../logic/useCarrosLiveSync';
import CotizadorEventosCard from './CotizadorEventosCard';
import FloatingPedidoBar from './FloatingPedidoBar';
import PedidoAnticipadoCard from './PedidoAnticipadoCard';

interface Props {
  initialCarros: CarroDTO[];
  productosRapidos: ProductoChurroDTO[];
  whatsappEventos: string;
}

export default function PedidosEventosIsland({
  initialCarros,
  productosRapidos,
  whatsappEventos,
}: Props) {
  useCarrosLiveSync(initialCarros);
  const store = useAppStore();
  const [highlighted, setHighlighted] = useState(false);
  const highlightTimerRef = useRef<number | null>(null);

  const carros = store.carros.length > 0 ? store.carros : initialCarros;
  const selectedCarro = carros.find((c) => c.id === store.selectedCarroId) ?? null;

  const focusResumen = () => {
    const el = document.getElementById('pedido-anticipado');
    el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    setHighlighted(true);
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => setHighlighted(false), 1400);
  };

  useEffect(() => {
    const offResumen = eventBus.on('pedidos:abrirResumen', () => focusResumen());
    return () => {
      offResumen();
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const handleQuickAdd = (p: ProductoChurroDTO, chispitas: OpcionChispitas = 'sin-chispitas') => {
    const baseName = p.nombreCorto?.trim() || p.nombre;
    const variant = buildChurroVariant(p.id, baseName, Boolean(p.permiteChispitas), chispitas);
    appStore.addItem({
      productoId: variant.id,
      nombre: variant.nombre,
      precioUnitario: p.precio,
      cantidad: 1,
    });
  };

  return (
    <>
      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div class="min-w-0 lg:col-span-7">
          <PedidoAnticipadoCard
            items={store.items}
            carros={carros}
            selectedCarroId={store.selectedCarroId}
            clienteNombre={store.clienteNombre}
            horaRetiro={store.horaRetiro}
            productosRapidos={productosRapidos}
            highlighted={highlighted}
            onSelectCarro={(id) => appStore.selectCarro(id, true)}
            onChangeNombre={(clienteNombre) => appStore.setClienteInfo({ clienteNombre })}
            onChangeHora={(horaRetiro) => appStore.setClienteInfo({ horaRetiro })}
            onQuickAdd={handleQuickAdd}
            onAdjustQty={(id, delta) => appStore.updateItemQty(id, delta)}
            onRemoveItem={(id) => appStore.removeItem(id)}
            onClearItems={() => appStore.clearItems()}
          />
        </div>

        <div class="min-w-0 lg:col-span-5">
          <CotizadorEventosCard whatsappEventos={whatsappEventos} />
        </div>
      </div>

      <FloatingPedidoBar
        itemsCount={getPedidoItemsCount(store.items)}
        totalClp={getPedidoTotalClp(store.items)}
        selectedCarro={selectedCarro}
        onOpenResumen={focusResumen}
      />
    </>
  );
}
