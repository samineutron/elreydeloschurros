import type { CarroDTO, EstadoCarro } from '../../../contracts/radar-carros.contract';

const CHILE_WA_REGEX = /^569\d{8}$/;
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;
const HTML_TAG_REGEX = /<[^>]*>/g;
const MULTI_SPACE_REGEX = /\s+/g;

export function sanitizeText(value: unknown, fallback = '', maxLen = 140): string {
  if (typeof value !== 'string' && typeof value !== 'number') return fallback;
  const cleaned = String(value)
    .replace(HTML_TAG_REGEX, ' ')
    .replace(CONTROL_CHARS_REGEX, ' ')
    .replace(/[<>]/g, '')
    .replace(MULTI_SPACE_REGEX, ' ')
    .trim()
    .slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function normalizeWhatsappPhone(value: unknown): string | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  let digits = String(value).replace(/\D/g, '');
  if (digits.length === 9 && digits.startsWith('9')) {
    digits = `56${digits}`;
  }
  return CHILE_WA_REGEX.test(digits) ? digits : null;
}

export function normalizeEstado(value: unknown, fallback: EstadoCarro = 'cerrado'): EstadoCarro {
  const clean = sanitizeText(value, '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (clean === 'abierto' || clean === 'activo' || clean === 'atendiendo') return 'abierto';
  if (clean === 'preparacion' || clean === 'en preparacion' || clean === 'pronto') {
    return 'preparacion';
  }
  if (clean === 'cerrado' || clean === 'inactivo') return 'cerrado';
  return fallback;
}

const SPANISH_THOUSANDS_COORD_REGEX = /^-?\d{1,3}(?:\.\d{3})+$/;

function parseCoordinate(value: unknown, min: number, max: number, fallback: number): number {
  const rawStr = typeof value === 'string' ? value.trim() : '';
  const parsed =
    typeof value === 'number'
      ? value
      : rawStr
        ? Number.parseFloat(rawStr.replace(',', '.'))
        : Number.NaN;
  if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
    return Number(parsed.toFixed(6));
  }
  if (rawStr && SPANISH_THOUSANDS_COORD_REGEX.test(rawStr)) {
    let candidate = Number(rawStr.replace(/\./g, ''));
    while (Number.isFinite(candidate) && Math.abs(candidate) > max) candidate /= 10;
    if (Number.isFinite(candidate) && candidate >= min && candidate <= max && Math.abs(candidate) >= 10) {
      return Number(candidate.toFixed(6));
    }
  }
  return fallback;
}

function pickField(record: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    if (key in record && record[key] !== undefined && record[key] !== null) {
      const val = record[key];
      if (typeof val !== 'string' || val.trim().length > 0) return val;
    }
  }
  return undefined;
}

export function validateCarroRow(
  raw: Record<string, unknown>,
  fallback?: CarroDTO,
  index = 0
): CarroDTO | null {
  const id = sanitizeText(pickField(raw, ['id', 'carro_id', 'codigo']), fallback?.id ?? `carro-${index + 1}`, 60);
  const nombre = sanitizeText(pickField(raw, ['nombre', 'name', 'carro']), fallback?.nombre ?? '', 90);
  const comuna = sanitizeText(pickField(raw, ['comuna', 'sector']), fallback?.comuna ?? '', 60);
  const direccion = sanitizeText(pickField(raw, ['direccion', 'address']), fallback?.direccion ?? '', 160);
  const referencia = sanitizeText(pickField(raw, ['referencia', 'ref']), fallback?.referencia ?? '', 140);
  const horario = sanitizeText(pickField(raw, ['horario', 'hours']), fallback?.horario ?? 'Horario por confirmar', 60);
  const estado = normalizeEstado(pickField(raw, ['estado', 'status']), fallback?.estado ?? 'preparacion');

  const rawLat = pickField(raw, ['lat', 'latitud', 'latitude']);
  const rawLng = pickField(raw, ['lng', 'lon', 'longitud', 'longitude']);
  const lat = parseCoordinate(rawLat, -90, 90, fallback?.lat ?? Number.NaN);
  const lng = parseCoordinate(rawLng, -180, 180, fallback?.lng ?? Number.NaN);

  const rawPhone = pickField(raw, ['whatsappPhone', 'whatsappphone', 'whatsapp_phone', 'whatsapp', 'telefono']);
  const whatsappPhone =
    rawPhone !== undefined
      ? normalizeWhatsappPhone(rawPhone)
      : (fallback ? normalizeWhatsappPhone(fallback.whatsappPhone) : null);

  if (!nombre || !comuna || !direccion || !whatsappPhone || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  return {
    id,
    nombre,
    comuna,
    direccion,
    referencia,
    lat,
    lng,
    horario,
    estado,
    whatsappPhone,
  };
}

export function validateCarrosList(
  rows: Record<string, unknown>[],
  fallbackCarros: CarroDTO[]
): CarroDTO[] {
  const byId = new Map(fallbackCarros.map((carro) => [carro.id.toLowerCase(), carro]));
  const result: CarroDTO[] = [];

  rows.forEach((row, index) => {
    const rawId = sanitizeText(pickField(row, ['id', 'carro_id', 'codigo']), '').toLowerCase();
    const matchedFallback = rawId ? byId.get(rawId) : undefined;
    const valid = validateCarroRow(row, matchedFallback, index);
    if (valid) result.push(valid);
  });

  return result;
}
