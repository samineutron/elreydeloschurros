import type { ChurroChispitas, ChurroTopping } from './churro-3d.contract';
import type { ItemPedidoDTO } from './pedidos-eventos.contract';
import type { CarroDTO } from './radar-carros.contract';

export type CarrosDataSource = 'sheets' | 'fallback';

export interface AppStateSnapshot {
  items: ItemPedidoDTO[];
  carros: CarroDTO[];
  carrosSource: CarrosDataSource;
  selectedCarroId: string | null;
  clienteNombre: string;
  horaRetiro: string;
  activeTopping: ChurroTopping;
  activeChispitas: ChurroChispitas;
}

export interface IAppStore {
  getState(): AppStateSnapshot;
  subscribe(listener: (state: AppStateSnapshot) => void): () => void;
  hydrateSession(defaultCarros: CarroDTO[]): void;
  setCarros(carros: CarroDTO[], source: CarrosDataSource): void;
  selectCarro(carroId: string | null, emitEvent?: boolean): void;
  addItem(item: Omit<ItemPedidoDTO, 'cantidad'> & { cantidad?: number }): void;
  updateItemQty(productoId: string, delta: number): void;
  removeItem(productoId: string): void;
  clearItems(): void;
  setClienteInfo(patch: Partial<Pick<AppStateSnapshot, 'clienteNombre' | 'horaRetiro'>>): void;
  setChurroPreview(topping: ChurroTopping, chispitas: ChurroChispitas): void;
}
