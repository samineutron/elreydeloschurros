import type {
  CotizacionEventoDTO,
  PedidoAnticipadoDTO,
} from '../../../contracts/pedidos-eventos.contract';

const CHILE_WA_REGEX = /^569\d{8}$/;

export const TIPO_EVENTO_LABELS: Record<CotizacionEventoDTO['tipoEvento'], string> = {
  cumpleanos: 'Cumpleaños',
  matrimonio: 'Matrimonio',
  corporativo: 'Evento corporativo',
  otro: 'Otro evento',
};

export function normalizeChileWhatsapp(raw: unknown): string | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 9 && digits.startsWith('9')) {
    digits = `56${digits}`;
  }
  return CHILE_WA_REGEX.test(digits) ? digits : null;
}

export function formatWhatsappDisplay(phone: string): string {
  const normalized = normalizeChileWhatsapp(phone);
  if (!normalized) return phone;
  return `+56 9 ${normalized.slice(3, 7)} ${normalized.slice(7)}`;
}

export function formatClp(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `$${safe.toLocaleString('es-CL')}`;
}

export function sanitizeField(value: string, maxLen = 100): string {
  return value.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function buildPedidoWhatsappMessage(pedido: PedidoAnticipadoDTO): string {
  const total = pedido.items.reduce(
    (sum, item) => sum + item.precioUnitario * item.cantidad,
    0
  );

  const lines = [
    'Hola! Quiero confirmar un *Pedido Anticipado* en *El Rey de los Churros*:',
    '',
    `*Carro de retiro:* ${sanitizeField(pedido.carroNombre, 80)}`,
    `*Nombre:* ${sanitizeField(pedido.clienteNombre, 80)}`,
    `*Hora estimada de retiro:* ${sanitizeField(pedido.horaRetiro, 16)}`,
    '',
    '*Detalle del pedido:*',
    ...pedido.items.map(
      (item) =>
        `- ${item.cantidad}x ${sanitizeField(item.nombre, 90)} (${formatClp(
          item.precioUnitario * item.cantidad
        )})`
    ),
    '',
    `*Total estimado:* ${formatClp(total)}`,
    'Quedo atento/a a confirmación. Muchas gracias!',
  ];

  return lines.join('\n');
}

export function buildEventoWhatsappMessage(cotizacion: CotizacionEventoDTO): string {
  const tipoLabel = TIPO_EVENTO_LABELS[cotizacion.tipoEvento] ?? 'Evento';
  const lines = [
    'Hola! Quiero solicitar una *Cotización de Evento* con *El Rey de los Churros*:',
    '',
    `*Tipo de evento:* ${tipoLabel}`,
    `*Fecha estimada:* ${sanitizeField(cotizacion.fecha, 20)}`,
    `*Comuna:* ${sanitizeField(cotizacion.comuna, 60)}`,
    `*Invitados / porciones aprox.:* ${cotizacion.invitados}`,
    `*Contacto:* ${sanitizeField(cotizacion.contactoNombre, 80)}`,
    `*Teléfono:* ${sanitizeField(cotizacion.contactoTelefono, 25)}`,
    '',
    'Por favor indíquenme disponibilidad y opciones de carro o catering. Gracias!',
  ];

  return lines.join('\n');
}

export function buildWhatsappUrl(phone: string, message: string): string | null {
  const normalized = normalizeChileWhatsapp(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
