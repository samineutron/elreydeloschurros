import type {
  CotizacionEventoDTO,
  PedidoAnticipadoDTO,
} from '../../../contracts/pedidos-eventos.contract';
import { formatClp } from '../../../shared/domain/churros';
import {
  buildWhatsappUrl,
  formatWhatsappDisplay,
  normalizeChileWhatsapp,
  sanitizeUserText,
} from '../../../shared/domain/whatsapp';

export { buildWhatsappUrl, formatClp, formatWhatsappDisplay, normalizeChileWhatsapp };

export const TIPO_EVENTO_LABELS: Record<CotizacionEventoDTO['tipoEvento'], string> = {
  cumpleanos: 'Cumpleaños',
  matrimonio: 'Matrimonio',
  corporativo: 'Evento corporativo',
  otro: 'Otro evento',
};

export function sanitizeField(value: string, maxLen = 100): string {
  return sanitizeUserText(value, '', maxLen);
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
