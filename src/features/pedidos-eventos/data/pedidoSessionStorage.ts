import type { ItemPedidoDTO } from '../../../contracts/pedidos-eventos.contract';

export interface StoredPedidoState {
  items: ItemPedidoDTO[];
  carroId: string | null;
  clienteNombre: string;
  horaRetiro: string;
}

const STORAGE_KEY = 'el-rey-churros:pedido-anticipado:v1';

const EMPTY_STATE: StoredPedidoState = {
  items: [],
  carroId: null,
  clienteNombre: '',
  horaRetiro: '',
};

function isValidItem(value: unknown): value is ItemPedidoDTO {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.productoId === 'string' &&
    item.productoId.trim().length > 0 &&
    typeof item.nombre === 'string' &&
    item.nombre.trim().length > 0 &&
    typeof item.precioUnitario === 'number' &&
    Number.isFinite(item.precioUnitario) &&
    item.precioUnitario > 0 &&
    typeof item.cantidad === 'number' &&
    Number.isInteger(item.cantidad) &&
    item.cantidad > 0 &&
    item.cantidad <= 99
  );
}

export function loadPedidoSession(): StoredPedidoState {
  if (typeof window === 'undefined') return { ...EMPTY_STATE, items: [] };
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_STATE, items: [] };
    const parsed = JSON.parse(raw) as Partial<StoredPedidoState>;

    return {
      items: Array.isArray(parsed.items) ? parsed.items.filter(isValidItem) : [],
      carroId:
        typeof parsed.carroId === 'string' && parsed.carroId.trim().length > 0
          ? parsed.carroId.trim()
          : null,
      clienteNombre:
        typeof parsed.clienteNombre === 'string' ? parsed.clienteNombre.slice(0, 80) : '',
      horaRetiro:
        typeof parsed.horaRetiro === 'string' ? parsed.horaRetiro.slice(0, 10) : '',
    };
  } catch {
    return { ...EMPTY_STATE, items: [] };
  }
}

export function savePedidoSession(state: StoredPedidoState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignora errores de cuota o modo privado restringido
  }
}

export function clearPedidoSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignora errores de almacenamiento
  }
}
