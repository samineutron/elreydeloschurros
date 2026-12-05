import type { ChurroChispitas, ChurroTopping } from '../contracts/churro-3d.contract';
import type { ItemPedidoDTO } from '../contracts/pedidos-eventos.contract';
import type { CarroDTO } from '../contracts/radar-carros.contract';
import type { AppStateSnapshot, CarrosDataSource, IAppStore } from '../contracts/store.contract';
import { getDefaultSelectedCarro } from './domain/carros';
import { getSuggestedPickupTime } from './domain/churros';
import { eventBus } from './event-bus';
import { clearPedidoSession, loadPedidoSession, savePedidoSession } from './session-storage';

type Listener = (state: AppStateSnapshot) => void;

class ReactiveAppStore implements IAppStore {
  private listeners = new Set<Listener>();
  private hydrated = false;
  private state: AppStateSnapshot = {
    items: [],
    carros: [],
    carrosSource: 'fallback',
    selectedCarroId: null,
    clienteNombre: '',
    horaRetiro: '',
    activeTopping: 'azucar-flor',
    activeChispitas: 'sin-chispitas',
  };

  getState(): AppStateSnapshot {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private commit(next: AppStateSnapshot, persist = false): void {
    this.state = next;
    if (persist && this.hydrated) {
      savePedidoSession({
        items: next.items,
        carroId: next.selectedCarroId,
        clienteNombre: next.clienteNombre,
        horaRetiro: next.horaRetiro,
      });
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  hydrateSession(defaultCarros: CarroDTO[]): void {
    if (this.hydrated) {
      if (this.state.carros.length === 0 && defaultCarros.length > 0) {
        this.setCarros(defaultCarros, 'fallback');
      }
      return;
    }
    const stored = loadPedidoSession();
    const baseCarros = this.state.carros.length > 0 ? this.state.carros : defaultCarros;
    const validStoredCarro =
      stored.carroId && baseCarros.some((c) => c.id === stored.carroId) ? stored.carroId : null;
    const resolvedCarroId = validStoredCarro ?? getDefaultSelectedCarro(baseCarros)?.id ?? null;

    this.hydrated = true;
    this.commit({
      ...this.state,
      carros: baseCarros,
      items: stored.items.length > 0 ? stored.items : this.state.items,
      selectedCarroId: this.state.selectedCarroId ?? resolvedCarroId,
      clienteNombre: stored.clienteNombre || this.state.clienteNombre,
      horaRetiro: stored.horaRetiro || this.state.horaRetiro || getSuggestedPickupTime(),
    });
  }

  setCarros(carros: CarroDTO[], source: CarrosDataSource): void {
    if (carros.length === 0) return;
    const currentId = this.state.selectedCarroId;
    const keepCurrent = currentId && carros.some((c) => c.id === currentId);
    const nextSelected = keepCurrent ? currentId : getDefaultSelectedCarro(carros)?.id ?? null;
    this.commit({ ...this.state, carros, carrosSource: source, selectedCarroId: nextSelected }, true);
    eventBus.emit('carros:listaActualizada', { carros, source });
  }

  selectCarro(carroId: string | null, emitEvent = true): void {
    const matched = carroId ? this.state.carros.find((c) => c.id === carroId) ?? null : null;
    this.commit({ ...this.state, selectedCarroId: matched?.id ?? carroId }, true);
    if (emitEvent && matched) {
      eventBus.emit('carros:carroSeleccionado', {
        id: matched.id,
        nombre: matched.nombre,
        comuna: matched.comuna,
        whatsappPhone: matched.whatsappPhone,
      });
    }
  }

  addItem(incoming: Omit<ItemPedidoDTO, 'cantidad'> & { cantidad?: number }): void {
    const qty = Math.max(1, Math.min(20, Math.round(incoming.cantidad ?? 1)));
    const idx = this.state.items.findIndex((item) => item.productoId === incoming.productoId);
    const nextItems =
      idx === -1
        ? [...this.state.items, { ...incoming, cantidad: qty }]
        : this.state.items.map((item, i) =>
            i === idx ? { ...item, cantidad: Math.min(99, item.cantidad + qty) } : item
          );
    this.commit({ ...this.state, items: nextItems }, true);
    eventBus.emit('vitrina:productoAgregado', {
      id: incoming.productoId,
      nombre: incoming.nombre,
      precio: incoming.precioUnitario,
      cantidad: qty,
    });
  }

  updateItemQty(productoId: string, delta: number): void {
    const nextItems = this.state.items
      .map((item) =>
        item.productoId === productoId
          ? { ...item, cantidad: Math.min(99, item.cantidad + delta) }
          : item
      )
      .filter((item) => item.cantidad > 0);
    this.commit({ ...this.state, items: nextItems }, true);
  }

  removeItem(productoId: string): void {
    this.commit(
      { ...this.state, items: this.state.items.filter((item) => item.productoId !== productoId) },
      true
    );
  }

  clearItems(): void {
    clearPedidoSession();
    this.commit({ ...this.state, items: [] }, true);
  }

  setClienteInfo(patch: Partial<Pick<AppStateSnapshot, 'clienteNombre' | 'horaRetiro'>>): void {
    this.commit({ ...this.state, ...patch }, true);
  }

  setChurroPreview(topping: ChurroTopping, chispitas: ChurroChispitas): void {
    const nextChispitas: ChurroChispitas = topping === 'azucar-flor' ? 'sin-chispitas' : chispitas;
    this.commit({ ...this.state, activeTopping: topping, activeChispitas: nextChispitas });
    eventBus.emit('churro3d:toppingChanged', { topping, chispitas: nextChispitas });
  }
}

const globalScope = globalThis as typeof globalThis & { __EL_REY_APP_STORE__?: IAppStore };

export const appStore: IAppStore =
  globalScope.__EL_REY_APP_STORE__ ?? (globalScope.__EL_REY_APP_STORE__ = new ReactiveAppStore());
