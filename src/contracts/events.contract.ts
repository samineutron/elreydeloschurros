import type { ChurroChispitas, ChurroTopping } from './churro-3d.contract';

export interface AppEvents {
  'churro3d:toppingChanged': { topping: ChurroTopping; chispitas?: ChurroChispitas };
  'vitrina:productoAgregado': { id: string; nombre: string; precio: number; cantidad: number };
  'carros:carroSeleccionado': { id: string; nombre: string; comuna: string; whatsappPhone: string };
  'pedidos:abrirResumen': { origen: 'header' | 'vitrina' | 'radar' };
}

export interface IEventBus {
  emit<K extends keyof AppEvents>(event: K, payload: AppEvents[K]): void;
  on<K extends keyof AppEvents>(event: K, handler: (payload: AppEvents[K]) => void): () => void;
}
