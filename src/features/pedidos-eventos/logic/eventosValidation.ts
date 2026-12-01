import type { CotizacionEventoDTO } from '../../../contracts/pedidos-eventos.contract';
import { normalizeChileWhatsapp, sanitizeField } from './whatsappFormatter';

export interface EventoFormDraft {
  tipoEvento: CotizacionEventoDTO['tipoEvento'];
  fecha: string;
  comuna: string;
  invitados: string;
  contactoNombre: string;
  contactoTelefono: string;
}

export interface EventoValidationResult {
  valid: boolean;
  errors: string[];
  dto?: CotizacionEventoDTO;
}

const VALID_TYPES: CotizacionEventoDTO['tipoEvento'][] = [
  'cumpleanos',
  'matrimonio',
  'corporativo',
  'otro',
];

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function validateCotizacionEvento(
  draft: EventoFormDraft
): EventoValidationResult {
  const errors: string[] = [];
  const comuna = sanitizeField(draft.comuna, 60);
  const nombre = sanitizeField(draft.contactoNombre, 80);
  const telefono = sanitizeField(draft.contactoTelefono, 25);
  const fecha = sanitizeField(draft.fecha, 15);
  const invitados = Number.parseInt(draft.invitados, 10);

  if (!VALID_TYPES.includes(draft.tipoEvento)) {
    errors.push('Selecciona un tipo de evento válido.');
  }

  if (!ISO_DATE_REGEX.test(fecha)) {
    errors.push('Selecciona la fecha estimada de tu evento.');
  } else if (fecha < getTodayIsoDate()) {
    errors.push('La fecha del evento debe ser igual o posterior a hoy.');
  }

  if (comuna.length < 2) {
    errors.push('Ingresa la comuna donde se realizará el evento.');
  }

  if (!Number.isInteger(invitados) || invitados < 10 || invitados > 5000) {
    errors.push('Indica una cantidad estimada entre 10 y 5.000 invitados.');
  }

  if (nombre.length < 2) {
    errors.push('Ingresa tu nombre de contacto.');
  }

  const normalizedPhone = normalizeChileWhatsapp(telefono);
  if (!normalizedPhone) {
    errors.push('Ingresa un celular chileno válido (ej: +56 9 1234 5678 o 912345678).');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    dto: {
      tipoEvento: draft.tipoEvento,
      fecha,
      comuna,
      invitados,
      contactoNombre: nombre,
      contactoTelefono: `+${normalizedPhone}`,
    },
  };
}
