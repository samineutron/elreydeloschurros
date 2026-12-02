import type { ItemPedidoDTO, PedidoAnticipadoDTO } from '../../../contracts/pedidos-eventos.contract';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { normalizeChileWhatsapp, sanitizeField } from './whatsappFormatter';

export interface PedidoValidationResult {
  valid: boolean;
  errors: string[];
  dto?: PedidoAnticipadoDTO;
}

const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const HORARIO_RANGE_REGEX = /(\d{1,2}):(\d{2})\s*[-–aA]\s*(\d{1,2}):(\d{2})/;
const toMinutes = (hours: number, minutes: number): number => hours * 60 + minutes;

export function getHorarioWarning(horaRetiro: string, horario?: string): string | null {
  const timeMatch = TIME_24H_REGEX.exec(horaRetiro.trim());
  const rangeMatch = horario ? HORARIO_RANGE_REGEX.exec(horario) : null;
  if (!timeMatch || !rangeMatch) return null;

  const target = toMinutes(Number(timeMatch[1]), Number(timeMatch[2]));
  const start = toMinutes(Number(rangeMatch[1]), Number(rangeMatch[2]));
  const end = toMinutes(Number(rangeMatch[3]), Number(rangeMatch[4]));
  if (start > 23 * 60 + 59 || end > 23 * 60 + 59) return null;

  const inside = start <= end ? target >= start && target <= end : target >= start || target <= end;
  return inside ? null : `Fuera del horario del carro (${horario}).`;
}

export function addOrIncrementItem(
  items: ItemPedidoDTO[],
  incoming: Omit<ItemPedidoDTO, 'cantidad'> & { cantidad?: number }
): ItemPedidoDTO[] {
  const qty = Math.max(1, Math.min(20, Math.round(incoming.cantidad ?? 1)));
  const idx = items.findIndex((item) => item.productoId === incoming.productoId);

  if (idx === -1) {
    return [
      ...items,
      {
        productoId: incoming.productoId,
        nombre: incoming.nombre,
        precioUnitario: incoming.precioUnitario,
        cantidad: qty,
      },
    ];
  }

  return items.map((item, i) =>
    i === idx ? { ...item, cantidad: Math.min(99, item.cantidad + qty) } : item
  );
}

export function updateItemQuantity(
  items: ItemPedidoDTO[],
  productoId: string,
  delta: number
): ItemPedidoDTO[] {
  return items
    .map((item) =>
      item.productoId === productoId
        ? { ...item, cantidad: Math.min(99, item.cantidad + delta) }
        : item
    )
    .filter((item) => item.cantidad > 0);
}

export function removeItem(items: ItemPedidoDTO[], productoId: string): ItemPedidoDTO[] {
  return items.filter((item) => item.productoId !== productoId);
}

export function getPedidoTotalClp(items: ItemPedidoDTO[]): number {
  return items.reduce((acc, item) => acc + item.precioUnitario * item.cantidad, 0);
}

export function getPedidoItemsCount(items: ItemPedidoDTO[]): number {
  return items.reduce((acc, item) => acc + item.cantidad, 0);
}

export function syncCarroFromSelection(
  carros: CarroDTO[],
  payload: { id: string; nombre: string; comuna: string; whatsappPhone: string }
): CarroDTO[] {
  const validPhone = normalizeChileWhatsapp(payload.whatsappPhone);
  return carros.map((c) =>
    c.id === payload.id
      ? {
          ...c,
          nombre: payload.nombre || c.nombre,
          comuna: payload.comuna || c.comuna,
          whatsappPhone: validPhone ?? c.whatsappPhone,
        }
      : c
  );
}

export function getSuggestedPickupTime(): string {
  const target = new Date();
  target.setMinutes(target.getMinutes() + 25);
  const rounded = Math.ceil(target.getMinutes() / 5) * 5;
  if (rounded === 60) target.setHours(target.getHours() + 1, 0, 0, 0);
  else target.setMinutes(rounded, 0, 0);
  return `${String(target.getHours()).padStart(2, '0')}:${String(target.getMinutes()).padStart(2, '0')}`;
}

export function validatePedidoAnticipado(input: {
  items: ItemPedidoDTO[];
  carro: CarroDTO | null;
  clienteNombre: string;
  horaRetiro: string;
}): PedidoValidationResult {
  const errors: string[] = [];
  const nombre = sanitizeField(input.clienteNombre, 80);
  const hora = sanitizeField(input.horaRetiro, 10);

  if (input.items.length === 0) {
    errors.push('Agrega al menos un producto antes de enviar tu pedido.');
  }
  if (!input.carro) {
    errors.push('Selecciona obligatoriamente un carro de retiro.');
  } else if (input.carro.estado === 'cerrado') {
    errors.push(`${input.carro.nombre} figura cerrado ahora. Elige uno de los carros abiertos para retirar.`);
  } else if (!normalizeChileWhatsapp(input.carro.whatsappPhone)) {
    errors.push('El carro elegido no tiene un número de WhatsApp válido.');
  }
  if (nombre.length < 2) {
    errors.push('Ingresa tu nombre para identificar el pedido al retirar.');
  }
  if (!TIME_24H_REGEX.test(hora)) {
    errors.push('Indica una hora estimada de retiro válida (HH:MM).');
  }

  if (errors.length > 0 || !input.carro) return { valid: false, errors };

  return {
    valid: true,
    errors: [],
    dto: {
      carroId: input.carro.id,
      carroNombre: input.carro.nombre,
      carroWhatsapp: normalizeChileWhatsapp(input.carro.whatsappPhone)!,
      clienteNombre: nombre,
      horaRetiro: hora,
      items: input.items,
    },
  };
}
