import { useEffect, useRef, useState } from 'preact/hooks';
import type { ItemPedidoDTO } from '../../../contracts/pedidos-eventos.contract';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import type { OpcionChispitas, ProductoChurroDTO } from '../../../contracts/vitrina-sabores.contract';
import { eventBus } from '../../../shared/event-bus';
import { buildChurroVariant } from '../../../shared/formatters';
import { prefersReducedMotion } from '../../../shared/motion/motionPrefs';
import {
  clearPedidoSession,
  loadPedidoSession,
  savePedidoSession,
} from '../data/pedidoSessionStorage';
import {
  addOrIncrementItem,
  getPedidoItemsCount,
  getPedidoTotalClp,
  getSuggestedPickupTime,
  removeItem,
  updateItemQuantity,
} from '../logic/pedidoCartLogic';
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
  const [carros, setCarros] = useState<CarroDTO[]>(initialCarros);
  const [items, setItems] = useState<ItemPedidoDTO[]>([]);
  const [selectedCarroId, setSelectedCarroId] = useState<string | null>(null);
  const [clienteNombre, setClienteNombre] = useState('');
  const [horaRetiro, setHoraRetiro] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [highlighted, setHighlighted] = useState(false);
  const highlightTimerRef = useRef<number | null>(null);

  const focusResumen = () => {
    const el = document.getElementById('pedido-anticipado');
    el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    setHighlighted(true);
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => setHighlighted(false), 1400);
  };

  useEffect(() => {
    const stored = loadPedidoSession();
    setItems(stored.items);
    setSelectedCarroId(stored.carroId);
    setClienteNombre(stored.clienteNombre);
    setHoraRetiro(stored.horaRetiro || getSuggestedPickupTime());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    savePedidoSession({ items, carroId: selectedCarroId, clienteNombre, horaRetiro });
  }, [items, selectedCarroId, clienteNombre, horaRetiro, hydrated]);

  useCarrosLiveSync(setCarros, setSelectedCarroId);

  useEffect(() => {
    const offProducto = eventBus.on('vitrina:productoAgregado', (payload) => {
      setItems((prev) =>
        addOrIncrementItem(prev, {
          productoId: payload.id,
          nombre: payload.nombre,
          precioUnitario: payload.precio,
          cantidad: payload.cantidad,
        })
      );
    });

    const offResumen = eventBus.on('pedidos:abrirResumen', () => focusResumen());

    return () => {
      offProducto();
      offResumen();
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const handleQuickAdd = (p: ProductoChurroDTO, chispitas: OpcionChispitas = 'sin-chispitas') => {
    const baseName = p.nombreCorto?.trim() || p.nombre;
    const variant = buildChurroVariant(p.id, baseName, Boolean(p.permiteChispitas), chispitas);
    setItems((prev) =>
      addOrIncrementItem(prev, {
        productoId: variant.id,
        nombre: variant.nombre,
        precioUnitario: p.precio,
        cantidad: 1,
      })
    );
  };

  const handleClear = () => {
    setItems([]);
    clearPedidoSession();
  };

  const selectedCarro = carros.find((c) => c.id === selectedCarroId) ?? null;

  return (
    <>
      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div class="min-w-0 lg:col-span-7">
          <PedidoAnticipadoCard
            items={items}
            carros={carros}
            selectedCarroId={selectedCarroId}
            clienteNombre={clienteNombre}
            horaRetiro={horaRetiro}
            productosRapidos={productosRapidos}
            highlighted={highlighted}
            onSelectCarro={setSelectedCarroId}
            onChangeNombre={setClienteNombre}
            onChangeHora={setHoraRetiro}
            onQuickAdd={handleQuickAdd}
            onAdjustQty={(id, delta) => setItems((prev) => updateItemQuantity(prev, id, delta))}
            onRemoveItem={(id) => setItems((prev) => removeItem(prev, id))}
            onClearItems={handleClear}
          />
        </div>

        <div class="min-w-0 lg:col-span-5">
          <CotizadorEventosCard whatsappEventos={whatsappEventos} />
        </div>
      </div>

      <FloatingPedidoBar
        itemsCount={getPedidoItemsCount(items)}
        totalClp={getPedidoTotalClp(items)}
        selectedCarro={selectedCarro}
        onOpenResumen={focusResumen}
      />
    </>
  );
}
